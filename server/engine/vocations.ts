import db, { getWorldState, setWorldState } from '../db';
import { config } from '../config';
import * as ch from './character';
import { apply, check, setWorldFlag, worldFlag } from './cond';
import { gameTime, weatherNow } from './clock';
import * as events from './events';
import * as items from './items';
import * as quests from './quests';
import { mobsInRoom, partyOf, players, playersInRoom, toRoom, type Player } from './state';
import { cap, chance, clamp, fmtDuration, fold, listJoin, matchesWords, money, pick, rand, randf, weightedPick, withArticle } from './text';
import type { CropDef, FishEntry, Id, ItemDef, NodeDef, NodeRef, ProjectDef, RecipeDef, RoomDef } from './types';
import { exitOf, world } from './world';

/**
 * Hobbies and trades: gathering from resource nodes, foraging, fishing, hunting,
 * gem washing and cutting, crafting from recipes, farming, camping and community building.
 */

/* eslint-disable @typescript-eslint/no-var-requires */
const combatMod = () => require('./combat') as typeof import('./combat');

/** "The cinnamon bushes have…", "the tideline has…": node names are written to be read mid-sentence. */
const hasHave = (name: string): string => (/[^s]s$/.test(name) ? 'have' : 'has');
const moveMod = () => require('./commands/movement') as typeof import('./commands/movement');
/* eslint-enable @typescript-eslint/no-var-requires */

/** Start a timed piece of work. In tests the work completes at once. */
export function work(p: Player, seconds: number, done: () => void): void {
  if (config.isTest) { done(); return; }
  p.busyUntil = Date.now() + seconds * 1000;
  p.session.work = p.later(seconds * 1000, () => {
    delete p.session.work;
    p.busyUntil = 0;
    if (!p.isDown) done();
  });
}

/** Abandon a timed piece of work in progress (STOP, or being knocked about). */
export function cancelWork(p: Player): boolean {
  const t = p.session.work as NodeJS.Timeout | undefined;
  if (!t) return false;
  clearTimeout(t);
  p.timers.delete(t);
  delete p.session.work;
  p.busyUntil = 0;
  return true;
}

function needStamina(p: Player, cost: number): boolean {
  if (p.sp >= cost) return true;
  p.send('error', 'You are too tired. Rest a while (REST), or eat something.');
  return false;
}

function toolBonus(tool: items.Inst | undefined): number {
  return tool ? ((tool.def.tier ?? 1) - 1) * 4 : 0;
}

/**
 * Quest progress and competition scores for a haul. A character should hear what they got before
 * they hear what it counted towards, so the credit is collected and paid out after the result line.
 */
type Credit = () => void;
function gathered(p: Player, item: Id, qty: number, tags: string[] | undefined, score = true): Credit {
  return () => {
    quests.questEvent(p, 'gather', item, qty, { tags });
    quests.questEvent(p, 'have', item, 0, { tags });
    if (score) events.scoreEvent(p, 'gather', item, qty, tags);
  };
}

/** The "you tuck it away" note, made to agree when several different things were got at once. */
function noteFor(note: string, kinds: number): string {
  return kinds > 1 ? note.replace('You tuck it into', 'You tuck them into').replace('put it, so it falls', 'put them, so they fall') : note;
}

/** Work done with the bare hands needs one of them empty. */
function handFree(p: Player, doing: string): boolean {
  if (items.freeHand(p.id)) return true;
  p.send('error', `Your hands are full: you need one free to ${doing}. (STOW or SHEATHE something, or DROP it.)`);
  return false;
}

const BARE_HANDS: Record<string, string> = {
  pick: 'pick anything', gather: 'gather anything', harvest: 'bring in a crop', dive: 'dive', climb: 'climb', pan: 'work the pan', cut: 'cut and bundle', dig: 'dig', tap: 'tap a tree', peel: 'peel bark', mine: 'work the rock', chop: 'fell timber',
};

function receive(p: Player, defId: Id, qty: number, state: items.InstState = {}, stowFirst = false): { name: string; note: string } {
  const res = items.giveItem(ch.receiver(p), defId, qty, state, stowFirst);
  const name = res.inst ? items.nameOf(res.inst, { qty }) : (world.items.get(defId)?.name ?? defId);
  return { name, note: items.givePhrase(res) };
}

// ─────────────────────────────── Structures: tents, fires, snares ───────────────────────────────

export interface Structure {
  id: number; kind: 'tent' | 'fire' | 'snare'; room_id: string; owner_id: string; owner_name: string;
  def_id: string | null; state: string; created_at: number; expires_at: number;
}

let structures: Structure[] | null = null;
function allStructures(): Structure[] {
  if (!structures) structures = db.prepare('SELECT * FROM structures').all() as Structure[];
  return structures;
}
export function reloadStructures(): void {
  structures = null;
}
export function structuresIn(roomId: Id): Structure[] {
  return allStructures().filter(s => s.room_id === roomId);
}
function addStructure(kind: Structure['kind'], p: Player, defId: string | null, seconds: number, state: Record<string, unknown> = {}): Structure {
  const now = Date.now();
  const info = db.prepare('INSERT INTO structures (kind, room_id, owner_id, owner_name, def_id, state, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(kind, p.roomId, p.id, p.name, defId, JSON.stringify(state), now, now + seconds * 1000);
  const s: Structure = { id: Number(info.lastInsertRowid), kind, room_id: p.roomId, owner_id: p.id, owner_name: p.name, def_id: defId, state: JSON.stringify(state), created_at: now, expires_at: now + seconds * 1000 };
  allStructures().push(s);
  return s;
}
function removeStructure(s: Structure): void {
  db.prepare('DELETE FROM structures WHERE id = ?').run(s.id);
  structures = allStructures().filter(x => x.id !== s.id);
}

export function hasFire(roomId: Id): boolean {
  return allStructures().some(s => s.kind === 'fire' && s.room_id === roomId && s.expires_at > Date.now());
}

function tentFor(p: Player, roomId: Id): Structure | undefined {
  const party = partyOf(p);
  return structuresIn(roomId).find(s => s.kind === 'tent' && (s.owner_id === p.id || (party?.members.has(s.owner_id) ?? false)));
}

/** Recovery multiplier from shelter: a tent you may use, or a roof over your head at an inn. */
export function shelterBonus(p: Player): number {
  if (p.pose === 'standing') return 1;
  const tent = tentFor(p, p.roomId);
  if (tent?.def_id) return world.items.get(tent.def_id)?.shelter?.rest ?? 1.5;
  const flags = world.rooms.get(p.roomId)?.flags ?? [];
  if (flags.includes('inn')) return 1.5;
  return hasFire(p.roomId) ? 1.25 : 1;
}

export function isSheltered(p: Player): boolean {
  const room = world.rooms.get(p.roomId);
  if (!room) return true;
  if ((room.flags ?? []).includes('indoors') || ['building', 'cave', 'mine', 'underwater'].includes(room.terrain)) return true;
  return !!tentFor(p, p.roomId);
}

/** Stations usable in a room: built-in, provided by fixtures, or a burning fire. */
export function stationsHere(roomId: Id): Set<string> {
  const out = new Set<string>(world.rooms.get(roomId)?.stations ?? []);
  for (const f of items.fixturesInRoom(roomId)) for (const s of f.def.stations ?? []) out.add(s);
  if (hasFire(roomId)) out.add('fire');
  return out;
}

export function structureLines(p: Player, roomId: Id): string[] {
  const out: string[] = [];
  for (const s of structuresIn(roomId)) {
    if (s.kind === 'tent') {
      const name = world.items.get(s.def_id ?? '')?.name ?? 'tent';
      out.push(s.owner_id === p.id ? `Your ${name} is pitched here.` : `${s.owner_name}'s ${name} is pitched here.`);
    } else if (s.kind === 'fire') {
      out.push('A campfire crackles here, throwing warm light.');
    } else if (s.kind === 'snare' && s.owner_id === p.id) {
      out.push('Your snare is set here, half hidden in the undergrowth.');
    }
  }
  return out;
}

const NO_CAMP_TERRAIN = ['town', 'building', 'sea', 'river', 'lake', 'underwater', 'mine'];

function canCamp(room: RoomDef): string | null {
  const flags = room.flags ?? [];
  if (flags.includes('campable')) return null;
  if (flags.includes('nocamp') || flags.includes('sacred')) return 'You cannot make camp here.';
  if (flags.includes('indoors') || flags.includes('safe') || NO_CAMP_TERRAIN.includes(room.terrain)) return 'This is no place to make camp. Find open country.';
  return null;
}

export function pitchTent(p: Player): void {
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  const no = canCamp(room);
  if (no) { p.send('error', no); return; }
  if (allStructures().some(s => s.kind === 'tent' && s.owner_id === p.id)) {
    p.send('error', 'You already have a tent pitched somewhere. STRIKE it first (or wait for it to come down).');
    return;
  }
  const tent = items.heldBy(p.id).find(i => i.def.shelter) ?? items.carriedDeep(p.id).find(i => i.def.shelter);
  if (!tent) { p.send('error', 'You have no tent or shelter to put up.'); return; }
  if (structuresIn(room.id).filter(s => s.kind === 'tent').length >= 4) { p.send('error', 'There is no room for another tent here.'); return; }
  if (!needStamina(p, 10)) return;
  const def = tent.def;
  const spec = def.shelter!;
  p.send('text', `You shake out the ${def.name} and set to work with poles and guy-lines...`);
  toRoom(p.roomId, 'text', `${p.name} begins putting up a ${def.name}.`, p);
  work(p, 5, () => {
    p.sp -= 10;
    const rank = ch.skillRank(p, 'camping');
    const seconds = spec.hours * 60 * config.secondsPerGameMinute * (1 + rank / 100);
    items.setQty(tent, tent.qty - 1);
    const s = addStructure('tent', p, def.id, seconds);
    if (world.items.has('tent_chest')) {
      const chest = items.createItem('tent_chest', 1, { room: p.roomId }, { open: true, owner: p.id, name: `kit chest in ${p.name}'s tent`, cap: spec.storage }, `tent:${s.id}`);
      void chest;
    }
    p.send('text', `Your ${def.name} is up. It will stand for about ${fmtDuration(seconds)}. Inside there is a kit chest for your things, and you will rest far better under cover. (REST or SLEEP here; STRIKE TENT to take it down.)`);
    toRoom(p.roomId, 'text', `${p.name}'s ${def.name} is up.`, p);
    ch.gainSkill(p, 'camping', 12, 10);
  });
}

function closeTent(s: Structure, giveBack: 'ground' | 'vault' | Player): void {
  const chest = items.fixtureByKey(`tent:${s.id}`);
  const owner = players.get(s.owner_id);
  if (chest) {
    for (const c of items.contentsOf(chest)) {
      if (giveBack === 'vault') items.place(c, { container: items.vaultOf(s.owner_id).id });
      else items.place(c, { room: s.room_id });
    }
    items.destroyItem(chest);
  }
  if (s.def_id && world.items.has(s.def_id)) {
    if (giveBack === 'vault') items.place(items.createItem(s.def_id, 1, { nowhere: true }), { container: items.vaultOf(s.owner_id).id });
    else if (giveBack !== 'ground' && owner) items.giveItem(ch.receiver(owner), s.def_id, 1);
    else items.createItem(s.def_id, 1, { room: s.room_id });
  }
  removeStructure(s);
}

export function strikeTent(p: Player): void {
  const s = structuresIn(p.roomId).find(x => x.kind === 'tent' && x.owner_id === p.id);
  if (!s) { p.send('error', 'You have no tent pitched here.'); return; }
  const chest = items.fixtureByKey(`tent:${s.id}`);
  const spill = chest ? items.contentsOf(chest).length : 0;
  closeTent(s, p);
  p.send('text', `You strike the tent and roll it up.${spill ? ' The things you left in the kit chest are piled on the ground.' : ''}`);
  toRoom(p.roomId, 'text', `${p.name} strikes their tent.`, p);
}

export function buildFire(p: Player): void {
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  const flags = room.flags ?? [];
  if (flags.includes('indoors') || flags.includes('sacred') || ['town', 'building', 'sea', 'river', 'lake', 'underwater'].includes(room.terrain)) {
    p.send('error', 'You cannot light a fire here.');
    return;
  }
  const existing = structuresIn(p.roomId).find(s => s.kind === 'fire');
  const wood = items.countCarried(p.id, 'tag:firewood');
  if (existing) {
    if (wood < 1) { p.send('error', 'You need firewood to feed the fire.'); return; }
    items.consumeCarried(p.id, 'tag:firewood', 1);
    existing.expires_at += 600000;
    db.prepare('UPDATE structures SET expires_at = ? WHERE id = ?').run(existing.expires_at, existing.id);
    p.send('text', 'You feed the fire. It blazes up.');
    return;
  }
  if (!items.carriedTool(p.id, 'tinderbox')) { p.send('error', 'You need a tinderbox to strike a light.'); return; }
  if (wood < 2) { p.send('error', 'You need at least two pieces of firewood. (Dead wood can be gathered in most wild places, or bought.)'); return; }
  if (moveMod().isRaining(room) && !tentFor(p, p.roomId)) { p.send('error', 'Everything is streaming wet. You will never get a fire going in this rain without shelter.'); return; }
  p.send('text', 'You build a little pyramid of wood, strike sparks into the tinder and coax a flame...');
  work(p, 4, () => {
    items.consumeCarried(p.id, 'tag:firewood', 2);
    const seconds = 900 * (1 + ch.skillRank(p, 'camping') / 60);
    addStructure('fire', p, null, seconds);
    toRoom(p.roomId, 'text', `A campfire catches and crackles into life${hasFireMsg(p)}.`);
    ch.gainSkill(p, 'camping', 8, 5);
  });
}
function hasFireMsg(p: Player): string {
  return mobsInRoom(p.roomId).some(m => (m.def.tags ?? []).includes('beast')) ? ' — the beasts nearby shy back from it' : '';
}

/** Runs every minute: fires die down, tents come down, exposure takes its toll. */
export function tickStructures(): void {
  const now = Date.now();
  for (const s of [...allStructures()]) {
    if (s.expires_at > now) continue;
    if (s.kind === 'tent') {
      closeTent(s, 'vault');
      const owner = players.get(s.owner_id);
      owner?.send('system', 'Your tent has finally sagged and been taken down. A carter has brought it and its contents to your bank strongbox for safe keeping.');
      toRoom(s.room_id, 'text', `${s.owner_name}'s tent is taken down and carted away.`);
    } else if (s.kind === 'fire') {
      removeStructure(s);
      toRoom(s.room_id, 'text', 'The campfire burns down to grey ash.');
    } else {
      removeStructure(s);
    }
  }
}

/** Runs every minute: weather and wild places wear on those caught out in them. */
export function tickExposure(): void {
  const t = gameTime();
  for (const p of players.values()) {
    if (p.isDown) continue;
    const room = world.rooms.get(p.roomId);
    const region = room ? world.regions.get(room.region) : undefined;
    if (!room || !region || isSheltered(p)) continue;
    const w = weatherNow(region.climate);
    const worn = items.wornBy(p.id);
    const hasTag = (tag: string) => worn.some(i => (i.def.tags ?? []).includes(tag));
    if ((w === 'rain' || w === 'storm') && !hasTag('rainproof')) ch.addStatus(p, 'drenched', 240);
    if ((w === 'rain' || w === 'storm') && ['jungle', 'swamp', 'forest'].includes(room.terrain) && region.climate !== 'dry'
      && !ch.hasStatus(p, 'repellent') && !hasTag('leechproof') && chance(0.12)) ch.addStatus(p, 'leeches', 120);
    if (w === 'heat' && !worn.some(i => i.slot === 'head') && chance(0.15)) ch.addStatus(p, 'sunstruck', 120);
    if (region.climate === 'hill' && (w === 'mist' || t.timeOfDay === 'night') && !hasTag('warm') && !hasFire(p.roomId) && chance(0.15)) ch.addStatus(p, 'chilled', 180);
  }
}

// ─────────────────────────────── Resource nodes ───────────────────────────────

const nodeState = new Map<string, { charges: number; readyAt: number }>();

function nodeDefsHere(p: Player, room: RoomDef): NodeDef[] {
  const out: NodeDef[] = [];
  for (const n of room.nodes ?? []) {
    const ref: NodeRef = typeof n === 'string' ? { node: n } : n;
    const def = world.nodes.get(ref.node);
    // A placement may say how the node looks in this room; everything else about it is the node's own.
    if (def && check(ref.if, { p })) out.push(ref.desc ? { ...def, desc: ref.desc } : def);
  }
  return out;
}

function nodeCharges(roomId: Id, def: NodeDef): number {
  const key = `${roomId}:${def.id}`;
  const now = Date.now();
  let s = nodeState.get(key);
  if (!s || (s.charges <= 0 && now >= s.readyAt)) {
    s = { charges: rand(def.charges[0], def.charges[1]), readyAt: 0 };
    nodeState.set(key, s);
  }
  return s.charges;
}

export function nodeLines(p: Player, room: RoomDef): string[] {
  return nodeDefsHere(p, room).map(def => {
    const left = nodeCharges(room.id, def);
    return left > 0 ? `${cap(def.desc)} (${def.verb.toUpperCase()})` : `${cap(def.name)} here ${hasHave(def.name)} been worked out for now.`;
  });
}

const VERB_GROUPS: Record<string, string[]> = {
  harvest: ['harvest', 'pick', 'gather', 'cut'], pick: ['pick', 'harvest', 'gather'], gather: ['gather', 'harvest', 'pick', 'collect'],
  cut: ['cut', 'harvest', 'chop'], chop: ['chop', 'cut', 'fell'], mine: ['mine', 'dig', 'quarry'], dig: ['dig', 'mine'], tap: ['tap'],
  peel: ['peel'], dive: ['dive'], pan: ['pan'], climb: ['climb'],
};

const WORK_LINES: Record<string, string> = {
  mine: 'You swing at the rock face; chips fly and the blows ring.',
  chop: 'You set your feet and swing. The blade bites into the wood.',
  harvest: 'You work your way carefully along, taking what is ready.',
  pick: 'You pick through the leaves and branches.',
  peel: 'You score the bark and ease the blade beneath it.',
  dig: 'You drive the blade into the earth and heave.',
  tap: 'You make the cut and set a pot to catch the flow.',
  gather: 'You stoop and gather what you can find.',
  cut: 'You cut and bundle, working steadily.',
  dive: 'You fill your lungs, and go down.',
  pan: 'You swirl the basket in the current.',
  climb: 'You shin your way up, hand over hand.',
};

/** Work a resource node with the given verb. Returns false if no node here answers to it. */
export function gather(p: Player, verb: string, arg: string): boolean {
  const room = world.rooms.get(p.roomId);
  if (!room) return false;
  const words = arg.toLowerCase().split(/\s+/).filter(Boolean);
  const nodes = nodeDefsHere(p, room).filter(d => (VERB_GROUPS[d.verb] ?? [d.verb]).includes(verb) || d.verb === verb);
  const def = nodes.find(d => matchesWords(words, [d.name, ...(d.keywords ?? [])])) ?? (words.length ? undefined : nodes[0]);
  if (!def) return false;
  if (!moveMod().canSee(p)) { p.send('error', 'It is too dark to see what you are doing.'); return true; }
  if (def.if && !check(def.if, { p })) { p.send('error', def.blocked ?? 'You cannot do that just now.'); return true; }
  const rank = ch.skillRank(p, def.skill);
  if (def.rank && rank < def.rank) {
    p.send('error', `You lack the knack for that yet (${world.skills.get(def.skill)?.name ?? def.skill} ${def.rank} needed; you have ${rank}).`);
    return true;
  }
  const tool = def.tool ? items.heldTool(p.id, def.tool) : undefined;
  if (def.tool && !tool) {
    const have = items.carriedTool(p.id, def.tool);
    p.send('error', have ? `You need your ${items.bareName(have)} in hand for that. (GET it out, or WIELD it.)` : `You need ${toolName(def.tool)} in hand for that.`);
    return true;
  }
  if (nodeCharges(room.id, def) <= 0) { p.send('error', `${cap(def.name)} here ${hasHave(def.name)} been worked out for now. Give it time.`); return true; }
  // Work without a tool is done with the hands, and one of them has to be empty.
  if (!def.tool && !handFree(p, BARE_HANDS[def.verb] ?? 'do that')) return true;
  // Armour drags a diver down: a little makes the dive harder, a great deal makes it the last one.
  const drag = def.verb === 'dive' ? Math.round(items.armourWeight(p.id)) : 0;
  if (drag >= 24) { p.send('error', 'You are wearing far too much to dive in: you would go down like an anchor and stay there. (REMOVE your armour first.)'); return true; }
  if (!needStamina(p, def.stamina)) return true;
  if (p.target) { p.send('error', 'Not while you are fighting!'); return true; }

  p.send('text', `${def.begin ?? WORK_LINES[def.verb] ?? 'You set to work.'}${drag >= 6 ? ' Your armour drags at you all the way.' : ''}`);
  toRoom(p.roomId, 'text', `${p.name} is working at ${def.name}.`, p);
  work(p, def.time ?? 3, () => {
    if (p.roomId !== room.id) return;
    p.sp = Math.max(0, p.sp - def.stamina);
    const state = nodeState.get(`${room.id}:${def.id}`);
    if (!state || state.charges <= 0) { p.send('text', 'Someone has beaten you to the last of it.'); return; }
    // Like the other trades: work at your own level comes off about three times in four.
    const res = ch.skillCheck(p, def.skill, def.difficulty, toolBonus(tool) + 10 - drag);
    if (def.hazard && chance(def.hazard.chance)) apply(def.hazard.do, { p });
    if (!res.success) {
      p.send('text', def.fail ?? 'You come away with nothing worth keeping this time.');
      ch.gainSkill(p, def.skill, 2, def.difficulty);
      return;
    }
    state.charges--;
    if (state.charges <= 0) state.readyAt = Date.now() + def.respawn * 1000;
    const bonus = events.eventMod('gather');
    const drops = items.rollLoot(def.yields, rank, e => check(e.if, { p }), ch.luck(p));
    const got: string[] = [];
    const credit: Credit[] = [];
    let note = '';
    for (const d of drops) {
      const idef = world.items.get(d.item);
      if (!idef) continue;
      const qty = Math.max(1, Math.round(d.qty * (bonus > 1 && chance(bonus - 1) ? 2 : 1) + (res.margin > 40 && (idef.stack ?? 1) > 1 ? 1 : 0)));
      const r = receive(p, d.item, qty, items.freshState(idef, 35 + res.margin / 2), true);
      got.push(r.name); note = r.note || note;
      credit.push(gathered(p, d.item, qty, idef.tags));
    }
    if (!got.length) { p.send('text', def.fail ?? 'Nothing worth keeping comes of it.'); ch.gainSkill(p, def.skill, 2, def.difficulty); return; }
    p.send('loot', `${def.success ?? 'Your work pays off.'} You get ${listJoin(got)}.${noteFor(note, got.length)}${state.charges <= 0 ? ` That is the last of it here for now.` : ''}`);
    for (const pay of credit) pay();
    ch.gainSkill(p, def.skill, 6 + def.difficulty / 8, def.difficulty);
    ch.gainXp(p, def.xp, true);
  });
  return true;
}

/** Kinds of tool that many different things can stand in for: named plainly, not after the cheapest example. */
const PLAIN_TOOL: Record<string, string> = {
  knife: 'a knife', hammer: 'a hammer', axe: 'an axe', skinning_knife: 'a skinning knife', peeling_knife: 'a peeling knife', fishing_rod: 'a line or a rod',
};
function toolName(tool: string): string {
  if (PLAIN_TOOL[tool]) return PLAIN_TOOL[tool];
  const best = [...world.items.values()].filter(i => (i.tool ?? []).includes(tool)).sort((a, b) => a.value - b.value)[0];
  if (!best) return `a ${tool.replace(/_/g, ' ')}`;
  return /^[aeiou]/i.test(best.name) ? `an ${best.name}` : `a ${best.name}`;
}

export function forage(p: Player): void {
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  const tableId = room.forage ?? (world.lootTables.has(`forage_${room.terrain}`) ? `forage_${room.terrain}` : undefined);
  const table = tableId ? world.lootTables.get(tableId) : undefined;
  if (!table) { p.send('text', 'There is nothing to forage for here.'); return; }
  if (!moveMod().canSee(p)) { p.send('error', 'It is too dark to tell a herb from a nettle.'); return; }
  const left = ch.cooldownLeft(p, `forage:${room.id}`);
  if (left > 0) { p.send('text', `You have picked this spot over. Try somewhere else, or come back in ${fmtDuration(left)}.`); return; }
  if (!handFree(p, 'forage')) return;
  if (!needStamina(p, 4)) return;
  p.send('text', 'You search the ground and the undergrowth...');
  toRoom(p.roomId, 'text', `${p.name} pokes about in the undergrowth.`, p);
  work(p, 3, () => {
    if (p.roomId !== room.id) return;
    p.sp = Math.max(0, p.sp - 4);
    ch.setCooldown(p, `forage:${room.id}`, 45);
    const rank = ch.skillRank(p, 'foraging');
    const region = world.regions.get(room.region);
    const difficulty = (region?.level[0] ?? 1) * 2 + 4;
    const res = ch.skillCheck(p, 'foraging', difficulty, 10);
    if (!res.success) { p.send('text', 'You turn up nothing of use.'); ch.gainSkill(p, 'foraging', 2, difficulty); return; }
    const drops = items.rollTable(table, rank, e => check(e.if, { p }), ch.luck(p));
    const got: string[] = [];
    const credit: Credit[] = [];
    let note = '';
    for (const d of drops) {
      const idef = world.items.get(d.item);
      if (!idef) continue;
      const r = receive(p, d.item, d.qty, items.freshState(idef), true);
      got.push(r.name); note = r.note || note;
      credit.push(gathered(p, d.item, d.qty, idef.tags));
    }
    if (!got.length) { p.send('text', 'You turn up nothing of use.'); return; }
    p.send('loot', `You find ${listJoin(got)}.${noteFor(note, got.length)}`);
    for (const pay of credit) pay();
    ch.gainSkill(p, 'foraging', 6, difficulty);
    ch.gainXp(p, 4, true);
  });
}

// ─────────────────────────────── Fishing ───────────────────────────────

interface FishingState { stage: 'waiting' | 'bite' | 'fight'; entry?: FishEntry; lb: number; rounds: number; roomId: Id; junk?: Id }

function fishingOf(p: Player): FishingState | undefined {
  return p.session.fishing as FishingState | undefined;
}

export function stopFishing(p: Player, msg?: string): void {
  if (!p.session.fishing) return;
  delete p.session.fishing;
  if (msg) p.send('text', msg);
}

export function fish(p: Player): void {
  const room = world.rooms.get(p.roomId);
  const table = room?.fish ? world.fishTables.get(room.fish) : undefined;
  if (!room || !table) { p.send('text', 'There is no water here worth fishing.'); return; }
  if (fishingOf(p)) { p.send('text', 'Your line is already in the water. Watch it. (REEL when something bites; STOP to bring it in.)'); return; }
  if (p.target) { p.send('error', 'Not while you are fighting!'); return; }
  const net = items.heldTool(p.id, 'cast_net');
  const rod = items.heldTool(p.id, 'fishing_rod');
  if (!rod && !net) {
    const have = items.carriedTool(p.id, 'fishing_rod') ?? items.carriedTool(p.id, 'cast_net');
    p.send('error', have ? `You need your ${items.bareName(have)} in hand to fish.` : 'You need a fishing line or rod in hand (or a cast net). The outfitters sell them.');
    return;
  }
  if (!needStamina(p, 3)) return;
  const rank = ch.skillRank(p, 'fishing');

  if (net && !rod) {
    // Cast net: a quick haul of small fry, no waiting on a bite.
    p.send('text', 'You gather the net, swing, and let it fly out in a wide circle over the water...');
    toRoom(p.roomId, 'text', `${p.name} throws a cast net.`, p);
    work(p, 4, () => {
      p.sp = Math.max(0, p.sp - 6);
      const small = table.entries.filter(e => e.lb[1] <= 3 && (!e.minRank || rank >= e.minRank) && check(e.if, { p }));
      const res = ch.skillCheck(p, 'fishing', 12, toolBonus(net));
      if (!small.length || !res.success) { p.send('text', 'The net comes back with nothing but weed.'); ch.gainSkill(p, 'fishing', 2, 12); return; }
      const got: Landed[] = [];
      const n = rand(1, 2 + Math.floor(rank / 25));
      for (let i = 0; i < n; i++) {
        const e = weightedPick(small, x => x.weight);
        if (!e) break;
        got.push(landFish(p, e, Math.round(randf(e.lb[0], e.lb[1]) * 10) / 10));
      }
      p.send('loot', `You haul the net in, heavy and flapping: ${listJoin(got.map(g => g.name))}.${got.find(g => g.note)?.note ?? ''}`);
      ch.gainSkill(p, 'fishing', 5, 12);
      for (const g of got) g.credit();
    });
    return;
  }

  const bait = items.carriedDeep(p.id).find(i => i.def.bait);
  const baitDef = bait?.def;
  if (bait) items.setQty(bait, bait.qty - 1);
  p.sp = Math.max(0, p.sp - 3);
  p.send('text', `You ${baitDef ? `bait the hook with ${withArticle(baitDef.name, baitDef.article)}` : 'have no bait, so you tie on a bare hook'} and cast out. The line settles. Now, wait for it... (REEL when you feel a bite.)`);
  toRoom(p.roomId, 'text', `${p.name} casts a line into the water.`, p);
  const state: FishingState = { stage: 'waiting', lb: 0, rounds: 0, roomId: room.id };
  p.session.fishing = state;
  const wait = config.isTest ? 0 : rand(5000, 13000) - Math.min(3000, rank * 40);
  const onBite = () => {
    if (fishingOf(p) !== state || p.roomId !== room.id) return;
    const t = gameTime();
    const mod = events.eventMod('fish') * (t.timeOfDay === 'dawn' || t.timeOfDay === 'dusk' ? 1.2 : 1) * (t.tide === 'rising' ? 1.1 : 1);
    const nothing = clamp((baitDef ? 0.15 : 0.45) / mod - rank * 0.002, 0.03, 0.6);
    if (chance(nothing)) { stopFishing(p, 'Nothing is biting. You bring your line in.'); ch.gainSkill(p, 'fishing', 1, 5); return; }
    if (table.junk?.length && chance(0.07)) {
      const j = pick(table.junk);
      if (!j.chance || chance(j.chance * 4)) { state.junk = j.item; }
    }
    const pool = table.entries.filter(e => (!e.minRank || rank >= e.minRank) && check(e.if, { p }));
    const likes = baitDef?.bait?.attracts ?? [];
    const power = baitDef?.bait?.power ?? 0;
    const entry = weightedPick(pool, e => e.weight * ((e.likes ?? []).some(l => likes.includes(l)) ? 2.5 : 1) * (e.legendary ? (1 + power / 4) * (ch.flagNum(p, `legend_${e.item}`) ? 0 : 1) : 1));
    if (!entry && !state.junk) { stopFishing(p, 'Nothing is biting. You bring your line in.'); return; }
    state.stage = 'bite';
    state.entry = entry;
    if (entry) {
      // Bigger fish for better anglers and better bait.
      const skew = Math.pow(Math.random(), clamp(1.6 - rank / 120 - power / 20, 0.6, 1.6));
      state.lb = Math.round((entry.lb[0] + (entry.lb[1] - entry.lb[0]) * skew) * 10) / 10;
      state.rounds = entry.difficulty >= 55 ? 2 : entry.difficulty >= 30 ? 1 : 0;
    }
    p.send('combat', state.junk ? '**The line goes heavy and dead — you have hooked something. (REEL!)**' : '**A sharp tug on the line! (REEL!)**');
    if (!config.isTest) p.later(6000, () => {
      if (fishingOf(p) === state && state.stage === 'bite') stopFishing(p, 'Too slow — the line goes slack. Whatever it was has taken your bait and gone.');
    });
  };
  if (config.isTest) onBite(); else p.later(wait, onBite);
}

interface Landed { name: string; note: string; credit: () => void }

/** Put a caught fish in the angler's keeping. `credit` (experience, quests, records) is run once the catch has been described. */
function landFish(p: Player, e: FishEntry, lb: number): Landed {
  const def = world.items.get(e.item) as ItemDef;
  const r = receive(p, e.item, 1, { lb });
  const credit = (): void => {
    ch.gainXp(p, Math.round(4 + e.difficulty / 3 + lb / 2), true);
    quests.questEvent(p, 'catch', e.item, 1, { tags: def.tags });
    quests.questEvent(p, 'have', e.item, 0, { tags: def.tags });
    events.scoreEvent(p, 'catch', e.item, lb, def.tags, `${lb} lb ${def.name}`);
    const best = events.topRecord('biggest_fish');
    if (events.setRecord(p, 'biggest_fish', lb, def.name, 'max') && (!best || lb > best.score) && lb >= 10) {
      toRoom(p.roomId, 'event', `*${p.name} has landed a ${lb} lb ${def.name} — the heaviest fish anyone can remember!*`);
      ch.logDeed('fish', `${p.name} landed a record ${lb} lb ${def.name}.`);
    }
    ch.bump(p, 'fish');
  };
  return { name: r.name, note: r.note, credit };
}

export function reel(p: Player): void {
  const state = fishingOf(p);
  if (!state) { p.send('text', 'You have no line in the water. (FISH to cast.)'); return; }
  if (state.stage === 'waiting') { stopFishing(p, 'You reel in too soon — nothing on the hook. Patience.'); return; }
  const rank = ch.skillRank(p, 'fishing');
  const rod = items.heldTool(p.id, 'fishing_rod');
  if (state.junk && !state.entry) {
    const def = world.items.get(state.junk);
    delete p.session.fishing;
    if (def) {
      const r = receive(p, def.id, 1, items.freshState(def));
      p.send('loot', `You haul it up, streaming water... it is ${r.name}.${r.note}`);
    }
    return;
  }
  const e = state.entry as FishEntry;
  // A heavier fish pulls harder, but not in proportion: a shark is not a hundred mullet.
  p.sp = Math.max(0, p.sp - Math.min(25, 2 + Math.round(Math.sqrt(state.lb))));
  const res = ch.skillCheck(p, 'fishing', e.difficulty + Math.sqrt(state.lb) * 1.2, toolBonus(rod) + 12);
  if (!res.success) {
    delete p.session.fishing;
    p.send('text', res.margin < -35 ? '**The line parts with a crack!** Whatever that was, it was strong.' : 'You heave — and the hook pulls free. It got away.');
    ch.gainSkill(p, 'fishing', 3, e.difficulty);
    void rank;
    return;
  }
  if (state.rounds > 0) {
    state.rounds--;
    state.stage = 'fight';
    p.send('combat', pick([
      '**It runs! The line sings out through your fingers — hold it! (REEL again!)**',
      '**The fish dives deep and the rod bends double. (REEL!)**',
      '**It breaks the surface in a shower of spray and tears off sideways. (REEL!)**',
    ]));
    if (!config.isTest) {
      const marker = state.rounds;
      p.later(6000, () => {
        if (fishingOf(p) === state && state.rounds === marker && state.stage === 'fight') stopFishing(p, 'You let the line go slack for a moment too long — and the fish is gone.');
      });
    }
    return;
  }
  delete p.session.fishing;
  ch.gainSkill(p, 'fishing', 6 + e.difficulty / 6, e.difficulty);
  if (e.legendary) {
    ch.setFlag(p, `legend_${e.item}`);
    toRoom(p.roomId, 'event', `**${p.name} has landed ${e.legendary}!** The fishermen will be telling this one for years.`);
    ch.logDeed('fish', `${p.name} landed ${e.legendary}.`);
    ch.addTitle(p, 'Master Angler');
  }
  const landed = landFish(p, e, state.lb);
  p.send('loot', `You bring it in hand over hand and swing it ashore: ${landed.name}!${e.legendary ? ` It is ${e.legendary} — a fish out of legend.` : state.lb > e.lb[0] + (e.lb[1] - e.lb[0]) * 0.8 ? ' A fine one of its kind.' : ''}${landed.note}`);
  toRoom(p.roomId, 'text', `${p.name} lands ${landed.name}.`, p);
  landed.credit();
}

// ─────────────────────────────── Hunting ───────────────────────────────

export function track(p: Player): void {
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  if (!moveMod().canSee(p)) { p.send('error', 'It is too dark to read the ground.'); return; }
  if (!needStamina(p, 2)) return;
  p.sp -= 2;
  const res = ch.skillCheck(p, 'hunting', 10, 10);
  const lines: string[] = [];
  for (const dir of Object.keys(room.exits ?? {})) {
    const ex = exitOf(room, dir);
    if (!ex || !world.rooms.has(ex.to)) continue;
    combatMod().ensureSpawns(ex.to);
    const beasts = mobsInRoom(ex.to).filter(m => !(m.def.tags ?? []).includes('human'));
    if (!beasts.length) continue;
    const seen = beasts.filter(m => res.success || m.def.level <= ch.skillRank(p, 'hunting') / 2 + 2);
    if (seen.length) lines.push(`  ${cap(dir)}: sign of ${listJoin([...new Set(seen.map(m => combatMod().mobName(m, 'a')))])}.`);
  }
  ch.gainSkill(p, 'hunting', 3, 10);
  p.send('text', lines.length ? `You crouch and read the ground.\n${lines.join('\n')}` : 'You crouch and read the ground, but find no fresh sign of game nearby.');
}

export function setSnare(p: Player): void {
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  if (!['jungle', 'forest', 'plain', 'field', 'swamp', 'mountain'].includes(room.terrain)) { p.send('error', 'There is no game trail here to set a snare on.'); return; }
  const snare = items.heldTool(p.id, 'snare');
  if (!snare) { p.send('error', 'You need a snare in hand. (Cord and a springy sapling will make one — see RECIPES.)'); return; }
  const mine = allStructures().filter(s => s.kind === 'snare' && s.owner_id === p.id);
  if (mine.some(s => s.room_id === p.roomId)) { p.send('error', 'You already have a snare set here. (CHECK SNARE)'); return; }
  if (mine.length >= 3 + Math.floor(ch.skillRank(p, 'hunting') / 25)) { p.send('error', 'You have as many snares out as you can keep track of.'); return; }
  const bait = items.carriedDeep(p.id).find(i => (i.def.tags ?? []).includes('snare_bait'));
  if (bait) items.setQty(bait, bait.qty - 1);
  const defId = snare.defId;
  items.setQty(snare, snare.qty - 1);
  addStructure('snare', p, defId, 3600, { baited: !!bait });
  p.send('text', `You find a run in the undergrowth, bend a sapling, and set the noose${bait ? ', scattering a little bait' : ''}. Now leave it be for a while. (CHECK SNARE later.)`);
  ch.gainSkill(p, 'hunting', 5, 8);
}

export function checkSnare(p: Player): void {
  const s = structuresIn(p.roomId).find(x => x.kind === 'snare' && x.owner_id === p.id);
  if (!s) { p.send('error', 'You have no snare set here.'); return; }
  const waited = (Date.now() - s.created_at) / 1000;
  const need = config.isTest ? 0 : 180;
  if (waited < need) { p.send('text', `The snare is undisturbed. Give it time — game will not come while you hover. (About ${fmtDuration(need - waited)} more.)`); return; }
  let baited = false;
  try { baited = !!(JSON.parse(s.state) as { baited?: boolean }).baited; } catch { /* no bait */ }
  removeStructure(s);
  const rank = ch.skillRank(p, 'hunting');
  const table = world.lootTables.get(`snare_${world.rooms.get(p.roomId)?.terrain}`) ?? world.lootTables.get('snare_game');
  const odds = clamp(0.35 + rank * 0.006 + (baited ? 0.2 : 0) + Math.min(0.15, waited / 6000), 0.1, 0.95);
  const lines: string[] = [];
  const credit: Credit[] = [];
  if (table && chance(odds)) {
    for (const d of items.rollTable(table, rank)) {
      const idef = world.items.get(d.item);
      if (!idef) continue;
      const r = receive(p, d.item, d.qty, items.freshState(idef));
      lines.push(`The snare has taken ${r.name}!${r.note}`);
      credit.push(gathered(p, d.item, d.qty, idef.tags, false));
    }
    credit.push(() => { ch.gainSkill(p, 'hunting', 10, 15); ch.gainXp(p, 8, true); });
  } else {
    lines.push('The snare is sprung but empty — something was too quick, or too clever.');
    credit.push(() => ch.gainSkill(p, 'hunting', 3, 15));
  }
  if (s.def_id && chance(0.85)) { const r = receive(p, s.def_id, 1); lines.push(`You recover the snare.${r.note}`); }
  else lines.push('The cord is chewed through and useless.');
  p.send('loot', lines.join(' '));
  for (const pay of credit) pay();
}

export function skin(p: Player, arg: string): void {
  const words = arg.toLowerCase().split(/\s+/).filter(Boolean);
  const pool = items.inRoom(p.roomId).filter(i => i.state.creature);
  // Of the carcasses that answer, one with something on it comes before one with nothing worth the knife.
  const named = pool.filter(i => matchesWords(words, items.matchNames(i)));
  const carcass = named.find(i => world.creatures.get(i.state.creature as string)?.skin?.length) ?? named[0];
  if (!carcass) { p.send('error', 'There is no carcass here to skin.'); return; }
  const def = world.creatures.get(carcass.state.creature as string);
  if (!def?.skin?.length) { p.send('text', 'There is nothing on that worth taking.'); return; }
  const knife = items.heldTool(p.id, 'skinning_knife') ?? items.heldTool(p.id, 'knife')
    ?? items.heldBy(p.id).find(i => i.def.weapon?.skill === 'blades');
  if (!knife) {
    p.send('text', `You fail to skin ${combatMod().mobName(def)} — bare hands tear what a blade would save. What is left spoils at once and sinks into the earth.`);
    toRoom(p.roomId, 'text', `${p.name} worries at a carcass to no purpose, and spoils it.`, p);
    items.destroyItem(carcass);
    return;
  }
  const proper = (knife.def.tool ?? []).includes('skinning_knife');
  p.send('text', `You kneel and set to work on ${combatMod().mobName(def)} with your ${items.bareName(knife)}...`);
  toRoom(p.roomId, 'text', `${p.name} begins skinning a carcass.`, p);
  work(p, 4, () => {
    if (!items.getItem(carcass.id)) { p.send('text', 'The carcass is gone.'); return; }
    const rank = ch.skillRank(p, 'hunting');
    const res = ch.skillCheck(p, 'hunting', def.level * 2.2, (proper ? 14 : 0) + toolBonus(knife));
    items.destroyItem(carcass);
    const drops = items.rollLoot(def.skin ?? [], rank, undefined, ch.luck(p));
    const got: string[] = [];
    const credit: Credit[] = [];
    let note = '';
    for (const d of drops) {
      const idef = world.items.get(d.item);
      if (!idef) continue;
      const isHide = (idef.tags ?? []).includes('hide');
      if (!res.success && isHide) continue;
      const r = receive(p, d.item, d.qty, items.freshState(idef, 40 + res.margin / 2), true);
      got.push(r.name); note = r.note || note;
      credit.push(gathered(p, d.item, d.qty, idef.tags, false));
    }
    p.send('loot', got.length ? `${res.success ? 'You make a clean job of it' : 'You make a ragged job of it and spoil the hide'}: ${listJoin(got)}.${noteFor(note, got.length)}` : 'Your knife slips and tears, and the hide comes away in rags, good for nothing.');
    for (const pay of credit) pay();
    ch.gainSkill(p, 'hunting', 6 + def.level / 2, def.level * 2.2);
  });
}

// ─────────────────────────────── Gems ───────────────────────────────

function gemState(def: ItemDef, rank: number, luck: number): items.InstState {
  // Most stones are small and ordinary; skill and luck shift the odds.
  const size = Math.pow(Math.random(), clamp(2.4 - rank / 80 - luck / 40, 1, 2.4));
  const ct = Math.round((0.4 + size * 7.6) * 10) / 10;
  const q = clamp(Math.round(15 + Math.random() * 60 + rank / 5 + luck / 2), 5, 100);
  void def;
  return { ct, q, known: false };
}

export function washGravel(p: Player): void {
  const room = world.rooms.get(p.roomId);
  if (!room || !((room.flags ?? []).includes('water') || ['river', 'lake'].includes(room.terrain))) {
    p.send('error', 'You need running water to wash gravel. Find the river.');
    return;
  }
  const basket = items.heldTool(p.id, 'gem_basket');
  if (!basket) { p.send('error', 'You need a gem-washing basket in hand to work the gravel.'); return; }
  if (items.countCarried(p.id, 'tag:gem_gravel') < 1) { p.send('error', 'You have no gem gravel to wash. It is dug from the pits.'); return; }
  const table = world.lootTables.get('gem_wash');
  if (!table) { p.send('error', 'The gravel here holds nothing.'); return; }
  if (!needStamina(p, 4)) return;
  p.send('text', 'You tip gravel into the basket, wade in, and begin the slow circling wash — clay and sand swirling away downstream...');
  toRoom(p.roomId, 'text', `${p.name} washes gravel in a wide basket, peering at what is left.`, p);
  work(p, 4, () => {
    if (items.consumeCarried(p.id, 'tag:gem_gravel', 1) < 1) return;
    p.sp = Math.max(0, p.sp - 4);
    const rank = ch.skillRank(p, 'mining');
    const luck = ch.luck(p) + (events.eventMod('gems') - 1) * 40;
    const res = ch.skillCheck(p, 'mining', 15, toolBonus(basket) + 15);
    ch.gainSkill(p, 'mining', 5, 15);
    if (!res.success) { p.send('text', 'Nothing but quartz sand and river pebbles. You tip it out.'); return; }
    const drops = items.rollTable(table, rank, e => check(e.if, { p }), luck);
    const got: string[] = [];
    let note = '';
    let gems = 0;
    const credit: Credit[] = [];
    for (const d of drops) {
      const idef = world.items.get(d.item);
      if (!idef) continue;
      const isGem = idef.type === 'gem' && !!idef.gem;
      if (isGem) gems += d.qty;
      for (let i = 0; i < (isGem ? d.qty : 1); i++) {
        const r = receive(p, d.item, isGem ? 1 : d.qty, isGem ? gemState(idef, rank, luck) : {});
        got.push(r.name); note = r.note || note;
      }
      credit.push(gathered(p, d.item, d.qty, idef.tags));
    }
    if (!got.length) { p.send('text', 'Nothing but quartz sand and river pebbles. You tip it out.'); return; }
    p.send('loot', `Something glints among the dark pebbles left in the basket! You pick out ${listJoin(got)}.${noteFor(note, got.length)}${gems ? ' (APPRAISE it to judge its worth.)' : ''}`);
    for (const pay of credit) pay();
    if (gems) { events.setRecord(p, 'gems_found', gems, '', 'sum'); ch.gainXp(p, 10 * gems, true); }
  });
}

/** Judge an item's quality. With `expert` (an appraiser's fee paid) it always succeeds. */
export function appraise(p: Player, inst: items.Inst, expert: boolean): void {
  if (!inst.def.quality && inst.state.q === undefined) {
    p.send('text', `${cap(items.nameOf(inst))}: worth about ${money(items.valueOf(inst))}.`);
    return;
  }
  if (inst.state.known === false) {
    const res = expert ? { success: true } : ch.skillCheck(p, 'appraisal', 25, ch.attr(p, 'perception') - 10);
    if (!expert) ch.gainSkill(p, 'appraisal', 5, 25);
    if (!res.success) { p.send('text', 'You turn it over and over, but cannot make up your mind about it. An expert could tell you.'); return; }
    inst.state.known = true;
    items.saveState(inst);
  }
  const q = inst.state.q ?? 50;
  const word = q >= 97 ? 'flawless — a stone to make a jeweller weep' : q >= 85 ? 'superb' : q >= 62 ? 'fine' : q >= 22 ? 'of ordinary quality' : 'poor, cloudy or flawed';
  p.send('text', `${cap(items.nameOf(inst))} is ${word}. It should fetch about ${money(items.valueOf(inst))} from a fair buyer.`);
}

const CUT_STYLES: Record<string, { extra: number; keep: number; bonus: number; rank: number; label: string }> = {
  cabochon: { extra: 0, keep: 0.6, bonus: 0, rank: 0, label: 'a smooth domed cabochon' },
  facet: { extra: 15, keep: 0.45, bonus: 12, rank: 15, label: 'a faceted table cut' },
  brilliant: { extra: 30, keep: 0.35, bonus: 25, rank: 40, label: 'a many-faceted brilliant cut' },
};

export function cutGem(p: Player, arg: string): void {
  if (!stationsHere(p.roomId).has('lapidary_wheel')) { p.send('error', 'You need a lapidary wheel — the bow-driven cutting wheel of the gem cutters.'); return; }
  const parts = arg.toLowerCase().split(/\s+/).filter(Boolean);
  let styleKey = 'cabochon';
  const last = parts[parts.length - 1];
  for (const k of Object.keys(CUT_STYLES)) if (last && k.startsWith(last) && last.length >= 3) { styleKey = k; parts.pop(); break; }
  const style = CUT_STYLES[styleKey];
  const rough = items.heldBy(p.id).find(i => i.def.gem?.cutInto && matchesWords(parts, items.matchNames(i)));
  if (!rough) { p.send('error', 'You need to be holding a rough gemstone. (CUT <gem> [cabochon|facet|brilliant])'); return; }
  const rank = ch.skillRank(p, 'lapidary');
  if (rank < style.rank) { p.send('error', `A ${styleKey} cut is beyond you yet (Lapidary ${style.rank} needed). Try a cabochon.`); return; }
  const out = world.items.get(rough.def.gem!.cutInto!);
  if (!out) return;
  const focus = Math.min(p.fp, 8);
  p.send('text', `You dop the stone on its stick, work the bow, and lean it to the spinning wheel — aiming for ${style.label}...`);
  toRoom(p.roomId, 'text', `${p.name} bends over the cutting wheel, working the bow steadily.`, p);
  work(p, 6, () => {
    if (!items.getItem(rough.id) || rough.ownerId !== p.id) return;
    p.fp -= focus;
    const difficulty = Math.round(rough.def.gem!.hardness * 3 - 6 + style.extra);
    const res = ch.skillCheck(p, 'lapidary', difficulty, focus + 10);
    const ct = Math.max(0.1, Math.round((rough.state.ct ?? 1) * style.keep * 10) / 10);
    const roughQ = rough.state.q ?? 50;
    items.setQty(rough, rough.qty - 1);
    if (!res.success && res.margin < -30) {
      p.send('text', '**There is a sharp tick — and the stone splits along a hidden flaw.** Nothing is left but chips.');
      if (world.items.has('gem_chips')) receive(p, 'gem_chips', 1);
      ch.gainSkill(p, 'lapidary', 4, difficulty);
      return;
    }
    let q = clamp(Math.round(roughQ * 0.6 + 25 + res.margin * 0.5 + style.bonus), 1, 100);
    if (!res.success) q = Math.max(1, Math.round(q / 2));
    const r = receive(p, out.id, 1, { ct, q, known: true });
    p.send('loot', `${res.success ? 'The wheel sings and the stone comes alive under your hands' : 'Your hand slips and the angles come out wrong'}. You have made ${r.name}.${r.note}`);
    ch.gainSkill(p, 'lapidary', 10 + difficulty / 6, difficulty);
    ch.gainXp(p, 12 + Math.round(difficulty / 3), true);
    quests.questEvent(p, 'craft', out.id, 1, { tags: out.tags });
    events.scoreEvent(p, 'craft', out.id, 1, out.tags);
    if (r && res.success) {
      const made = items.carriedDeep(p.id).find(i => i.defId === out.id && i.state.ct === ct && i.state.q === q);
      if (made) events.setRecord(p, 'finest_gem', items.valueOf(made), items.bareName(made), 'max');
    }
  });
}

export function polishGem(p: Player, arg: string): void {
  if (!stationsHere(p.roomId).has('lapidary_wheel')) { p.send('error', 'You need a lapidary wheel to polish a stone.'); return; }
  const words = arg.toLowerCase().split(/\s+/).filter(Boolean);
  const gem = items.heldBy(p.id).find(i => i.def.type === 'gem' && !i.def.gem?.cutInto && i.state.ct && matchesWords(words, items.matchNames(i)));
  if (!gem) { p.send('error', 'You need to be holding a cut gemstone.'); return; }
  const level = gem.state.polish ?? 0;
  if (level >= 3) { p.send('text', 'It already has a mirror polish. There is nothing more to be done to it.'); return; }
  if (items.countCarried(p.id, 'tag:polish') < 1) { p.send('error', 'You need polishing powder.'); return; }
  p.send('text', 'You charge the lap with polishing powder and bring the stone to it, facet by facet...');
  work(p, 5, () => {
    if (!items.getItem(gem.id)) return;
    items.consumeCarried(p.id, 'tag:polish', 1);
    const difficulty = 20 + level * 18;
    const res = ch.skillCheck(p, 'lapidary', difficulty);
    ch.gainSkill(p, 'lapidary', 6 + level * 3, difficulty);
    if (!res.success) { p.send('text', 'The polish comes up dull and streaky. You have wasted the powder.'); return; }
    gem.state.polish = level + 1;
    items.saveState(gem);
    p.send('text', `The stone takes ${['a soft lustre', 'a bright polish', 'a mirror polish that seems to hold its own light'][level]}. It is worth about ${money(items.valueOf(gem))} now.`);
    events.setRecord(p, 'finest_gem', items.valueOf(gem), items.bareName(gem), 'max');
  });
}

export function heatGem(p: Player, arg: string): void {
  if (!stationsHere(p.roomId).has('fire') && !stationsHere(p.roomId).has('forge')) { p.send('error', 'You need a charcoal fire for that.'); return; }
  const words = arg.toLowerCase().split(/\s+/).filter(Boolean);
  const gem = items.heldBy(p.id).find(i => i.def.gem?.heatInto && matchesWords(words, items.matchNames(i)));
  if (!gem) { p.send('error', 'You need to be holding a stone that heat can improve — milky geuda sapphire is the classic.'); return; }
  if (!items.carriedTool(p.id, 'blowpipe')) { p.send('error', 'You need a blowpipe to bring the charcoal to the right heat.'); return; }
  const out = world.items.get(gem.def.gem!.heatInto!);
  if (!out) return;
  p.send('text', 'You bed the stone in charcoal, and blow — long, even breaths, watching the colour of the coals...');
  work(p, 8, () => {
    if (!items.getItem(gem.id)) return;
    const res = ch.skillCheck(p, 'lapidary', 45, ch.skillRank(p, 'alchemy') / 4);
    const state = { ct: gem.state.ct ?? 1, q: clamp((gem.state.q ?? 40) + 15 + Math.round(res.margin / 4), 1, 100), known: true };
    items.setQty(gem, gem.qty - 1);
    ch.gainSkill(p, 'lapidary', 14, 45);
    if (!res.success) {
      p.send('text', '**A sharp crack from the coals.** You rake the stone out — split clean through. The heat was wrong.');
      if (world.items.has('gem_chips')) receive(p, 'gem_chips', 1);
      return;
    }
    const r = receive(p, out.id, 1, state);
    p.send('loot', `You rake the stone from the ashes and let it cool. The milkiness is gone — it has turned a deep, clear blue. You have ${r.name}!${r.note}`);
    ch.gainXp(p, 40, true);
  });
}

// ─────────────────────────────── Crafting ───────────────────────────────

export function knownRecipes(p: Player): RecipeDef[] {
  return [...world.recipes.values()].filter(r => ch.knowsRecipe(p, r.id));
}

const TOOL_LABEL: Record<string, string> = {
  jewelers_tools: 'jeweller’s tools', gun_kit: 'gunsmith’s tools', skinning_knife: 'skinning knife', peeling_knife: 'peeling knife',
  tapping_knife: 'tapper’s knife', climbing_loop: 'climbing loop', fishing_rod: 'line or rod', cast_net: 'cast net', water_pot: 'water pot',
  gem_basket: 'washing basket', diving_stone: 'diving stone', oyster_knife: 'oyster knife', mortar: 'pestle and mortar', pot: 'cooking pot',
};
function toolLabel(tool: string): string {
  return TOOL_LABEL[tool] ?? tool.replace(/_/g, ' ');
}
function stationLabel(station: string): string {
  const s = station.replace(/_/g, ' ');
  return `${/^[aeiou]/.test(s) ? 'an' : 'a'} ${s}`;
}

function recipeLine(p: Player, r: RecipeDef): string {
  const rank = ch.skillRank(p, r.skill);
  const ing = r.inputs.map(([ref, n]) => `${n} ${items.refLabel(ref, n)}`).join(', ');
  const needs = [r.station ? `at ${stationLabel(r.station)}` : '', r.tools?.length ? `with ${r.tools.map(toolLabel).join(' and ')}` : ''].filter(Boolean).join(', ');
  return `  ${rank >= r.rank ? '' : '*'}${r.name}${rank >= r.rank ? '' : '*'} (${r.rank}) — ${ing}${needs ? ` — ${needs}` : ''}`;
}

/** What takes both arms cannot be held beside a tool: laid at the maker's feet, it is as good as in hand. */
function bulkyAtFeet(p: Player, ref: string): items.Inst[] {
  return items.looseInRoom(p.roomId).filter(i => i.def.hands === 2 && items.matchesRef(i, ref));
}
function toHand(p: Player, ref: string): number {
  return items.countCarried(p.id, ref) + bulkyAtFeet(p, ref).reduce((sum, i) => sum + i.qty, 0);
}
function useUp(p: Player, ref: string, n: number): void {
  let left = n - items.consumeCarried(p.id, ref, n);
  for (const i of bulkyAtFeet(p, ref)) {
    if (left <= 0) break;
    const take = Math.min(left, i.qty);
    left -= take;
    items.setQty(i, i.qty - take);
  }
}
/** Could this be something that takes both arms? Then the maker is told it may lie on the ground. */
function mayBeBulky(ref: string): boolean {
  return [...world.items.values()].some(i => i.hands === 2 && !i.fixed && (ref.startsWith('tag:') ? (i.tags ?? []).includes(ref.slice(4)) || i.type === ref.slice(4) : i.id === ref));
}

/** The recipe a player means by a few words: by its own name, or what it makes. Of several, the one within reach. */
function findRecipe(p: Player, typed: string, skill?: string): RecipeDef | undefined {
  const all = knownRecipes(p);
  // A typed "pilgrim's crystal" finds the "pilgrim’s crystal": apostrophes of every kind are let go.
  const q = fold(typed);
  const words = q.split(/\s+/).filter(w => w && !['a', 'an', 'the', 'some', 'of'].includes(w));
  const names = (r: RecipeDef): string[] => {
    const out = world.items.get(r.output);
    return [r.name, out?.name ?? '', r.output.replace(/_/g, ' '), ...(out?.keywords ?? [])].map(fold);
  };
  const exact = all.filter(r => names(r).includes(q));
  // Whole words next: a typed "fish" is the grilled fish before it is the fishing line.
  const whole = exact.length ? [] : all.filter(r => words.length > 0 && names(r).some(n => { const have = n.split(/\s+/); return words.every(w => have.includes(w)); }));
  const starts = exact.length || whole.length ? [] : all.filter(r => names(r).some(n => n.startsWith(q)));
  const loose = exact.length || whole.length || starts.length ? [] : all.filter(r => { const hay = names(r).join(' '); return words.length > 0 && words.every(w => hay.includes(w)); });
  const found = exact.length ? exact : whole.length ? whole : starts.length ? starts : loose;
  // COOK and BREW mean the kitchen, SEW and WEAVE the needle: of what answers, the trade named is the one meant.
  const trade = found.filter(r => r.skill === skill);
  const pool = trade.length ? trade : found;
  const within = (r: RecipeDef): number => (ch.skillRank(p, r.skill) >= r.rank ? 1 : 0);
  // Of two ways to the same name, the one whose place and makings are to hand is the one meant.
  const here = stationsHere(p.roomId);
  const ready = (r: RecipeDef): number => ((!r.station || here.has(r.station)) && r.inputs.every(([ref, n]) => toHand(p, ref) >= n) ? 1 : 0);
  return pool.sort((a, b) => within(b) - within(a) || ready(b) - ready(a) || a.rank - b.rank)[0];
}

export function recipesText(p: Player, arg: string): string {
  const q = fold(arg.trim());
  const all = knownRecipes(p);
  if (!q) {
    const bySkill = new Map<string, number>();
    for (const r of all) bySkill.set(r.skill, (bySkill.get(r.skill) ?? 0) + 1);
    const lines = [...bySkill.entries()].sort().map(([s, n]) => `  ${world.skills.get(s)?.name ?? s} — ${n} recipe${n === 1 ? '' : 's'} (your rank: ${ch.skillRank(p, s)})`);
    return `**Things you know how to make**\n${lines.join('\n')}\n(RECIPES <skill or word> to list them; MAKE <name> to make one. Some recipes must be learned from a teacher.)`;
  }
  const hits = all.filter(r => r.skill.startsWith(q) || (world.skills.get(r.skill)?.name ?? '').toLowerCase().startsWith(q)
    || fold(r.category).includes(q) || fold(r.name).includes(q) || fold(world.items.get(r.output)?.name ?? '').includes(q));
  if (!hits.length) return 'You know no recipes of that kind.';
  hits.sort((a, b) => a.skill.localeCompare(b.skill) || a.rank - b.rank);
  const out: string[] = [];
  let cur = '';
  for (const r of hits.slice(0, 60)) {
    if (r.skill !== cur) { cur = r.skill; out.push(`**${world.skills.get(cur)?.name ?? cur}** (your rank: ${ch.skillRank(p, cur)})`); }
    out.push(recipeLine(p, r));
  }
  if (hits.length > 60) out.push(`  ...and ${hits.length - 60} more. Narrow the search.`);
  out.push('(Number in brackets is the rank needed. *Starred* recipes are still beyond your skill.)');
  return out.join('\n');
}

/** The trade a verb names, where it names one: COOK FISH is not the making of a fishing line. */
const VERB_TRADE: Record<string, string> = { cook: 'cooking', bake: 'cooking', sew: 'tailoring', weave: 'tailoring', forge: 'smithing', smelt: 'smithing', carve: 'carpentry', tan: 'leatherworking' };

export function craft(p: Player, arg: string, verb = 'make'): void {
  const q = arg.trim().toLowerCase();
  if (!q) { p.send('text', recipesText(p, '')); return; }
  const recipe = findRecipe(p, q, VERB_TRADE[verb]);
  if (!recipe) {
    const secret = [...world.recipes.values()].find(r => r.learned && fold(r.name).includes(fold(q)));
    p.send('error', secret ? `You do not know how to make ${secret.name}. Someone will have to teach you.` : 'You do not know how to make that. (RECIPES lists what you know.)');
    return;
  }
  if (p.target) { p.send('error', 'Not while you are fighting!'); return; }
  const skillName = world.skills.get(recipe.skill)?.name ?? recipe.skill;
  const rank = ch.skillRank(p, recipe.skill);
  if (rank < recipe.rank) { p.send('error', `That is beyond you yet: ${recipe.name} needs ${skillName} ${recipe.rank} (you have ${rank}).`); return; }
  if (recipe.station && !stationsHere(p.roomId).has(recipe.station)) {
    p.send('error', `You need ${stationLabel(recipe.station)} for that. There is none here.`);
    return;
  }
  const tools: items.Inst[] = [];
  for (const t of recipe.tools ?? []) {
    const held = items.heldTool(p.id, t);
    if (!held) {
      const have = items.carriedTool(p.id, t);
      // Arms full of the jackfruit that is to go into the pot: say that it may be set down.
      const armful = items.heldBy(p.id).find(i => i.def.hands === 2 && recipe.inputs.some(([ref]) => items.matchesRef(i, ref)));
      const hint = armful ? ` The ${items.bareName(armful)} can lie at your feet while you work: DROP it here.` : '';
      p.send('error', (have ? `You need your ${items.bareName(have)} in hand for that.` : `You need ${toolName(t)} in hand for that.`) + hint);
      return;
    }
    tools.push(held);
  }
  for (const [ref, n] of recipe.inputs) {
    const have = toHand(p, ref);
    if (have < n) {
      const hint = mayBeBulky(ref) && !ref.startsWith('tag:') ? ' What takes both arms can lie at your feet while you work: DROP it here.' : '';
      p.send('error', `You need ${n} ${items.refLabel(ref, n)} (you have ${have}).${hint}`);
      return;
    }
  }
  const out = world.items.get(recipe.output) as ItemDef;
  if (!needStamina(p, 3)) return;
  p.send('text', `You set to work making ${withArticle(out.name, out.article)}...`);
  toRoom(p.roomId, 'text', `${p.name} is hard at work making something.`, p);
  const roomId = p.roomId;
  work(p, recipe.time ?? 3, () => {
    if (p.roomId !== roomId) return;
    for (const [ref, n] of recipe.inputs) if (toHand(p, ref) < n) { p.send('error', 'You no longer have everything you need.'); return; }
    p.sp = Math.max(0, p.sp - 3);
    const focus = Math.min(p.fp, 3);
    p.fp -= focus;
    const difficulty = recipe.difficulty ?? recipe.rank + 10;
    // Work at your own level succeeds about three times in four; well within it, nearly always.
    const bonus = tools.reduce((s, t) => s + toolBonus(t), 0) + focus + 17;
    const res = ch.skillCheck(p, recipe.skill, difficulty, bonus);
    // Remember which gem goes into a piece of jewelry (the one in hand, for choice).
    let gem: items.Inst | undefined;
    const gemInput = recipe.inputs.find(([ref]) => ref === 'tag:cut_gem');
    if (gemInput && out.type === 'jewelry') {
      gem = items.heldBy(p.id).find(i => items.matchesRef(i, 'tag:cut_gem')) ?? items.carriedDeep(p.id).find(i => items.matchesRef(i, 'tag:cut_gem'));
    }
    if (!res.success) {
      for (const [ref, n] of recipe.inputs) {
        if (ref === 'tag:cut_gem') continue; // a botched setting does not destroy the stone
        useUp(p, ref, Math.ceil(n / 2));
      }
      p.send('text', `It goes wrong under your hands, and you have to scrap the attempt. Some of the materials are wasted.`);
      ch.gainSkill(p, recipe.skill, 3, difficulty);
      return;
    }
    const state: items.InstState = {};
    if (gem) {
      state.gem = gem.defId; state.gemQ = gem.state.q ?? 50;
      state.gemV = Math.round(items.valueOf(gem) / Math.max(1, gem.qty));
      items.setQty(gem, gem.qty - 1);
    }
    for (const [ref, n] of recipe.inputs) {
      if (ref === 'tag:cut_gem' && gem) { if (n > 1) items.consumeCarried(p.id, ref, n - 1); continue; }
      useUp(p, ref, n);
    }
    if (out.quality) {
      state.q = clamp(Math.round(40 + res.margin * 0.6 + (rank - recipe.rank) * 0.5 + tools.reduce((s, t) => s + (t.def.tier ?? 1) * 2, 0)), 5, 100);
      if (state.q >= 85) state.maker = p.name;
    }
    const qty = recipe.qty ?? 1;
    const r = receive(p, out.id, qty, state);
    const first = !ch.flagNum(p, `made_${recipe.id}`);
    if (first) ch.setFlag(p, `made_${recipe.id}`);
    p.send('loot', `You have made ${r.name}.${state.q !== undefined && state.q >= 85 ? ' It is some of your best work.' : ''}${r.note}`);
    ch.gainSkill(p, recipe.skill, 6 + recipe.rank / 4, difficulty);
    ch.gainXp(p, recipe.xp * (first ? 2 : 1), true);
    quests.questEvent(p, 'craft', out.id, qty, { tags: out.tags });
    quests.questEvent(p, 'have', out.id, 0, { tags: out.tags });
    events.scoreEvent(p, 'craft', out.id, qty, out.tags);
    events.setRecord(p, 'crafts', qty, '', 'sum');
  });
}

// ─────────────────────────────── Farming ───────────────────────────────

interface PlotRow { room_id: string; slot: number; owner_id: string; owner_name: string; crop_id: string; planted_at: number; watered_at: number; care: number }

function plotsIn(roomId: Id): PlotRow[] {
  return db.prepare('SELECT * FROM plots WHERE room_id = ? ORDER BY slot').all(roomId) as PlotRow[];
}
function growth(row: PlotRow, crop: CropDef): number {
  return (Date.now() - row.planted_at) / (crop.minutes * 60000);
}
function stageOf(g: number): number {
  return g >= 1 ? 3 : g >= 0.66 ? 2 : g >= 0.33 ? 1 : 0;
}

export function plotLines(p: Player, room: RoomDef): string[] {
  if (!room.plots) return [];
  const rows = plotsIn(room.id);
  const out: string[] = [];
  for (const row of rows) {
    const crop = world.crops.get(row.crop_id);
    if (!crop) continue;
    const g = growth(row, crop);
    if (g > 4) { db.prepare('DELETE FROM plots WHERE room_id = ? AND slot = ?').run(row.room_id, row.slot); continue; }
    const whose = row.owner_id === p.id ? 'Your' : `${row.owner_name}'s`;
    out.push(`${whose} ${crop.name}: ${crop.stages[stageOf(g)].replace(/[.!]$/, '')}.${g >= 1 && row.owner_id === p.id ? ' (HARVEST)' : ''}`);
  }
  const free = room.plots - out.length;
  out.push(free > 0 ? `${free} plot${free === 1 ? ' lies' : 's lie'} fallow, ready for planting. (PLANT <seed>)` : 'Every plot here is under crop.');
  return out;
}

export function plant(p: Player, arg: string): void {
  const room = world.rooms.get(p.roomId);
  if (!room?.plots || !(room.flags ?? []).includes('farmland')) { p.send('error', 'This is not ground you can plant. Look for tilled farmland.'); return; }
  const words = arg.toLowerCase().split(/\s+/).filter(Boolean);
  const seed = items.heldBy(p.id).find(i => i.def.seed && matchesWords(words, items.matchNames(i)));
  if (!seed) { p.send('error', 'You need to be holding the seed or cutting you want to plant.'); return; }
  const crop = world.crops.get(seed.def.seed as string);
  if (!crop) return;
  if (!items.carriedTool(p.id, 'hoe')) { p.send('error', 'You need a mammoty (a hoe) to break the ground.'); return; }
  const rank = ch.skillRank(p, 'farming');
  if (crop.rank && rank < crop.rank) { p.send('error', `${cap(crop.name)} needs a more practised hand (Farming ${crop.rank}).`); return; }
  const rows = plotsIn(room.id);
  if (rows.filter(r => r.owner_id === p.id).length >= 2 + Math.floor(rank / 20)) { p.send('error', 'You have as many plots here as you can tend.'); return; }
  let slot = -1;
  for (let i = 0; i < room.plots; i++) if (!rows.some(r => r.slot === i)) { slot = i; break; }
  if (slot < 0) { p.send('error', 'Every plot here is taken. Come back after someone has harvested.'); return; }
  if (!needStamina(p, 8)) return;
  const season = gameTime().season;
  const offSeason = crop.seasons && !crop.seasons.includes(season);
  p.send('text', 'You break the ground with the mammoty, crumble the clods, and plant...');
  work(p, 4, () => {
    if (!items.getItem(seed.id)) return;
    p.sp = Math.max(0, p.sp - 8);
    items.setQty(seed, seed.qty - 1);
    const now = Date.now();
    // Planting out of season costs time.
    db.prepare('INSERT OR REPLACE INTO plots (room_id, slot, owner_id, owner_name, crop_id, planted_at, watered_at, care) VALUES (?, ?, ?, ?, ?, ?, ?, 0)')
      .run(room.id, slot, p.id, p.name, crop.id, offSeason ? now + crop.minutes * 20000 : now, 0);
    p.send('text', `You have planted ${crop.name}. It should be ready in about ${fmtDuration(crop.minutes * 60 * (offSeason ? 1.33 : 1))}.${offSeason ? ' (It is not the best season for it — it will be slow.)' : ''} WATER and TEND it meanwhile for a better crop.`);
    toRoom(p.roomId, 'text', `${p.name} plants a plot of ${crop.name}.`, p);
    ch.gainSkill(p, 'farming', 8, (crop.rank ?? 0) + 5);
  });
}

function careFor(p: Player, kind: 'water' | 'tend'): void {
  const room = world.rooms.get(p.roomId);
  const rows = room ? plotsIn(room.id).filter(r => r.owner_id === p.id) : [];
  if (!rows.length) { p.send('error', 'You have nothing growing here.'); return; }
  if (kind === 'water' && !items.carriedTool(p.id, 'water_pot')) { p.send('error', 'You need a water pot to carry water to the plots.'); return; }
  const now = Date.now();
  const gap = config.isTest ? 0 : 240000;
  const due = rows.filter(r => now - r.watered_at >= gap && r.care < 6);
  if (!due.length) { p.send('text', kind === 'water' ? 'The soil is still dark and damp. Leave it a while.' : 'Your plots are in good order. Nothing needs doing just yet.'); return; }
  if (!needStamina(p, 4)) return;
  p.sp -= 4;
  for (const r of due) db.prepare('UPDATE plots SET care = care + 1, watered_at = ? WHERE room_id = ? AND slot = ?').run(now, r.room_id, r.slot);
  p.send('text', kind === 'water' ? 'You carry water along the rows, giving each plant a careful drink.' : 'You work along the rows, pulling weeds and firming the soil.');
  ch.gainSkill(p, 'farming', 4 * due.length, 10);
}
export function water(p: Player): void { careFor(p, 'water'); }
export function tend(p: Player): void { careFor(p, 'tend'); }

export function harvestCrops(p: Player): boolean {
  const room = world.rooms.get(p.roomId);
  if (!room?.plots) return false;
  const rows = plotsIn(room.id).filter(r => r.owner_id === p.id);
  if (!rows.length) return false;
  const ripe = rows.filter(r => { const c = world.crops.get(r.crop_id); return c && growth(r, c) >= 1; });
  if (!ripe.length) { p.send('text', 'Nothing of yours here is ripe yet.'); return true; }
  const rank = ch.skillRank(p, 'farming');
  const got: string[] = [];
  const credit: Credit[] = [];
  let note = '';
  for (const r of ripe) {
    const crop = world.crops.get(r.crop_id) as CropDef;
    const rain = (() => { const reg = world.regions.get(room.region); return reg && ['rain', 'storm'].includes(weatherNow(reg.climate)) ? 1 : 0; })();
    const qty = Math.max(1, Math.round(rand(crop.yield[0], crop.yield[1]) * (0.6 + (r.care + rain) * 0.12) * (1 + rank / 150)));
    const res = receive(p, crop.produce, qty, {}, true);
    got.push(res.name); note = res.note || note;
    if (chance(0.5)) { const s = receive(p, crop.seed, 1); got.push(s.name); }
    db.prepare('DELETE FROM plots WHERE room_id = ? AND slot = ?').run(r.room_id, r.slot);
    credit.push(gathered(p, crop.produce, qty, world.items.get(crop.produce)?.tags));
    credit.push(() => { ch.gainSkill(p, 'farming', 12, (crop.rank ?? 0) + 10); ch.gainXp(p, crop.xp, true); });
  }
  p.send('loot', `You bring in your crop: ${listJoin(got)}.${noteFor(note, got.length)}`);
  toRoom(p.roomId, 'text', `${p.name} gathers in a harvest.`, p);
  for (const pay of credit) pay();
  return true;
}

// ─────────────────────────────── Community building projects ───────────────────────────────

interface ProjectState { have: Record<string, number>; labor: number; done?: boolean }
type Projects = Record<string, ProjectState>;

function projectState(id: Id): ProjectState {
  const all = getWorldState<Projects>('projects', {});
  return all[id] ?? { have: {}, labor: 0 };
}
function saveProject(id: Id, state: ProjectState): void {
  const all = getWorldState<Projects>('projects', {});
  all[id] = state;
  setWorldState('projects', all);
}

function openProjects(p: Player, roomId: Id): ProjectDef[] {
  return (world.projectsByRoom.get(roomId) ?? []).filter(pr => check(pr.if, { p }));
}

export function projectLines(p: Player, room: RoomDef): string[] {
  const out: string[] = [];
  for (const pr of world.projectsByRoom.get(room.id) ?? []) {
    if (worldFlag(pr.flag)) { out.push(pr.done); continue; }
    if (!check(pr.if, { p })) continue;
    const st = projectState(pr.id);
    const needs = pr.needs.map(n => `${Math.min(st.have[n.item] ?? 0, n.qty)}/${n.qty} ${items.refLabel(n.item, n.qty)}`);
    out.push(`${pr.site} *[${pr.name}: ${needs.join(', ')}; labor ${Math.min(st.labor, pr.labor)}/${pr.labor}. CONTRIBUTE <item> or BUILD.]*`);
  }
  return out;
}

function addContribution(pr: ProjectDef, p: Player, points: number): void {
  db.prepare(`INSERT INTO project_contrib (project_id, character_id, character_name, points) VALUES (?, ?, ?, ?)
              ON CONFLICT(project_id, character_id) DO UPDATE SET points = points + excluded.points, character_name = excluded.character_name`)
    .run(pr.id, p.id, p.name, points);
}

function finishIfDone(pr: ProjectDef, st: ProjectState): void {
  if (st.done || st.labor < pr.labor || pr.needs.some(n => (st.have[n.item] ?? 0) < n.qty)) return;
  st.done = true;
  saveProject(pr.id, st);
  setWorldFlag(pr.flag);
  toRoom(pr.room, 'event', `**${pr.name} is finished!** ${pr.complete}`);
  ch.logDeed('project', `${pr.name} was completed.`);
  events.addRumor(`${pr.name} is finished at last — the whole district is talking of it.`, 'project', 72);
  const rows = db.prepare('SELECT character_id, character_name, points FROM project_contrib WHERE project_id = ? ORDER BY points DESC').all(pr.id) as
    { character_id: string; character_name: string; points: number }[];
  const total = rows.reduce((s, r) => s + r.points, 0) || 1;
  rows.forEach((r, i) => {
    const share = r.points / total;
    if (share < 0.03 && i > 0) return;
    const scale = clamp(0.4 + share * 2, 0.4, 1.5);
    const prize = { xp: Math.round(pr.rewards.xp * scale), coins: pr.rewards.coins ? Math.round(pr.rewards.coins * scale) : 0, title: i === 0 ? pr.rewards.title : undefined };
    const online = players.get(r.character_id);
    if (online) {
      online.send('event', `**${pr.name}:** your work is part of it.`);
      if (prize.coins) { ch.addCoins(online, prize.coins); online.send('loot', `You are paid ${money(prize.coins)} for your part.`); }
      ch.gainXp(online, prize.xp);
      for (const [f, n] of pr.rewards.rep ?? []) ch.changeRep(online, f, n);
      if (prize.title) ch.addTitle(online, prize.title);
      ch.savePlayer(online);
    } else {
      db.prepare('INSERT INTO pending_rewards (character_id, coins, xp, items, title, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(r.character_id, prize.coins, prize.xp, '[]', prize.title ?? null, `**${pr.name}** was finished while you were away, and your work is part of it.`, Date.now());
    }
  });
}

export function contribute(p: Player, arg: string): void {
  const projects = openProjects(p, p.roomId).filter(pr => !worldFlag(pr.flag));
  if (!projects.length) { p.send('error', 'There is no building work here to contribute to.'); return; }
  const words = arg.toLowerCase().split(/\s+/).filter(Boolean);
  const held = items.heldBy(p.id).filter(i => matchesWords(words, items.matchNames(i)));
  if (!held.length) { p.send('error', 'Hold what you want to contribute in your hands.'); return; }
  for (const pr of projects) {
    const st = projectState(pr.id);
    for (const inst of held) {
      const need = pr.needs.find(n => items.matchesRef(inst, n.item) && (st.have[n.item] ?? 0) < n.qty);
      if (!need) continue;
      const n = Math.min(inst.qty, need.qty - (st.have[need.item] ?? 0));
      const name = items.nameOf(inst, { qty: n });
      items.setQty(inst, inst.qty - n);
      st.have[need.item] = (st.have[need.item] ?? 0) + n;
      saveProject(pr.id, st);
      addContribution(pr, p, n);
      p.send('text', `You add ${name} to the stockpile for ${pr.name}. (${st.have[need.item]}/${need.qty} ${items.refLabel(need.item)})`);
      toRoom(p.roomId, 'text', `${p.name} adds materials to the stockpile.`, p);
      ch.gainXp(p, 4 * n, true);
      ch.gainSkill(p, 'construction', 2, 5);
      finishIfDone(pr, st);
      return;
    }
  }
  p.send('text', 'That is not needed here (or enough has already been brought).');
}

export function buildProject(p: Player): boolean {
  const projects = openProjects(p, p.roomId).filter(pr => !worldFlag(pr.flag));
  if (!projects.length) return false;
  const pr = projects.find(x => projectState(x.id).labor < x.labor) ?? projects[0];
  const st = projectState(pr.id);
  if (st.labor >= pr.labor) { p.send('text', 'The labor is done; the work waits only on materials. (CONTRIBUTE what is still wanted.)'); return true; }
  // Work can only run a little ahead of the materials on site.
  const matFrac = pr.needs.reduce((s, n) => s + Math.min(1, (st.have[n.item] ?? 0) / n.qty), 0) / Math.max(1, pr.needs.length);
  if (st.labor / pr.labor > matFrac + 0.15) { p.send('text', 'The builders have run out of materials to work with. More must be brought before the work can go on.'); return true; }
  const tool = ['hammer', 'saw', 'hoe', 'axe', 'trowel'].map(t => items.heldTool(p.id, t)).find(Boolean);
  if (!tool) { p.send('error', 'You need a tool in hand to do useful work — a hammer, saw, axe or mammoty.'); return true; }
  if (!needStamina(p, 8)) return true;
  p.send('text', `You join the work on ${pr.name}, sweating alongside the others...`);
  toRoom(p.roomId, 'text', `${p.name} lends a hand with the building work.`, p);
  work(p, 4, () => {
    p.sp = Math.max(0, p.sp - 8);
    const res = ch.skillCheck(p, 'construction', 12, toolBonus(tool) + 15);
    const done = res.success ? (res.margin > 45 ? 2 : 1) : 0;
    ch.gainSkill(p, 'construction', 6, 12);
    if (!done) { p.send('text', 'You get in the way more than you help, this time.'); return; }
    const cur = projectState(pr.id);
    cur.labor = Math.min(pr.labor, cur.labor + done);
    saveProject(pr.id, cur);
    addContribution(pr, p, done);
    p.send('text', `Good, honest work. (${pr.name}: labor ${cur.labor}/${pr.labor})`);
    ch.gainXp(p, 6 * done, true);
    finishIfDone(pr, cur);
  });
  return true;
}

// ─────────────────────────────── Firearms upkeep ───────────────────────────────

export function loadGun(p: Player): void {
  const gun = items.heldBy(p.id).find(i => i.def.weapon?.ranged?.firearm);
  if (!gun) { p.send('error', 'You are not holding a firearm.'); return; }
  if (gun.state.loaded) { p.send('text', `Your ${items.bareName(gun)} is already loaded and primed.`); return; }
  const spec = gun.def.weapon!.ranged!;
  const ammo = items.carriedDeep(p.id).find(i => (i.def.tags ?? []).includes(spec.ammo));
  if (!ammo) { p.send('error', 'You have no cartridges for it.'); return; }
  const secs = clamp((spec.loadTime ?? 6) * (1 - ch.skillRank(p, 'firearms') / 200), 2, 12);
  p.send('text', 'You bite the cartridge, prime the pan, pour the charge, and ram ball and wadding home...');
  toRoom(p.roomId, 'text', `${p.name} loads a ${items.bareName(gun)}.`, p);
  work(p, secs, () => {
    if (!items.getItem(gun.id) || !items.getItem(ammo.id)) return;
    items.setQty(ammo, ammo.qty - 1);
    gun.state.loaded = true;
    items.saveState(gun);
    p.send('text', `Your ${items.bareName(gun)} is loaded.${(gun.state.foul ?? 0) >= 4 ? ' The barrel is badly fouled — it wants cleaning (CLEAN).' : ''}`);
    ch.gainSkill(p, 'firearms', 2, 10);
  });
}

export function cleanGun(p: Player): void {
  const gun = items.heldBy(p.id).find(i => i.def.weapon?.ranged?.firearm);
  if (!gun) { p.send('error', 'You are not holding a firearm.'); return; }
  if (!items.carriedTool(p.id, 'gun_kit')) { p.send('error', 'You need a cleaning kit — worm, rag and oil.'); return; }
  if (!(gun.state.foul ?? 0)) { p.send('text', 'It is clean and bright already.'); return; }
  p.send('text', 'You draw the charge, run the worm and an oiled rag down the barrel, and scour the pan and frizzen...');
  work(p, 5, () => {
    if (!items.getItem(gun.id)) return;
    gun.state.foul = 0;
    gun.state.loaded = false;
    items.saveState(gun);
    p.send('text', `Your ${items.bareName(gun)} is clean. It will need loading again.`);
    ch.gainSkill(p, 'gunsmithing', 4, 10);
  });
}

// ─────────────────────────────── Light sources ───────────────────────────────

/** Runs every minute: burning torches and lamps use up their fuel. */
export function tickLights(): void {
  for (const p of players.values()) {
    for (const i of items.ownedBy(p.id)) {
      if (!i.state.lit || !i.def.light) continue;
      i.state.fuel = (i.state.fuel ?? i.def.light.minutes) - 1;
      if (i.state.fuel <= 0) {
        if (i.def.light.fuel) {
          i.state.lit = false; i.state.fuel = 0;
          items.saveState(i);
          p.send('text', `Your ${items.bareName(i)} gutters and goes out — it is out of oil.`);
        } else {
          p.send('text', `Your ${items.bareName(i)} burns down to a stub and dies.`);
          items.destroyItem(i);
        }
        toRoom(p.roomId, 'text', `${p.name}'s light goes out.`, p);
      } else {
        if (i.state.fuel === 3) p.send('text', `Your ${items.bareName(i)} is burning low.`);
        items.saveState(i);
      }
    }
  }
}

/** Underwater rooms use up breath. Runs every five seconds. */
export function tickBreath(): void {
  for (const p of players.values()) {
    const under = (world.rooms.get(p.roomId)?.flags ?? []).includes('underwater');
    if (!under) { delete p.session.breath; continue; }
    if (p.isDown) continue;
    const max = 25 + ch.skillRank(p, 'diving') * 0.6 + ch.attr(p, 'endurance');
    const left = ((p.session.breath as number | undefined) ?? max) - 5;
    p.session.breath = left;
    if (left <= 0) {
      p.send('combat', '**Your lungs are bursting — you are drowning! Get to the surface!**');
      combatMod().hurtPlayer(p, Math.round(ch.maxHp(p) * 0.15), null);
    } else if (left <= 10) {
      p.send('combat', 'Your chest is burning. You need air soon.');
    }
    ch.gainSkill(p, 'diving', 1, 10);
  }
}

export function playersNear(roomId: Id): Player[] {
  return playersInRoom(roomId);
}
