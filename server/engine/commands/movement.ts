import * as ch from '../character';
import { gameTime, weatherNow } from '../clock';
import * as combat from '../combat';
import { apply, check, resolveText } from '../cond';
import * as games from '../games';
import * as items from '../items';
import * as npcs from '../npcs';
import * as quests from '../quests';
import { mobs, mobsInRoom, players, playersInRoom, setPlayerRoom, toRoom, type Player } from '../state';
import { cap, chance, clamp } from '../text';
import { DIRS, type Dir, type ExitDef, type GateDef, type Id, type RoomDef } from '../types';
import * as voc from '../vocations';
import { exitOf, world } from '../world';
import { showRoom } from './look';
import { register } from './registry';

/** Getting about: exits, doors and gates, fleeing, following, and what can be seen on the way. */

export const DIR_ALIASES: Record<string, Dir> = {
  n: 'north', s: 'south', e: 'east', w: 'west', ne: 'northeast', nw: 'northwest', se: 'southeast', sw: 'southwest',
  u: 'up', d: 'down', north: 'north', south: 'south', east: 'east', west: 'west', northeast: 'northeast', northwest: 'northwest',
  southeast: 'southeast', southwest: 'southwest', up: 'up', down: 'down', in: 'in', out: 'out', inside: 'in', outside: 'out',
};

const OPPOSITE: Record<Dir, string> = {
  north: 'the south', south: 'the north', east: 'the west', west: 'the east',
  northeast: 'the southwest', northwest: 'the southeast', southeast: 'the northwest', southwest: 'the northeast',
  up: 'below', down: 'above', in: 'outside', out: 'inside',
};

const TERRAIN_COST: Record<string, number> = {
  town: 1, building: 0, road: 1, village: 1, field: 1, plain: 1, jungle: 3, forest: 2, swamp: 4,
  beach: 1, sea: 2, river: 3, lake: 2, mountain: 4, cave: 2, mine: 2, ruin: 2, underwater: 3,
};

// ─────────────────────────────── Senses ───────────────────────────────

/** Under a roof or underground: a building, cave or mine, or anywhere flagged indoors. */
export function underCover(room: RoomDef): boolean {
  return (room.flags ?? []).includes('indoors') || ['building', 'cave', 'mine'].includes(room.terrain);
}

/**
 * A way that must be taken by name, never by a bare compass direction: a door,
 * a gate, a cave mouth — any crossing between open ground and a roof or the
 * underground — and the first step onto a path or road that leads into
 * another part of the island.
 */
export function isNamedWay(src: RoomDef, d: Dir, dest: RoomDef): boolean {
  if (d === 'in' || d === 'out') return true;
  if (underCover(dest) !== underCover(src)) return true;
  if (dest.region !== src.region && dest.terrain === 'road' && src.terrain !== 'road') return true;
  return false;
}

export function isOutdoors(room: RoomDef): boolean {
  return !(room.flags ?? []).includes('indoors') && !['building', 'cave', 'mine', 'underwater'].includes(room.terrain);
}

export function isRaining(room: RoomDef): boolean {
  if (!isOutdoors(room)) return false;
  const region = world.regions.get(room.region);
  if (!region) return false;
  const w = weatherNow(region.climate);
  return w === 'rain' || w === 'storm';
}

/** Is anyone here carrying a light, or is a fire burning? */
export function hasLight(roomId: string): boolean {
  if (voc.hasFire(roomId)) return true;
  for (const pl of playersInRoom(roomId)) {
    if (items.ownedBy(pl.id).some(i => i.state.lit)) return true;
  }
  return items.inRoom(roomId).some(i => i.state.lit);
}

export function isDark(room: RoomDef): boolean {
  const flags = room.flags ?? [];
  if (flags.includes('dark')) return true;
  if (!isOutdoors(room)) return false;
  const t = gameTime();
  if (t.timeOfDay !== 'night') return false;
  // Under the canopy there is no starlight; in open country only the dark of the moon blinds you.
  if (['jungle', 'forest', 'swamp'].includes(room.terrain)) return true;
  return t.moon === 'new' && !['town', 'village'].includes(room.terrain);
}

export function canSee(p: Player): boolean {
  const room = world.rooms.get(p.roomId);
  if (!room) return true;
  return !isDark(room) || hasLight(room.id);
}

// ─────────────────────────────── Arriving ───────────────────────────────

function leaveSessions(p: Player): void {
  voc.stopFishing(p, 'You bring in your line.');
  voc.cancelWork(p);
  games.leaveGame(p);
  p.convo = null;
  p.pendingChoice = null;
  delete p.session.offered;
  delete p.session.breath;
  p.aiming = false;
}

/** Remember having been here, and credit the discovery if the place is a notable one. */
export function noteRoom(p: Player): void {
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  const seen = (p.data.seen ??= []);
  if (!seen.includes(room.id)) { seen.push(room.id); if (seen.length > 600) seen.shift(); p.dirty = true; }
  if (room.discover) ch.discover(p, `room:${room.id}`, room.discover[0], room.discover[1]);
}

function arrive(p: Player, from: RoomDef | undefined, silentLook = false): void {
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  combat.ensureSpawns(room.id);
  if (from && from.region !== room.region) {
    const region = world.regions.get(room.region);
    if (region) p.send('system', `— ${region.name} — ${region.desc}${region.level[0] > p.level + 3 ? ` *(This country is dangerous for one of your experience: levels ${region.level[0]}–${region.level[1]}.)*` : ''}`);
  }
  if (!silentLook) showRoom(p);
  noteRoom(p);
  quests.questEvent(p, 'visit', room.id, 1);
  for (const [i, hook] of (room.onEnter ?? []).entries()) {
    const flag = `enter_${room.id}_${i}`;
    if (hook.once && ch.getFlag(p, flag)) continue;
    if (!check(hook.if, { p })) continue;
    if (hook.once) ch.setFlag(p, flag);
    apply(hook.do, { p });
  }
  if (p.roomId === room.id) npcs.onPlayerEnter(p);
  ch.sendVitals(p);
}

/**
 * Put a player somewhere directly (waking at an infirmary, a ferry crossing, a puzzle's trapdoor).
 * `told` when those left behind have already been told how the player went.
 */
export function relocate(p: Player, roomId: string, msg?: string, told = false): void {
  const dest = world.rooms.get(roomId);
  if (!dest) return;
  const from = world.rooms.get(p.roomId);
  combat.stopFighting(p);
  leaveSessions(p);
  for (const m of mobsInRoom(p.roomId)) if (m.targetId === p.id) m.targetId = null;
  if (from && from.id !== roomId && !p.hidden && !told) toRoom(from.id, 'text', `${p.name} is gone.`, p);
  setPlayerRoom(p, roomId);
  if (msg) p.send('text', msg);
  if (!p.hidden) toRoom(roomId, 'text', `${p.name} arrives.`, p);
  arrive(p, from);
}

// ─────────────────────────────── Walking ───────────────────────────────

function passable(p: Player, ex: ExitDef): string | null {
  if (ex.if && !check(ex.if, { p })) return ex.hidden ? 'You cannot go that way.' : (resolveText(ex.blocked, { p }) || 'The way is barred to you.');
  return null;
}

function travel(p: Player, ex: ExitDef, leaveMsgIn: string, arriveMsgIn: string, dir: Dir | null): boolean {
  let leaveMsg = leaveMsgIn;
  let arriveMsg = arriveMsgIn;
  const room = world.rooms.get(p.roomId);
  const dest = world.rooms.get(ex.to);
  if (!room || !dest) { p.send('error', 'That way leads nowhere yet.'); return false; }
  if (p.target || mobsInRoom(p.roomId).some(m => m.targetId === p.id)) { p.send('error', 'You are in the middle of a fight! (RETREAT to back out of it, or FLEE <direction> to run for it.)'); return false; }
  if (p.pose === 'sleeping') { p.send('error', 'You are asleep. (WAKE first.)'); return false; }
  if (p.pose === 'sitting') { p.send('error', 'You are sitting. (STAND first.)'); return false; }
  if (p.pose === 'resting') { p.send('error', 'You are stretched out at your ease. (STAND first.)'); return false; }
  const crawling = p.pose === 'kneeling';
  if (ex.crawl && !crawling) { p.send('text', 'The passage is too low to walk through.'); return false; }
  if (crawling && Date.now() < p.busyUntil) {
    p.send('text', `You are still crawling along — ${Math.ceil((p.busyUntil - Date.now()) / 1000)}s before you can move on.`);
    p.send('cooldown', '', { ms: p.busyUntil - Date.now() });
    return false;
  }
  if (crawling) { leaveMsg = `${p.name} crawls away.`; arriveMsg = `${p.name} crawls in on hands and knees.`; }
  const blocked = passable(p, ex);
  if (blocked) { p.send('text', blocked); return false; }
  const weight = items.carriedWeight(p.id);
  const limit = ch.carryCap(p);
  if (weight > limit * 1.25) { p.send('error', 'You are carrying far too much to move. Put something down.'); return false; }
  const cost = (TERRAIN_COST[dest.terrain] ?? 1) + (ex.stamina ?? 0) + (weight > limit ? 3 : 0) + (ch.hasStatus(p, 'drenched') ? 1 : 0);
  if (p.sp < cost) { p.send('error', 'You are too exhausted to go on. REST a while, or eat something.'); return false; }
  if (ex.check) {
    if (ex.check.skill === 'climbing' && !items.freeHand(p.id)) {
      p.send('error', 'You cannot climb with both hands full. (STOW or SHEATHE something, or DROP it.)');
      return false;
    }
    // Armour is a poor thing to swim in.
    const drag = ex.check.skill === 'swimming' ? Math.round(items.armourWeight(p.id)) : 0;
    const res = ch.skillCheck(p, ex.check.skill, ex.check.difficulty, -drag);
    ch.gainSkill(p, ex.check.skill, res.success ? 6 : 3, ex.check.difficulty);
    if (!res.success) {
      p.sp = Math.max(0, p.sp - cost);
      p.send('text', ex.check.fail);
      if (ex.check.damage) combat.hurtPlayer(p, ex.check.damage, null);
      ch.sendVitals(p);
      return false;
    }
  }
  p.sp = Math.max(0, p.sp - cost);

  // Slipping away unseen takes skill when there are eyes about.
  let unseen = false;
  if (p.hidden) {
    const watchers = playersInRoom(room.id).length - 1 + mobsInRoom(room.id).length;
    const res = ch.skillCheck(p, 'stealth', 12 + watchers * 3, 10);
    ch.gainSkill(p, 'stealth', 3, 12);
    if (res.success) unseen = true;
    else { p.hidden = false; p.send('text', 'A twig snaps under your foot — you are no longer hidden.'); }
  }
  const followers = playersInRoom(room.id).filter(f => f.following === p.id && f !== p);
  leaveSessions(p);
  if (!unseen) toRoom(room.id, 'text', leaveMsg, p);
  setPlayerRoom(p, dest.id);
  if (ex.msg) p.send('text', ex.msg);
  if (!unseen) toRoom(dest.id, 'text', arriveMsg, p);
  if (weight > limit) p.send('text', '*You stagger under your load.*');
  if (crawling) {
    p.busyUntil = Date.now() + 2500;
    p.send('cooldown', '', { ms: 2500 });
    p.send('text', '*You make your way through on hands and knees.*');
  }
  arrive(p, room);

  if (dir || followers.length) {
    for (const f of followers) {
      if (f.roomId !== room.id || f.isDown || f.target || f.busyUntil > Date.now()) continue;
      f.send('text', `You follow ${p.name}.`);
      travel(f, ex, `${f.name} follows ${p.name}.`, `${f.name} arrives, following ${p.name}.`, dir);
    }
  }
  return true;
}

export function move(p: Player, dir: Dir, byName = false): boolean {
  const room = world.rooms.get(p.roomId);
  if (!room) return false;
  const ex = exitOf(room, dir);
  if (!ex) {
    p.send('text', 'You cannot go that way.');
    return false;
  }
  // Doors, gates and the mouths of paths are taken by name, not by the compass.
  const dest = world.rooms.get(ex.to);
  if (!byName && dir !== 'in' && dir !== 'out' && dest && isNamedWay(room, dir, dest)) {
    const goWord = dest.title.replace(/^the\s+/i, '').toUpperCase();
    p.send('text', `That way goes through ${dest.title}. (GO ${goWord} to take it.)`);
    return false;
  }
  const way = dir === 'up' ? 'upward' : dir === 'down' ? 'downward' : dir === 'in' ? 'inside' : dir === 'out' ? 'outside' : `${dir}`;
  return travel(p, ex, `${p.name} leaves ${way}.`, `${p.name} arrives from ${OPPOSITE[dir]}.`, dir);
}

function findGate(room: RoomDef, arg: string): GateDef | undefined {
  const q = arg.toLowerCase().replace(/^(the|through|into|in|to)\s+/g, '').trim();
  if (!q) return undefined;
  const gates = room.gates ?? [];
  return gates.find(g => g.key === q || (g.aliases ?? []).includes(q))
    ?? gates.find(g => [g.key, ...(g.aliases ?? []), g.label ?? ''].some(n => n.toLowerCase().includes(q)));
}

export function go(p: Player, arg: string): void {
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  const word = arg.trim().toLowerCase();
  if (!word) { p.send('text', 'Go where? (A direction, or a place you can see: GO <place>.)'); return; }
  const dir = DIR_ALIASES[word];
  // A direction the room actually has wins; "go out" where there is no out exit
  // can still mean the doorway to the street, so it falls through to the named ways.
  if (dir && exitOf(room, dir)) { move(p, dir); return; }
  const gate = findGate(room, word);
  if (gate) {
    const label = gate.label ?? `the ${gate.key}`;
    travel(p, gate, `${p.name} goes through ${label}.`, `${p.name} arrives.`, null);
    return;
  }
  const way = findEntryWay(p, room, word);
  if (way) {
    if (way.gate) {
      travel(p, way.gate, `${p.name} goes through ${way.label}.`, `${p.name} arrives.`, null);
    } else if (way.dir) {
      move(p, way.dir, true);
    }
    return;
  }
  // "enter tent", "enter shop": fall back to the plain "in" exit if there is one.
  if (exitOf(room, 'in') && /tent|house|shop|building|door|inside/.test(word)) { move(p, 'in'); return; }
  if (dir) { move(p, dir); return; } // a true direction with no way: the usual refusal
  p.send('text', 'You see no such way to go here.');
}

export interface EntryWay {
  /** How it is listed: the title of the place it leads to, or a gate's label. */
  label: string;
  /** What to type after GO. */
  go: string;
  dir?: Dir;
  gate?: GateDef;
  toId: Id;
}

/** The named ways of a room: every doorway, passage and threshold a player can see, in the order they are listed. */
export function entryWays(p: Player, room: RoomDef): EntryWay[] {
  const list: EntryWay[] = [];
  for (const d of DIRS) {
    const ex = exitOf(room, d);
    if (!ex) continue;
    if (ex.hidden && ex.if && !check(ex.if, { p })) continue;
    const dest = world.rooms.get(ex.to);
    if (!dest) continue;
    if (isNamedWay(room, d, dest)) {
      list.push({ label: dest.title, go: dest.title.replace(/^the\s+/i, '').toUpperCase(), dir: d, toId: ex.to });
    }
  }
  for (const g of room.gates ?? []) {
    if (g.hidden && g.if && !check(g.if, { p })) continue;
    list.push({ label: g.label ?? `the ${g.key}`, go: g.key.toUpperCase(), gate: g, toId: g.to });
  }
  return list;
}

const fold = (t: string) => t.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();

/** What a typed place-name means here: "customs house", "door 2", "cave", "the armoury". */
export function findEntryWay(p: Player, room: RoomDef, raw: string): EntryWay | null {
  const ways = entryWays(p, room);
  if (!ways.length) return null;
  const word = fold(raw).replace(/^(?:the|a|an|into|to|through) /, '');
  if (!word) return null;
  // "GO DOOR 2": the second way listed.
  const byNumber = /^(?:door|way|entry|entrance) ?(\d+)$/.exec(word);
  if (byNumber) return ways[Number(byNumber[1]) - 1] ?? null;
  // By name: every typed word begins some word of the way's name.
  const typed = word.split(' ');
  const match = ways.find(w => {
    const names = fold(w.label).split(' ').filter(n => n !== 'the');
    return typed.every(t => names.some(n => n.startsWith(t)));
  });
  if (match) return match;
  // By kind: "cave", "passage", "shop", "house", "outside".
  for (const w of ways) {
    const dest = world.rooms.get(w.toId);
    if (!dest) continue;
    if (/^(path|trail|road|track|way)$/.test(word) && dest.terrain === 'road') return w;
    if (/^(gate|gateway|arch|archway)$/.test(word) && /gate|arch/i.test(dest.title)) return w;
    if (/^(cave|cavern|mouth|grotto)$/.test(word) && dest.terrain === 'cave') return w;
    if (/^(mine|pit|workings|diggings)$/.test(word) && dest.terrain === 'mine') return w;
    if (/^(passage|tunnel)$/.test(word) && (dest.terrain === 'cave' || dest.terrain === 'mine')) return w;
    if (/^(shop|store|stores)$/.test(word) && /shop|store|chandler|merchant|emporium|bazaar/i.test(dest.title)) return w;
    if (/^(house|hut|building|door|doorway|inside|indoors)$/.test(word) && underCover(dest) && !underCover(room)) return w;
    if (/^(out|outside|outdoors|street|open)$/.test(word) && underCover(room) && !underCover(dest)) return w;
  }
  return null;
}

/** Exits a player can currently see, as [label, destination title]. */
export function visibleExits(p: Player, room: RoomDef): { dir: string; label: string; to: string; gate: boolean; entry: boolean }[] {
  const out: { dir: string; label: string; to: string; gate: boolean; entry: boolean }[] = [];
  for (const d of DIRS) {
    const ex = exitOf(room, d);
    if (!ex) continue;
    if (ex.hidden && ex.if && !check(ex.if, { p })) continue;
    const dest = world.rooms.get(ex.to);
    // A doorway, a cave mouth, a path's mouth, a way inside or out: named after where it leads.
    const entry = !!dest && isNamedWay(room, d, dest);
    out.push({ dir: d, label: entry && dest ? dest.title : d, to: dest?.title ?? '?', gate: false, entry });
  }
  for (const g of room.gates ?? []) {
    if (g.hidden && g.if && !check(g.if, { p })) continue;
    out.push({ dir: g.key, label: g.label ?? g.key, to: world.rooms.get(g.to)?.title ?? '?', gate: true, entry: true });
  }
  return out;
}

// ─────────────────────────────── Fleeing ───────────────────────────────

export function flee(p: Player, arg = '', opts: { sure?: boolean; quickMs?: number } = {}): void {
  const hunted = mobsInRoom(p.roomId).some(m => m.targetId === p.id);
  if (!p.target && !hunted) { p.send('text', 'You are not fighting anyone.'); return; }
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  if (p.duel?.active) {
    const foe = players.get(p.duel.opponentId);
    if (foe) { p.send('text', 'You turn and run from the duel!'); combat.endDuel(foe, p, 'forfeit'); return; }
  }
  // Every combat move shares the one recovery: no bolting between blows. An acrobat's flip ignores it.
  if (!opts.sure && Date.now() < p.nextAttackAt) {
    p.send('combat', `You gather yourself to run, but you are still recovering — ${combat.cooldownLeft(p)}s before your next move.`);
    combat.sendCooldown(p);
    return;
  }
  // The ways a panicked run could take.
  const ways: { ex: ExitDef; dir: Dir | null }[] = [];
  for (const d of DIRS) {
    const ex = exitOf(room, d);
    if (ex && !passable(p, ex) && !ex.check && world.rooms.has(ex.to)) ways.push({ ex, dir: d });
  }
  for (const g of room.gates ?? []) if (!passable(p, g) && !g.check && world.rooms.has(g.to)) ways.push({ ex: g, dir: null });
  if (!ways.length) { p.send('combat', 'There is nowhere to run!'); return; }
  // You run where you say: FLEE SOUTH. Without a direction, you are asked for one.
  const word = arg.trim().toLowerCase().replace(/^(to\s+the|to)\s+/, '');
  const open = ways.filter(w => w.dir).map(w => w.dir).join(', ');
  if (!word) { p.send('text', `Flee which way? (FLEE <direction> — the ways on: ${open || 'none but the gates'}.)`); return; }
  const dir = (DIR_ALIASES as Record<string, Dir>)[word] ?? (DIRS.includes(word as Dir) ? (word as Dir) : undefined);
  const way = dir ? ways.find(w => w.dir === dir) : undefined;
  if (!way) { p.send('error', `You cannot run that way. (The ways on: ${open || 'none'}.)`); return; }
  let foeLevel = 1;
  if (p.target?.kind === 'mob') foeLevel = mobs.get(p.target.uid)?.def.level ?? 1;
  else if (p.target?.kind === 'player') foeLevel = players.get(p.target.id)?.level ?? 1;
  else foeLevel = Math.max(1, ...mobsInRoom(p.roomId).filter(m => m.targetId === p.id).map(m => m.def.level));
  const odds = clamp(55 + (ch.attr(p, 'agility') - 10) * 3 + ch.skillRank(p, 'dodge') / 3 - (foeLevel - p.level) * 3 - (ch.hasStatus(p, 'stunned') ? 30 : 0), 15, 92);
  if (!opts.sure && !chance(odds / 100)) {
    p.send('combat', 'You try to break away, but cannot get clear!');
    toRoom(p.roomId, 'combat', `${p.name} tries to run, but is cut off.`, p);
    p.nextAttackAt = Date.now() + 2500;
    combat.sendCooldown(p);
    return;
  }
  for (const m of mobsInRoom(p.roomId)) {
    if (m.targetId !== p.id) continue;
    m.threat.delete(p.id);
    m.targetId = null;
  }
  for (const other of playersInRoom(p.roomId)) {
    if (other.target?.kind === 'player' && other.target.id === p.id) combat.stopFighting(other);
  }
  combat.stopFighting(p);
  p.sp = Math.max(0, p.sp - 6);
  p.nextAttackAt = opts.quickMs ? Date.now() + opts.quickMs : Math.max(p.nextAttackAt, Date.now() + combat.disengageDelayMs(p));
  combat.sendCooldown(p);
  p.send('combat', opts.quickMs ? '**You flip clear, land running, and are away!**' : '**You break away and run for it!**');
  const label = way.dir ? `${way.dir}` : 'away';
  travel(p, way.ex, `${p.name} flees ${label}!`, `${p.name} comes running in, breathless.`, null);
}

// ─────────────────────────────── Commands ───────────────────────────────

for (const d of DIRS) {
  register(d, p => { move(p, d); }, { cat: 'Movement', exact: true });
}
for (const [alias, d] of Object.entries(DIR_ALIASES)) {
  if (alias === d) continue;
  register(alias, p => { move(p, d); }, { exact: true });
}

register(['crawl'], (p, arg) => {
  const word = arg.trim().toLowerCase().replace(/^(to\s+the|to)\s+/, '');
  if (!word) { p.send('text', 'Crawl which way? (CRAWL <direction or way>)'); return; }
  if (p.pose === 'sleeping') { p.send('error', 'You are asleep. (WAKE first.)'); return; }
  if (p.pose !== 'kneeling') {
    p.pose = 'kneeling';
    p.send('text', 'You get down on your knees.');
    toRoom(p.roomId, 'text', `${p.name} gets down on hands and knees.`, p);
  }
  const dir = (DIR_ALIASES as Record<string, Dir>)[word] ?? (DIRS.includes(word as Dir) ? (word as Dir) : undefined);
  if (dir) move(p, dir); else go(p, arg);
}, { cat: 'Movement', usage: 'CRAWL <direction or way> — get down and go on hands and knees. Slow, but a low way is no bar to a crawler.' });
register(['go', 'enter', 'walk', 'travelto'], (p, arg) => go(p, arg), { cat: 'Movement', usage: 'GO <direction or place> — walk somewhere. Plain directions work too: N, S, E, W, NE, NW, SE, SW, UP, DOWN, IN, OUT.' });
register(['leave', 'exit'], p => { move(p, 'out'); }, { cat: 'Movement', exact: true });
register(['flee', 'run', 'escape'], (p, arg) => flee(p, arg), { cat: 'Fighting', usage: 'FLEE <direction> — try to break away from a fight and run that way.' });

register(['follow'], (p, arg) => {
  const name = arg.trim();
  if (!name || ['none', 'nobody', 'stop', 'off'].includes(name.toLowerCase())) {
    if (!p.following) { p.send('text', 'You are not following anyone.'); return; }
    const who = players.get(p.following);
    p.following = null;
    p.send('text', `You stop following ${who?.name ?? 'them'}.`);
    who?.send('text', `${p.name} stops following you.`);
    return;
  }
  const who = playersInRoom(p.roomId).find(o => o !== p && o.name.toLowerCase().startsWith(name.toLowerCase()));
  if (!who) { p.send('error', 'You do not see them here.'); return; }
  if (who.following === p.id) { p.send('error', `${who.name} is following you — you cannot both follow each other.`); return; }
  p.following = who.id;
  p.send('text', `You fall in behind ${who.name}. (FOLLOW NONE to stop.)`);
  who.send('text', `${p.name} begins following you.`);
}, { cat: 'Movement', usage: 'FOLLOW <player> — go where they go. FOLLOW NONE to stop.' });

register(['unfollow'], p => {
  if (!p.following) { p.send('text', 'You are not following anyone.'); return; }
  p.following = null;
  p.send('text', 'You stop following.');
}, {});

register(['lose'], p => {
  let n = 0;
  for (const o of players.values()) if (o.following === p.id) { o.following = null; o.send('text', `${p.name} shakes you off. You are no longer following them.`); n++; }
  p.send('text', n ? 'You shake off your followers.' : 'Nobody is following you.');
}, { cat: 'Movement', usage: 'LOSE — stop others from following you.' });

export function describeWay(dir: string): string {
  return cap(dir);
}
