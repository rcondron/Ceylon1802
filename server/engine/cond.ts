import { getWorldState, setWorldState } from '../db';
import * as ch from './character';
import { gameTime, weatherNow } from './clock';
import * as items from './items';
import { mobsInRoom, partyHere, toRoom, type Player } from './state';
import { chance, fill, money } from './text';
import type { Cond, Effect, Id, Text } from './types';
import { world } from './world';

/**
 * Conditions and effects: the small declarative language shared by dialogue,
 * room features (puzzles), quests, items and events.
 */

export interface Ctx {
  p: Player;
  /** NPC being spoken to, if any (for affinity). */
  npcId?: Id;
  /** What is given goes into the pack before the hands: the product of work done with a tool in hand. */
  stow?: boolean;
}

// ── World flags (shared by everyone; optional expiry) ──

interface WorldFlag { v: string | number; until?: number }
let worldFlags: Record<string, WorldFlag> | null = null;

function flags(): Record<string, WorldFlag> {
  if (!worldFlags) worldFlags = getWorldState<Record<string, WorldFlag>>('flags', {});
  return worldFlags;
}
export function worldFlag(key: string): string | number | undefined {
  const f = flags()[key];
  if (!f) return undefined;
  if (f.until && f.until <= Date.now()) { delete flags()[key]; return undefined; }
  return f.v;
}
export function setWorldFlag(key: string, value: string | number = 1, ttlSeconds?: number): void {
  flags()[key] = ttlSeconds ? { v: value, until: Date.now() + ttlSeconds * 1000 } : { v: value };
  setWorldState('flags', flags());
}
export function clearWorldFlag(key: string): void {
  if (key in flags()) { delete flags()[key]; setWorldState('flags', flags()); }
}
export function allWorldFlags(): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const k of Object.keys(flags())) { const v = worldFlag(k); if (v !== undefined) out[k] = v; }
  return out;
}
export function resetWorldFlagCache(): void {
  worldFlags = null;
}

// Lazy module access (these modules import this one).
/* eslint-disable @typescript-eslint/no-var-requires */
const questsMod = () => require('./quests') as typeof import('./quests');
const eventsMod = () => require('./events') as typeof import('./events');
const combatMod = () => require('./combat') as typeof import('./combat');
const moveMod = () => require('./commands/movement') as typeof import('./commands/movement');
/* eslint-enable @typescript-eslint/no-var-requires */

function oneOf<T>(v: T | T[], actual: T): boolean {
  return Array.isArray(v) ? v.includes(actual) : v === actual;
}

export function check(cond: Cond | undefined, ctx: Ctx): boolean {
  if (!cond) return true;
  const p = ctx.p;
  if (cond.all && !cond.all.every(c => check(c, ctx))) return false;
  if (cond.any && !cond.any.some(c => check(c, ctx))) return false;
  if (cond.not && check(cond.not, ctx)) return false;
  if (cond.flag !== undefined && !ch.flagNum(p, cond.flag)) return false;
  if (cond.notFlag !== undefined && ch.flagNum(p, cond.notFlag)) return false;
  if (cond.flagGte && ch.flagNum(p, cond.flagGte[0]) < cond.flagGte[1]) return false;
  if (cond.flagLt && ch.flagNum(p, cond.flagLt[0]) >= cond.flagLt[1]) return false;
  if (cond.worldFlag !== undefined && !worldFlag(cond.worldFlag)) return false;
  if (cond.notWorldFlag !== undefined && worldFlag(cond.notWorldFlag)) return false;
  if (cond.minLevel !== undefined && p.level < cond.minLevel) return false;
  if (cond.maxLevel !== undefined && p.level > cond.maxLevel) return false;
  if (cond.skill && ch.skillRank(p, cond.skill[0]) < cond.skill[1]) return false;
  if (cond.attr && ch.attr(p, cond.attr[0]) < cond.attr[1]) return false;
  if (cond.questActive !== undefined && p.quests.get(cond.questActive)?.status !== 'active') return false;
  if (cond.questDone !== undefined && !questsMod().isDone(p, cond.questDone)) return false;
  if (cond.questNotDone !== undefined && questsMod().isDone(p, cond.questNotDone)) return false;
  if (cond.questNone !== undefined && p.quests.has(cond.questNone) && p.quests.get(cond.questNone)?.status !== 'abandoned') return false;
  if (cond.questReady !== undefined && !questsMod().isReady(p, cond.questReady)) return false;
  if (cond.objectiveOpen && !questsMod().objectiveOpen(p, cond.objectiveOpen[0], cond.objectiveOpen[1])) return false;
  if (cond.objectiveDone && !questsMod().objectiveDone(p, cond.objectiveDone[0], cond.objectiveDone[1])) return false;
  if (cond.hasItem !== undefined) {
    const [ref, qty] = Array.isArray(cond.hasItem) ? cond.hasItem : [cond.hasItem, 1];
    if (items.countCarried(p.id, ref) < qty) return false;
  }
  if (cond.lacksItem !== undefined && items.countCarried(p.id, cond.lacksItem) > 0) return false;
  if (cond.holding !== undefined && !items.isHolding(p.id, cond.holding)) return false;
  if (cond.tool !== undefined && !items.carriedTool(p.id, cond.tool)) return false;
  if (cond.wearing !== undefined && !items.isWearing(p.id, cond.wearing)) return false;
  if (cond.rep && ch.repOf(p, cond.rep[0]) < cond.rep[1]) return false;
  if (cond.repBelow && ch.repOf(p, cond.repBelow[0]) >= cond.repBelow[1]) return false;
  if (cond.affinity !== undefined && (ctx.npcId ? ch.npcMemory(p, ctx.npcId).affinity : 0) < cond.affinity) return false;
  if (cond.coins !== undefined && p.coins < cond.coins) return false;
  if (cond.background !== undefined && p.background !== cond.background) return false;
  if (cond.partySize !== undefined && partyHere(p).length < cond.partySize) return false;
  if (cond.event !== undefined && !eventsMod().isEventActive(cond.event)) return false;
  if (cond.mobHere !== undefined) {
    const ref = cond.mobHere;
    const tag = ref.startsWith('tag:') ? ref.slice(4) : null;
    if (!mobsInRoom(p.roomId).some(m => m.hp > 0 && (tag ? (m.def.tags ?? []).includes(tag) : m.def.id === ref))) return false;
  }
  if (cond.time !== undefined || cond.season !== undefined || cond.moon !== undefined || cond.tide !== undefined) {
    const t = gameTime();
    if (cond.time !== undefined && !oneOf(cond.time, t.timeOfDay)) return false;
    if (cond.season !== undefined && !oneOf(cond.season, t.season)) return false;
    if (cond.moon !== undefined && t.moon !== cond.moon) return false;
    if (cond.tide !== undefined && t.tide !== cond.tide) return false;
  }
  if (cond.weather !== undefined) {
    const region = world.regions.get(world.rooms.get(p.roomId)?.region ?? '');
    if (!region || !oneOf(cond.weather, weatherNow(region.climate))) return false;
  }
  if (cond.chance !== undefined && !chance(cond.chance)) return false;
  return true;
}

/** Resolve conditional text to the first matching variant. */
export function resolveText(t: Text | undefined, ctx: Ctx): string {
  if (!t) return '';
  if (typeof t === 'string') return fillText(t, ctx);
  for (const v of t) if (check(v.if, ctx)) return fillText(v.text, ctx);
  return '';
}

export function fillText(s: string, ctx: Ctx): string {
  return fill(s, { name: ctx.p.name });
}

function pair<T>(v: T | [T, number], fallback = 1): [T, number] {
  return Array.isArray(v) ? [v[0], v[1]] : [v, fallback];
}

export function apply(effects: Effect[] | undefined, ctx: Ctx): void {
  if (!effects) return;
  for (const e of effects) applyOne(e, ctx);
}

function applyOne(e: Effect, ctx: Ctx): void {
  const p = ctx.p;
  if (e.if && !check(e.if, ctx)) return;
  if (e.msg) p.send('text', fillText(e.msg, ctx));
  if (e.roomMsg) toRoom(p.roomId, 'text', fillText(e.roomMsg, ctx), p);
  if (e.setFlag !== undefined) {
    if (Array.isArray(e.setFlag)) ch.setFlag(p, e.setFlag[0], e.setFlag[1]); else ch.setFlag(p, e.setFlag);
  }
  if (e.clearFlag) ch.clearFlag(p, e.clearFlag);
  if (e.incFlag !== undefined) { const [k, n] = pair(e.incFlag); ch.incFlag(p, k, n); }
  if (e.setWorldFlag !== undefined) {
    if (Array.isArray(e.setWorldFlag)) setWorldFlag(e.setWorldFlag[0], e.setWorldFlag[1], e.setWorldFlag[2]);
    else setWorldFlag(e.setWorldFlag);
  }
  if (e.clearWorldFlag) clearWorldFlag(e.clearWorldFlag);
  if (e.takeItem !== undefined) {
    const [ref, qty] = pair(e.takeItem);
    items.consumeCarried(p.id, ref, qty);
  }
  if (e.giveItem !== undefined) {
    const [id, qty] = pair(e.giveItem);
    const def = world.items.get(id);
    if (def) {
      const res = items.giveItem(ch.receiver(p), id, qty, items.freshState(def), ctx.stow);
      const name = res.inst ? items.nameOf(res.inst, { qty }) : def.name;
      p.send('loot', `You receive ${name}.${items.givePhrase(res)}`);
      questsMod().questEvent(p, 'have', id, 0);
      if ((def.tags ?? []).includes('pearl')) eventsMod().setRecord(p, 'pearls', qty, def.name, 'sum');
    }
  }
  if (e.coins) {
    ch.addCoins(p, e.coins);
    p.send('loot', e.coins > 0 ? `You receive ${money(e.coins)}.` : `You pay ${money(-e.coins)}.`);
  }
  if (e.xp) ch.gainXp(p, e.xp);
  if (e.skillXp) ch.gainSkill(p, e.skillXp[0], e.skillXp[1]);
  if (e.rep) ch.changeRep(p, e.rep[0], e.rep[1]);
  if (e.affinity && ctx.npcId) {
    const m = ch.npcMemory(p, ctx.npcId);
    m.affinity = Math.max(-100, Math.min(100, m.affinity + e.affinity));
    ch.saveNpcMemory(p, ctx.npcId);
  }
  if (e.startQuest) questsMod().startQuest(p, e.startQuest);
  if (e.questProgress) questsMod().advanceObjective(p, e.questProgress[0], e.questProgress[1], e.questProgress[2] ?? 1);
  if (e.heal) { p.hp = Math.min(ch.maxHp(p), p.hp + e.heal); }
  if (e.stamina) { p.sp = Math.max(0, Math.min(ch.maxSp(p), p.sp + e.stamina)); }
  if (e.focus) { p.fp = Math.max(0, Math.min(ch.maxFp(p), p.fp + e.focus)); }
  if (e.cure) for (const s of Array.isArray(e.cure) ? e.cure : [e.cure]) ch.removeStatus(p, s);
  if (e.status) ch.addStatus(p, e.status[0], e.status[1], e.status[2] ?? 1);
  if (e.damage) combatMod().hurtPlayer(p, e.damage, null);
  if (e.spawn !== undefined) {
    const [id, n] = pair(e.spawn);
    for (let i = 0; i < n; i++) combatMod().spawnMob(id, p.roomId, true);
  }
  if (e.discover) ch.discover(p, e.discover[0], e.discover[1], e.discover[2]);
  if (e.title) ch.addTitle(p, e.title);
  if (e.recipe) ch.learnRecipe(p, e.recipe);
  if (e.score) eventsMod().addScore(p, e.score[0], e.score[1], 'sum');
  if (e.rumor) eventsMod().addRumor(fillText(e.rumor, ctx), 'world');
  if (e.bind) { p.bindRoom = p.roomId; p.dirty = true; }
  if (e.teleport && world.rooms.has(e.teleport)) moveMod().relocate(p, e.teleport);
}
