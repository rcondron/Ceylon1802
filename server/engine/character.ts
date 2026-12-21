import { v4 as uuid } from 'uuid';
import db from '../db';
import { clockText, gameTime, weatherNow } from './clock';
import * as items from './items';
import {
  addPlayer, mobs, partyOf, Player, players, toAll,
  type CharData, type NpcMemory, type QuestState, type StatusState,
} from './state';
import { STATUSES } from './statuses';
import { cap, clamp, moneyShort, rand } from './text';
import { ATTRS, type AttrKey, type Id } from './types';
import { world } from './world';

/** Character persistence, derived statistics and progression (experience, skills, reputation, flags). */

export const MAX_LEVEL = 50;
export const MAX_SKILL = 100;
export const MAX_ATTR = 30;

export interface BackgroundDef {
  id: string;
  name: string;
  desc: string;
  attrs: Partial<Record<AttrKey, number>>;
  skills: Record<Id, number>;
  /** Worn at the start. */
  wear: Id[];
  /** Packed in the starting bag: [item, qty]. */
  kit: [Id, number][];
  coins: number;
}

interface CharRow {
  id: string; account_id: string; name: string; background: string; room_id: string | null; bind_room: string | null;
  level: number; experience: number; attr_points: number;
  strength: number; agility: number; endurance: number; intellect: number; perception: number; presence: number; willpower: number;
  health: number; stamina: number; focus: number; coins: number; bank: number; title: string | null; data: string; play_seconds: number;
  handed: string | null;
}

function backgrounds(): Record<string, BackgroundDef> {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  return (require('../content') as { BACKGROUNDS: Record<string, BackgroundDef> }).BACKGROUNDS;
}
export function listBackgrounds(): BackgroundDef[] {
  return Object.values(backgrounds());
}

// ─────────────────────────────── Derived statistics ───────────────────────────────

type BonusKey = AttrKey | 'defense' | 'luck' | 'carry' | 'health' | 'stamina' | 'focus';

/** Sum of a bonus over everything worn (including gems set in jewelry). */
export function gearBonus(p: Player, key: BonusKey): number {
  let total = 0;
  for (const i of items.wornBy(p.id)) {
    const b = i.def.bonus?.[key];
    if (b) total += b * (i.def.quality && i.state.q !== undefined ? items.qualityFactor(i.state.q) : 1);
    if (i.state.gem) {
      const gem = world.items.get(i.state.gem);
      const gb = gem?.gem?.bonus?.[key as keyof NonNullable<typeof gem.gem.bonus>];
      if (gb) total += gb * items.qualityFactor(i.state.gemQ);
    }
  }
  return Math.round(total);
}

export function attr(p: Player, key: AttrKey): number {
  return p.attrs[key] + gearBonus(p, key);
}
export function maxHp(p: Player): number {
  return 60 + p.level * 8 + attr(p, 'endurance') * 4 + gearBonus(p, 'health');
}
export function maxSp(p: Player): number {
  return 60 + p.level * 4 + attr(p, 'endurance') * 2 + attr(p, 'agility') * 2 + gearBonus(p, 'stamina');
}
export function maxFp(p: Player): number {
  return 20 + p.level * 2 + attr(p, 'willpower') * 2 + attr(p, 'intellect') + gearBonus(p, 'focus');
}
export function carryCap(p: Player): number {
  return 40 + attr(p, 'strength') * 8 + gearBonus(p, 'carry');
}
export function luck(p: Player): number {
  return gearBonus(p, 'luck') + statusMod(p, 'luck', 0);
}
export function receiver(p: Player): items.Receiver {
  return { id: p.id, roomId: p.roomId, carryCap: carryCap(p) };
}

export function baseSkill(p: Player, skill: Id): number {
  return p.skills.get(skill)?.rank ?? 0;
}
/** Effective skill rank: trained rank plus bonuses from worn and held gear. */
export function skillRank(p: Player, skill: Id): number {
  let rank = baseSkill(p, skill);
  for (const i of items.ownedBy(p.id)) {
    const b = i.def.skillBonus?.[skill];
    if (b) rank += b;
  }
  return rank;
}

// ─────────────────────────────── Status effects ───────────────────────────────

export function hasStatus(p: Player, id: string): boolean {
  const s = p.statuses.get(id);
  return !!s && s.until > Date.now();
}
export function addStatus(p: Player, id: string, seconds: number, potency = 1, quiet = false): void {
  const def = STATUSES[id];
  if (!def) return;
  const had = hasStatus(p, id);
  const until = Date.now() + seconds * 1000;
  const prev = p.statuses.get(id);
  p.statuses.set(id, { until: Math.max(until, had && prev ? prev.until : 0), potency: Math.max(potency, had && prev ? prev.potency : 0) });
  p.dirty = true;
  if (!had && !quiet) p.send(def.good ? 'text' : 'combat', def.good ? def.on : `**${def.on}**`);
}
export function removeStatus(p: Player, id: string, quiet = false): boolean {
  if (!p.statuses.has(id)) return false;
  const active = hasStatus(p, id);
  p.statuses.delete(id);
  p.dirty = true;
  if (active && !quiet) p.send('text', STATUSES[id].off);
  return active;
}
type ModKey = 'damage' | 'accuracy' | 'defense' | 'regen' | 'xp' | 'luck';
/** Combine a modifier over all active statuses. Multiplicative for damage/regen/xp, additive otherwise. */
export function statusMod(p: Player, key: ModKey, base: number): number {
  const multiplicative = key === 'damage' || key === 'regen' || key === 'xp';
  let value = multiplicative ? (base || 1) : base;
  const now = Date.now();
  for (const [id, s] of p.statuses) {
    if (s.until <= now) continue;
    const m = STATUSES[id]?.mods?.[key];
    if (m === undefined) continue;
    value = multiplicative ? value * m : value + m;
  }
  return value;
}
export interface ActiveStatus { id: string; name: string; icon: string; good: boolean; desc: string; left: number }

export function activeStatuses(p: Player): ActiveStatus[] {
  const now = Date.now();
  const out: ActiveStatus[] = [];
  for (const [id, s] of p.statuses) {
    const def = STATUSES[id];
    if (s.until > now && def) out.push({ id, name: def.name, icon: def.icon, good: def.good, desc: def.desc, left: Math.round((s.until - now) / 1000) });
  }
  return out;
}

// ─────────────────────────────── Flags, counters, cooldowns ───────────────────────────────

export function getFlag(p: Player, key: string): string | number | undefined {
  return p.flags.get(key);
}
export function flagNum(p: Player, key: string): number {
  const v = p.flags.get(key);
  return typeof v === 'number' ? v : v ? Number(v) || 1 : 0;
}
export function setFlag(p: Player, key: string, value: string | number = 1): void {
  p.flags.set(key, value);
  db.prepare('INSERT INTO character_flags (character_id, key, value) VALUES (?, ?, ?) ON CONFLICT(character_id, key) DO UPDATE SET value = excluded.value')
    .run(p.id, key, JSON.stringify(value));
}
export function clearFlag(p: Player, key: string): void {
  p.flags.delete(key);
  db.prepare('DELETE FROM character_flags WHERE character_id = ? AND key = ?').run(p.id, key);
}
export function incFlag(p: Player, key: string, by = 1): number {
  const v = flagNum(p, key) + by;
  setFlag(p, key, v);
  return v;
}

export function cooldownLeft(p: Player, key: string): number {
  const until = p.data.cooldowns?.[key] ?? 0;
  return Math.max(0, Math.ceil((until - Date.now()) / 1000));
}
export function setCooldown(p: Player, key: string, seconds: number): void {
  const cds = (p.data.cooldowns ??= {});
  const now = Date.now();
  for (const k of Object.keys(cds)) if (cds[k] <= now) delete cds[k];
  cds[key] = now + seconds * 1000;
  p.dirty = true;
}
export function bump(p: Player, counter: string, by = 1): number {
  const counts = (p.data.counts ??= {});
  counts[counter] = (counts[counter] ?? 0) + by;
  p.dirty = true;
  return counts[counter];
}

// ─────────────────────────────── Experience and skills ───────────────────────────────

export function xpToNext(level: number): number {
  return Math.round((100 * Math.pow(level, 1.5)) / 10) * 10;
}
export function skillXpToNext(rank: number): number {
  return 30 + rank * 12;
}
/** How far a teacher's lessons can take a skill: experience has to make room for instruction. Practice has no such limit. */
export function lessonCap(p: Player): number {
  return Math.min(MAX_SKILL, 10 + p.level * 3);
}

const LEVEL_TITLES: Record<number, string> = {
  10: 'the Seasoned', 20: 'the Veteran', 30: 'the Renowned', 40: 'the Illustrious', 50: 'Legend of Lanka',
};

let xpBonusHook: () => number = () => 1;
/** Events may install a global experience multiplier. */
export function setXpBonusHook(fn: () => number): void {
  xpBonusHook = fn;
}

export function gainXp(p: Player, amount: number, quiet = false): void {
  if (amount <= 0 || p.level >= MAX_LEVEL) return;
  const gained = Math.max(1, Math.round(amount * statusMod(p, 'xp', 1) * xpBonusHook()));
  p.xp += gained;
  p.dirty = true;
  if (!quiet) p.send('skill', `You gain ${gained} experience.`);
  while (p.level < MAX_LEVEL && p.xp >= xpToNext(p.level)) {
    p.xp -= xpToNext(p.level);
    p.level++;
    p.attrPoints += 2;
    p.data.trainPoints = (p.data.trainPoints ?? 0) + 1;
    p.hp = maxHp(p); p.sp = maxSp(p); p.fp = maxFp(p);
    const tp = p.data.trainPoints;
    p.send('system', `**You have reached level ${p.level}!** You feel stronger, and have ${p.attrPoints} attribute point${p.attrPoints === 1 ? '' : 's'} to spend (IMPROVE <attribute>) and ${tp} training point${tp === 1 ? '' : 's'} for a teacher (HELP TRAIN).`);
    const t = LEVEL_TITLES[p.level];
    if (t) addTitle(p, t);
    if (p.level % 5 === 0) {
      toAll('event', `Word spreads: ${p.name} has reached level ${p.level}.`, p);
      logDeed('level', `${p.name} reached level ${p.level}.`);
    }
    savePlayer(p);
  }
  if (p.level >= MAX_LEVEL) p.xp = 0;
}

/**
 * Award skill practice. `difficulty` is the rank the task was pitched at:
 * work far below your rank teaches little, work above it teaches more.
 */
export function gainSkill(p: Player, skillId: Id, amount: number, difficulty?: number): void {
  const def = world.skills.get(skillId);
  if (!def || amount <= 0) return;
  let s = p.skills.get(skillId);
  if (!s) { s = { rank: 0, xp: 0 }; p.skills.set(skillId, s); }
  if (s.rank >= MAX_SKILL) return;
  let gain = amount * (1 + (attr(p, def.attr) - 10) * 0.03);
  if (difficulty !== undefined) gain *= clamp(1 + (difficulty - s.rank) / 40, 0.15, 1.6);
  s.xp += Math.max(1, Math.round(gain));
  // A big lesson can be worth several ranks at once: say so in one line, not one line a rank.
  const before = s.rank;
  let bonusXp = 0;
  let milestone = 0;
  while (s.rank < MAX_SKILL && s.xp >= skillXpToNext(s.rank)) {
    s.xp -= skillXpToNext(s.rank);
    s.rank++;
    bonusXp += 10 + s.rank * 3;
    if (s.rank === 25 || s.rank === 50 || s.rank === 75 || s.rank === 100) milestone = s.rank;
  }
  const ranked = s.rank > before;
  if (ranked) {
    p.send('skill', s.rank - before === 1
      ? `**Your ${def.name} skill rises to ${s.rank}.**`
      : `**Your ${def.name} skill rises ${s.rank - before} ranks, to ${s.rank}.**`);
    gainXp(p, bonusXp, true);
    if (milestone) {
      const word = milestone === 100 ? 'grand master' : milestone === 75 ? 'master' : milestone === 50 ? 'expert' : 'journeyman';
      p.send('system', `You are now a ${word} of ${def.name.toLowerCase()}.`);
      if (milestone >= 75) logDeed('skill', `${p.name} became a ${word} of ${def.name.toLowerCase()}.`);
    }
  }
  db.prepare('INSERT INTO character_skills (character_id, skill_id, rank, xp) VALUES (?, ?, ?, ?) ON CONFLICT(character_id, skill_id) DO UPDATE SET rank = excluded.rank, xp = excluded.xp')
    .run(p.id, skillId, s.rank, s.xp);
  if (ranked) {
    // Lazy import avoids a cycle: quests depend on this module.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    (require('./quests') as typeof import('./quests')).questEvent(p, 'skill', skillId, 0);
  }
}

/** Set a skill's rank outright (a keeper's hand, or a test's): written down at once, as practice is. */
export function setSkill(p: Player, skillId: Id, rank: number): void {
  if (!world.skills.has(skillId)) return;
  const s = { rank: clamp(Math.floor(rank), 0, MAX_SKILL), xp: 0 };
  p.skills.set(skillId, s);
  db.prepare('INSERT INTO character_skills (character_id, skill_id, rank, xp) VALUES (?, ?, ?, ?) ON CONFLICT(character_id, skill_id) DO UPDATE SET rank = excluded.rank, xp = excluded.xp')
    .run(p.id, skillId, s.rank, s.xp);
}

export interface CheckResult { success: boolean; margin: number; chance: number }

/** A skill test. `bonus` covers tools, circumstances and the like. Margin > 0 on success; larger is better. */
export function skillCheck(p: Player, skillId: Id, difficulty: number, bonus = 0): CheckResult {
  const def = world.skills.get(skillId);
  const a = def ? attr(p, def.attr) - 10 : 0;
  const effective = skillRank(p, skillId) + a + bonus + luck(p) / 2;
  const pct = clamp(50 + (effective - difficulty) * 2.5, 5, 96);
  const roll = rand(1, 100);
  return { success: roll <= pct, margin: pct - roll, chance: pct };
}

// ─────────────────────────────── Reputation, titles, journal, recipes ───────────────────────────────

export function repOf(p: Player, faction: Id): number {
  return p.rep.get(faction) ?? 0;
}
export function repRank(value: number): string {
  if (value <= -50) return 'hated';
  if (value <= -15) return 'distrusted';
  if (value < 15) return 'unknown';
  if (value < 40) return 'known';
  if (value < 75) return 'trusted';
  return 'honored';
}
function storeRep(p: Player, faction: Id, value: number): void {
  p.rep.set(faction, value);
  db.prepare('INSERT INTO character_rep (character_id, faction_id, value) VALUES (?, ?, ?) ON CONFLICT(character_id, faction_id) DO UPDATE SET value = excluded.value')
    .run(p.id, faction, value);
}
export function changeRep(p: Player, faction: Id, delta: number, quiet = false): void {
  const def = world.factions.get(faction);
  if (!def || !delta) return;
  const before = repOf(p, faction);
  // A practised diplomat makes more of every good turn.
  if (delta > 0) { delta = Math.max(1, Math.round(delta * (1 + skillRank(p, 'diplomacy') / 200))); gainSkill(p, 'diplomacy', 2 + delta); }
  const after = clamp(before + delta, -100, 100);
  storeRep(p, faction, after);
  if (!quiet) {
    p.send('skill', `Your standing with ${def.name} ${delta > 0 ? 'improves' : 'suffers'}.`);
    if (repRank(before) !== repRank(after)) p.send('system', `You are now **${repRank(after)}** to ${def.name}.`);
  }
  for (const [rival, ratio] of def.rivals ?? []) {
    const shift = -Math.round(delta * ratio);
    if (shift) storeRep(p, rival, clamp(repOf(p, rival) + shift, -100, 100));
  }
}

export function addTitle(p: Player, title: string): void {
  const titles = (p.data.titles ??= []);
  if (titles.includes(title)) return;
  titles.push(title);
  if (!p.title) p.title = title;
  p.dirty = true;
  p.send('system', `You have earned the title **${title}**. (TITLE to choose which you display.)`);
}

export function discover(p: Player, key: string, title: string, xp: number): boolean {
  if (p.journal.has(key)) return false;
  p.journal.set(key, title);
  db.prepare('INSERT OR IGNORE INTO character_journal (character_id, key, title, at) VALUES (?, ?, ?, ?)').run(p.id, key, title, Date.now());
  p.send('quest', `*Discovery: ${title}.*`);
  if (xp > 0) gainXp(p, xp);
  /* eslint-disable @typescript-eslint/no-var-requires */
  (require('./quests') as typeof import('./quests')).questEvent(p, 'discover', key, 1);
  (require('./events') as typeof import('./events')).setRecord(p, 'discoveries', 1, title, 'sum');
  /* eslint-enable @typescript-eslint/no-var-requires */
  return true;
}

export function knowsRecipe(p: Player, recipeId: Id): boolean {
  const r = world.recipes.get(recipeId);
  return !!r && (!r.learned || p.recipes.has(recipeId));
}
export function learnRecipe(p: Player, recipeId: Id): boolean {
  const r = world.recipes.get(recipeId);
  if (!r || p.recipes.has(recipeId)) return false;
  p.recipes.add(recipeId);
  db.prepare('INSERT OR IGNORE INTO character_recipes (character_id, recipe_id) VALUES (?, ?)').run(p.id, recipeId);
  p.send('skill', `You have learned how to make **${r.name}**.`);
  return true;
}

export function addCoins(p: Player, delta: number): void {
  p.coins = Math.max(0, p.coins + Math.round(delta));
  p.dirty = true;
}

export function saveQuest(p: Player, questId: Id): void {
  const q = p.quests.get(questId);
  if (!q) {
    db.prepare('DELETE FROM character_quests WHERE character_id = ? AND quest_id = ?').run(p.id, questId);
    return;
  }
  db.prepare(`INSERT INTO character_quests (character_id, quest_id, status, progress, started_at, completed_at, times) VALUES (?, ?, ?, ?, ?, ?, ?)
              ON CONFLICT(character_id, quest_id) DO UPDATE SET status = excluded.status, progress = excluded.progress,
              started_at = excluded.started_at, completed_at = excluded.completed_at, times = excluded.times`)
    .run(p.id, questId, q.status, JSON.stringify(q.progress), q.startedAt, q.completedAt, q.times);
}

export function npcMemory(p: Player, npcId: Id): NpcMemory {
  let m = p.npc.get(npcId);
  if (!m) { m = { affinity: 0 }; p.npc.set(npcId, m); }
  return m;
}
export function saveNpcMemory(p: Player, npcId: Id): void {
  const m = p.npc.get(npcId);
  if (!m) return;
  const { affinity, ...rest } = m;
  db.prepare('INSERT INTO character_npc (character_id, npc_id, affinity, memory) VALUES (?, ?, ?, ?) ON CONFLICT(character_id, npc_id) DO UPDATE SET affinity = excluded.affinity, memory = excluded.memory')
    .run(p.id, npcId, affinity, JSON.stringify(rest));
}

/** Record something noteworthy for the town criers, gossiping NPCs and the world director. */
export function logDeed(kind: string, text: string): void {
  db.prepare('INSERT INTO world_log (kind, text, at) VALUES (?, ?, ?)').run(kind, text, Date.now());
  db.prepare('DELETE FROM world_log WHERE id NOT IN (SELECT id FROM world_log ORDER BY id DESC LIMIT 200)').run();
}
export function recentDeeds(limit = 10): { kind: string; text: string; at: number }[] {
  return db.prepare('SELECT kind, text, at FROM world_log ORDER BY id DESC LIMIT ?').all(limit) as { kind: string; text: string; at: number }[];
}

// ─────────────────────────────── Persistence ───────────────────────────────

export function nameError(name: string): string | null {
  if (!/^[A-Za-z][A-Za-z'-]{2,15}$/.test(name)) return 'Names must be 3–16 letters (apostrophes and hyphens allowed).';
  const lower = name.toLowerCase();
  for (const n of world.npcs.values()) {
    if (n.name.toLowerCase().split(/\s+/).includes(lower)) return 'That name belongs to someone already living in Ceylon.';
  }
  const reserved = ['admin', 'system', 'someone', 'you', 'all', 'everyone', 'nobody', 'self', 'me', 'here', 'gm', 'moderator', 'server'];
  if (reserved.includes(lower)) return 'That name is reserved.';
  return null;
}

/** The most characters one account may keep. */
export const MAX_CHARACTERS = 5;

/** Create a character with the kit of the chosen background. Returns the new id or an error message. */
export function createCharacter(accountId: string, rawName: string, backgroundId: string, handed: 'right' | 'left' = 'right'): { id?: string; error?: string } {
  const name = cap(rawName.trim());
  const err = nameError(name);
  if (err) return { error: err };
  const bg = backgrounds()[backgroundId];
  if (!bg) return { error: 'Unknown background.' };
  if (db.prepare('SELECT 1 FROM characters WHERE name = ? COLLATE NOCASE').get(name)) return { error: 'That name is already taken.' };
  const count = (db.prepare('SELECT COUNT(*) AS n FROM characters WHERE account_id = ?').get(accountId) as { n: number }).n;
  if (count >= MAX_CHARACTERS) return { error: `You already have ${MAX_CHARACTERS} characters, as many as one account may keep. Delete one to make room.` };

  const id = uuid();
  const attrs: Record<string, number> = {};
  for (const a of ATTRS) attrs[a] = 10 + (bg.attrs[a] ?? 0);
  const create = db.transaction(() => {
    db.prepare(`INSERT INTO characters (id, account_id, name, background, handed, room_id, bind_room, strength, agility, endurance, intellect,
                perception, presence, willpower, coins) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(id, accountId, name, bg.id, handed, world.startRoom, null, attrs.strength, attrs.agility, attrs.endurance, attrs.intellect,
        attrs.perception, attrs.presence, attrs.willpower, bg.coins);
    for (const [skill, rank] of Object.entries(bg.skills)) {
      if (world.skills.has(skill)) db.prepare('INSERT INTO character_skills (character_id, skill_id, rank, xp) VALUES (?, ?, ?, 0)').run(id, skill, rank);
    }
    let bag: items.Inst | undefined;
    for (const itemId of bg.wear) {
      const def = world.items.get(itemId);
      if (!def || !def.slot) continue;
      const state: items.InstState = def.container && def.container.closable !== false ? { open: true } : {};
      const inst = items.createItem(itemId, 1, { owner: id, slot: def.slot }, state);
      if (def.container && (!bag || def.container.capacity > bag.def.container!.capacity)) bag = inst;
    }
    for (const [itemId, qty] of bg.kit) {
      const def = world.items.get(itemId);
      if (!def) continue;
      const inst = items.createItem(itemId, qty, { nowhere: true }, items.freshState(def, 40));
      if (bag && !items.fitError(bag, inst)) items.place(inst, { container: bag.id });
      else items.place(inst, { container: items.vaultOf(id).id });
    }
  });
  create();
  // A newcomer steps ashore rested: full health, stamina and focus for these attributes and this kit.
  const fresh = loadPlayer(id);
  if (fresh) db.prepare('UPDATE characters SET health = ?, stamina = ?, focus = ? WHERE id = ?').run(maxHp(fresh), maxSp(fresh), maxFp(fresh), id);
  return { id };
}

export function loadPlayer(characterId: string): Player | null {
  const row = db.prepare('SELECT * FROM characters WHERE id = ?').get(characterId) as CharRow | undefined;
  if (!row) return null;
  const p = new Player(row.id, row.account_id, row.name);
  p.background = row.background;
  p.handed = row.handed === 'left' ? 'left' : 'right';
  p.roomId = row.room_id && world.rooms.has(row.room_id) ? row.room_id : world.startRoom;
  p.bindRoom = row.bind_room && world.rooms.has(row.bind_room) ? row.bind_room : null;
  p.level = clamp(row.level, 1, MAX_LEVEL);
  p.xp = row.experience;
  p.attrPoints = row.attr_points;
  for (const a of ATTRS) p.attrs[a] = row[a];
  p.coins = row.coins; p.bank = row.bank; p.title = row.title; p.playSeconds = row.play_seconds;
  try { p.data = JSON.parse(row.data || '{}') as CharData; } catch { p.data = {}; }

  for (const r of db.prepare('SELECT skill_id, rank, xp FROM character_skills WHERE character_id = ?').all(p.id) as { skill_id: string; rank: number; xp: number }[]) {
    if (world.skills.has(r.skill_id)) p.skills.set(r.skill_id, { rank: r.rank, xp: r.xp });
  }
  for (const r of db.prepare('SELECT key, value FROM character_flags WHERE character_id = ?').all(p.id) as { key: string; value: string }[]) {
    try { p.flags.set(r.key, JSON.parse(r.value) as string | number); } catch { p.flags.set(r.key, r.value); }
  }
  for (const r of db.prepare('SELECT * FROM character_quests WHERE character_id = ?').all(p.id) as
    { quest_id: string; status: string; progress: string; started_at: number; completed_at: number | null; times: number }[]) {
    let progress: Record<string, number> = {};
    try { progress = JSON.parse(r.progress) as Record<string, number>; } catch { /* empty */ }
    p.quests.set(r.quest_id, { status: r.status as QuestState['status'], progress, startedAt: r.started_at, completedAt: r.completed_at, times: r.times });
  }
  for (const r of db.prepare('SELECT faction_id, value FROM character_rep WHERE character_id = ?').all(p.id) as { faction_id: string; value: number }[]) {
    p.rep.set(r.faction_id, r.value);
  }
  for (const r of db.prepare('SELECT npc_id, affinity, memory FROM character_npc WHERE character_id = ?').all(p.id) as { npc_id: string; affinity: number; memory: string }[]) {
    let mem: Partial<NpcMemory> = {};
    try { mem = JSON.parse(r.memory) as Partial<NpcMemory>; } catch { /* empty */ }
    p.npc.set(r.npc_id, { ...mem, affinity: r.affinity });
  }
  for (const r of db.prepare('SELECT key, title FROM character_journal WHERE character_id = ?').all(p.id) as { key: string; title: string }[]) {
    p.journal.set(r.key, r.title);
  }
  for (const r of db.prepare('SELECT recipe_id FROM character_recipes WHERE character_id = ?').all(p.id) as { recipe_id: string }[]) p.recipes.add(r.recipe_id);
  for (const r of db.prepare('SELECT ignored_id FROM ignores WHERE character_id = ?').all(p.id) as { ignored_id: string }[]) p.ignores.add(r.ignored_id);

  const now = Date.now();
  for (const [id, s] of Object.entries(p.data.statuses ?? {})) {
    if (STATUSES[id] && (s as StatusState).until > now) p.statuses.set(id, s as StatusState);
  }
  p.hp = clamp(row.health, 1, maxHp(p));
  p.sp = clamp(row.stamina, 0, maxSp(p));
  p.fp = clamp(row.focus, 0, maxFp(p));
  return p;
}

export function savePlayer(p: Player): void {
  const now = Date.now();
  p.playSeconds += Math.round((now - p.lastSaveAt) / 1000);
  p.lastSaveAt = now;
  const statuses: Record<string, StatusState> = {};
  for (const [id, s] of p.statuses) if (s.until > now) statuses[id] = s; else p.statuses.delete(id);
  p.data.statuses = statuses;
  db.prepare(`UPDATE characters SET room_id = ?, bind_room = ?, level = ?, experience = ?, attr_points = ?,
              strength = ?, agility = ?, endurance = ?, intellect = ?, perception = ?, presence = ?, willpower = ?,
              health = ?, health_max = ?, stamina = ?, stamina_max = ?, focus = ?, focus_max = ?, coins = ?, bank = ?, title = ?,
              data = ?, last_active = datetime('now'), play_seconds = ? WHERE id = ?`)
    .run(p.roomId, p.bindRoom, p.level, p.xp, p.attrPoints,
      p.attrs.strength, p.attrs.agility, p.attrs.endurance, p.attrs.intellect, p.attrs.perception, p.attrs.presence, p.attrs.willpower,
      Math.max(1, Math.round(p.hp)), maxHp(p), Math.round(p.sp), maxSp(p), Math.round(p.fp), maxFp(p), p.coins, p.bank, p.title,
      JSON.stringify(p.data), p.playSeconds, p.id);
  p.dirty = false;
}

export function saveAllPlayers(): void {
  for (const p of players.values()) savePlayer(p);
}

/** Permanently delete a character and everything belonging to it. */
export function deleteCharacter(characterId: string): void {
  const run = db.transaction(() => {
    items.destroyAllOwnedBy(characterId);
    for (const t of ['character_skills', 'character_quests', 'character_flags', 'character_rep', 'character_npc', 'character_journal',
      'character_recipes', 'ignores', 'event_scores', 'records', 'project_contrib', 'pending_rewards']) {
      db.prepare(`DELETE FROM ${t} WHERE character_id = ?`).run(characterId);
    }
    db.prepare('DELETE FROM ignores WHERE ignored_id = ?').run(characterId);
    db.prepare('DELETE FROM plots WHERE owner_id = ?').run(characterId);
    db.prepare('DELETE FROM structures WHERE owner_id = ?').run(characterId);
    db.prepare('UPDATE invites SET invited_by = NULL WHERE invited_by = ?').run(characterId);
    db.prepare('DELETE FROM reports WHERE reporter_character_id = ?').run(characterId);
    db.prepare('DELETE FROM characters WHERE id = ?').run(characterId);
  });
  run();
}

/** Bring a loaded player into the world. */
export function enterWorld(p: Player): void {
  addPlayer(p);
}

// ─────────────────────────────── HUD ───────────────────────────────

/** Push a silent status update for the client's heads-up display. */
export function sendVitals(p: Player): void {
  if (!p.conn) return;
  const room = world.rooms.get(p.roomId);
  const region = room ? world.regions.get(room.region) : undefined;
  const t = gameTime();
  const r = items.inHand(p.id, 'right_hand');
  const l = items.inHand(p.id, 'left_hand');
  let target: { name: string; pct: number } | null = null;
  if (p.target?.kind === 'mob') {
    const m = mobs.get(p.target.uid);
    if (m) target = { name: m.def.name, pct: Math.round((m.hp / m.maxHp) * 100) };
  } else if (p.target?.kind === 'player') {
    const o = players.get(p.target.id);
    if (o) target = { name: o.name, pct: Math.round((o.hp / maxHp(o)) * 100) };
  }
  const party = partyOf(p);
  p.send('vitals', '', {
    name: p.name, title: p.title,
    hp: Math.round(p.hp), hpMax: maxHp(p), sp: Math.round(p.sp), spMax: maxSp(p), fp: Math.round(p.fp), fpMax: maxFp(p),
    level: p.level, xp: p.xp, xpNext: xpToNext(p.level), coins: p.coins, purse: moneyShort(p.coins),
    right: r ? items.nameOf(r, { notes: true }) : null,
    left: l ? items.nameOf(l, { notes: true }) : (r && r.def.hands === 2 ? '(both hands)' : null),
    weight: Math.round(items.carriedWeight(p.id)), cap: carryCap(p),
    skills: [...p.skills.entries()].filter(([, s]) => s.rank > 0)
      .map(([id, s]) => ({ name: world.skills.get(id)?.name ?? id, rank: s.rank }))
      .sort((a, b) => b.rank - a.rank || a.name.localeCompare(b.name)),
    points: p.data.trainPoints ?? 0,
    statuses: activeStatuses(p).map(s => ({ name: s.name, icon: s.icon, good: s.good, desc: s.desc })),
    target, pose: p.pose, down: p.isDown, hidden: p.hidden,
    clock: clockText(t), tod: t.timeOfDay, weather: region ? weatherNow(region.climate) : 'clear',
    party: party ? [...party.members].map(id => players.get(id)).filter((m): m is Player => !!m && m !== p)
      .map(m => ({ name: m.name, pct: Math.round((m.hp / maxHp(m)) * 100) })) : [],
  });
}
