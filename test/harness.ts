import './env';

import { v4 as uuid } from 'uuid';
import { bootWorld } from '../server/boot';
import db from '../server/db';
import * as ch from '../server/engine/character';
import { advanceGameMinutes, gameTime } from '../server/engine/clock';
import * as combat from '../server/engine/combat';
import { handleCommand } from '../server/engine/commands';
import { showRoom } from '../server/engine/commands/look';
import { noteRoom, relocate } from '../server/engine/commands/movement';
import * as events from '../server/engine/events';
import * as items from '../server/engine/items';
import * as npcs from '../server/engine/npcs';
import { mobsInRoom, players, type Mob, type Player } from '../server/engine/state';
import type { GameMessage, ItemDef } from '../server/engine/types';
import * as voc from '../server/engine/vocations';
import { world } from '../server/engine/world';
import { depart } from '../server/net';

/**
 * In-process test harness: boots the whole world against an in-memory database and lets a
 * test drive characters exactly as the WebSocket layer does, reading back what they were sent.
 */

/** Everything the engine reported through console.error (a command that threw, a failed tick). */
export const engineErrors: string[] = [];
const realError = console.error.bind(console);
console.error = (...args: unknown[]): void => {
  engineErrors.push(args.map(a => (a instanceof Error ? a.stack ?? a.message : String(a))).join(' '));
  realError(...args);
};

// The engine reads the wall clock through Date.now(), so a test can let real time "pass"
// (crops ripen, cooldowns run out, the game clock moves on) without waiting for it.
const realNow = Date.now.bind(Date);
let skew = 0;
let frozenAt: number | null = null;
Date.now = (): number => (frozenAt ?? realNow()) + skew;

/**
 * Stop the wall clock: from here on time passes only when a test lets it pass (wait, beat).
 * With seedRandom() this makes a scripted session repeat itself exactly, run after run.
 */
export function freezeClock(): void {
  if (frozenAt === null) frozenAt = realNow();
}

/** Replace the dice with a repeatable sequence (mulberry32). */
export function seedRandom(seed: number): void {
  let a = seed >>> 0;
  Math.random = (): number => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Let this many real seconds go by, then run every timer once. */
export function wait(seconds: number): void {
  skew += seconds * 1000;
  tickAll();
}

/** Let a fraction of a second go by and run only the fighting beat: for playing out long fights quickly. */
export function beat(ms = 500): void {
  skew += ms;
  // The game no longer swings for a player: the harness stands in for the hands at the keys.
  for (const p of players.values()) combat.autoStrike(p);
  combat.combatTick();
}

let booted = false;
export function boot(): void {
  if (booted) return;
  const report = bootWorld(true);
  if (report.world.errors.length) throw new Error(`World has errors:\n${report.world.errors.join('\n')}`);
  // The island starts quiet by default; the tests exercise a running world.
  require('../server/engine/events').setEventsPaused(false);
  booted = true;
}

export function makeAccount(admin = false): string {
  const id = uuid();
  db.prepare('INSERT INTO accounts (id, email, password_hash, is_admin) VALUES (?, ?, ?, ?)')
    .run(id, `${id}@test.invalid`, 'x', admin ? 1 : 0);
  return id;
}

export interface SpawnOpts {
  background?: string;
  admin?: boolean;
  level?: number;
  room?: string;
  coins?: number;
  account?: string;
}

/** One character in the world, with a record of everything it has been sent. */
export class Tester {
  out: GameMessage[] = [];

  constructor(public p: Player) {}

  /** Type a line; returns the text this character was sent as a result. */
  cmd(input: string): string {
    const from = this.out.length;
    handleCommand(this.p, input);
    return this.since(from);
  }

  /** Type several lines; returns all the text sent. */
  run(...inputs: string[]): string {
    const from = this.out.length;
    for (const i of inputs) { this.ready(); handleCommand(this.p, i); }
    return this.since(from);
  }

  /** Run something that is not a command (a tick, another player's action) and read what it sent here. */
  during(fn: () => void): string {
    const from = this.out.length;
    fn();
    return this.since(from);
  }

  since(from: number): string {
    return this.out.slice(from).filter(m => m.type !== 'vitals' && m.content).map(m => m.content).join('\n');
  }
  get mark(): number { return this.out.length; }
  all(): string { return this.since(0); }
  clear(): void { this.out.length = 0; }

  /** The newest HUD snapshot. */
  vitals(): Record<string, any> {
    for (let i = this.out.length - 1; i >= 0; i--) {
      if (this.out[i].type === 'vitals') return this.out[i].data as Record<string, any>;
    }
    return {};
  }

  /** Free the character to act at once: no work in hand, no cooldowns. */
  ready(): this {
    this.p.busyUntil = 0;
    this.p.nextAttackAt = 0;
    this.p.chatTimes = [];
    if (this.p.data.cooldowns) this.p.data.cooldowns = {};
    return this;
  }

  /** Put the character somewhere (as the keeper's @GOTO does). */
  goto(roomId: string): string {
    if (!world.rooms.has(roomId)) throw new Error(`No such room: ${roomId}`);
    const from = this.out.length;
    relocate(this.p, roomId);
    combat.ensureSpawns(roomId);
    return this.since(from);
  }

  /** Hand over items out of thin air. */
  give(itemId: string, qty = 1, state: items.InstState = {}): items.GiveResult {
    if (!world.items.has(itemId)) throw new Error(`No such item: ${itemId}`);
    return items.giveItem(ch.receiver(this.p), itemId, qty, state);
  }

  count(ref: string): number { return items.countCarried(this.p.id, ref); }
  hand(slot: 'right' | 'left'): string | null { return items.inHand(this.p.id, `${slot}_hand`)?.def.id ?? null; }
  worn(): string[] { return items.wornBy(this.p.id).map(i => i.def.id); }
  skill(id: string): number { return ch.baseSkill(this.p, id); }
  setSkill(id: string, rank: number): void { ch.setSkill(this.p, id, rank); this.p.dirty = true; }
  flag(key: string): string | number | undefined { return ch.getFlag(this.p, key); }
  quest(id: string): string { return this.p.quests.get(id)?.status ?? 'none'; }
  mobs(): Mob[] { return mobsInRoom(this.p.roomId); }
  get room(): string { return this.p.roomId; }

  leave(): void { depart(this.p); }
}

/** Create a character and bring it into the world just as a WebSocket sign-in would. */
export function spawn(name: string, opts: SpawnOpts = {}): Tester {
  boot();
  const account = opts.account ?? makeAccount(!!opts.admin);
  const made = ch.createCharacter(account, name, opts.background ?? 'deckhand');
  if (!made.id) throw new Error(`Could not create ${name}: ${made.error}`);
  if (opts.room) db.prepare('UPDATE characters SET room_id = ? WHERE id = ?').run(opts.room, made.id);
  if (opts.level) db.prepare('UPDATE characters SET level = ? WHERE id = ?').run(opts.level, made.id);
  if (opts.coins !== undefined) db.prepare('UPDATE characters SET coins = ? WHERE id = ?').run(opts.coins, made.id);
  return enter(made.id, !!opts.admin);
}

/** Bring an existing character into the world (again). */
export function enter(characterId: string, admin = false): Tester {
  const p = ch.loadPlayer(characterId);
  if (!p) throw new Error('Character could not be loaded');
  ch.enterWorld(p);
  const t = new Tester(p);
  p.isAdmin = admin;
  p.conn = { send: msg => { t.out.push(msg); }, close: () => { /* nothing to close */ } };
  combat.ensureSpawns(p.roomId);
  showRoom(p, true);
  noteRoom(p);
  events.deliverPending(p);
  npcs.onPlayerEnter(p);
  ch.sendVitals(p);
  return t;
}

/** Move the world clock forward to the next time it is the given hour (0–23), and let people keep their hours. */
export function setHour(hour: number, minute = 0): void {
  const t = gameTime();
  const now = t.hour * 60 + t.minute;
  let delta = hour * 60 + minute - now;
  if (delta <= 0) delta += 1440;
  advanceGameMinutes(delta);
  npcs.tickNpcs();
}

/** Run a block with Math.random fixed (0 = every roll low, 0.999 = every roll high) or scripted. */
export function withRandom<T>(value: number | (() => number), fn: () => T): T {
  const real = Math.random;
  Math.random = typeof value === 'number' ? () => value : value;
  try { return fn(); } finally { Math.random = real; }
}

/** One beat of every timer the server runs. */
export function tickAll(): void {
  for (const p of players.values()) combat.autoStrike(p);
  combat.combatTick();
  combat.slowTick();
  voc.tickBreath();
  npcs.tickNpcs();
  events.tickEvents();
  events.directorTick();
  items.upkeepItems();
  voc.tickStructures();
  voc.tickExposure();
  voc.tickLights();
}

/**
 * Fight until the room is clear or the character falls, at the engine's own pace: half-second
 * beats, each side striking as fast as its weapon or its nature allows, with recovery and
 * ailments ticking over every five seconds. Returns the text of the fight.
 */
export function fightOut(t: Tester, maxSeconds = 900): string {
  const from = t.mark;
  const p = t.p;
  p.nextAttackAt = 0; p.busyUntil = 0;
  for (let ms = 500; ms <= maxSeconds * 1000; ms += 500) {
    if (p.isDown) break;
    const hostile = mobsInRoom(p.roomId).filter(m => m.targetId === p.id);
    if (!p.target && !hostile.length) break;
    if (!p.target && hostile.length) combat.engageMob(p, hostile[0]);
    beat(500);
    if (ms % 5000 === 0) combat.slowTick();
  }
  return t.since(from);
}

// ─────────────────────────────── Ready-made fighters ───────────────────────────────

/** A way of having got to a level: how much practice, and how good a kit. */
export interface Build {
  name: string;
  weapon: (level: number) => number;
  defense: (level: number) => number;
  dodge: (level: number) => number;
  tactics: (level: number) => number;
  /** Challis to spend on each piece of armour, and on the weapon. */
  slot: (level: number) => number;
  blade: (level: number) => number;
  shield: boolean;
}

const rank = (n: number): number => Math.max(0, Math.min(ch.MAX_SKILL, Math.round(n)));

/**
 *   green     newly come to the level: little practice, cheap kit, no shield
 *   seasoned  what steady play gives: weapon skill kept up with level, some defence, kit bought from earnings
 *   master    everything taken as far as lessons go (rank 10 + 3 × level) and the best kit there is
 */
export const BUILDS: Record<'green' | 'seasoned' | 'master', Build> = {
  green: { name: 'green', weapon: l => rank(1.8 * l + 2), defense: l => rank(1.2 * l), dodge: l => rank(0.3 * l), tactics: l => rank(0.5 * l), slot: l => 12 * l + 0.6 * l * l, blade: l => 40 * l + 2 * l * l, shield: false },
  seasoned: { name: 'seasoned', weapon: l => rank(2.5 * l + 3), defense: l => rank(2 * l), dodge: l => rank(0.6 * l), tactics: l => rank(l), slot: l => 30 * l + 1.5 * l * l, blade: l => 70 * l + 3.5 * l * l, shield: true },
  master: { name: 'master', weapon: l => rank(10 + 3 * l), defense: l => rank(10 + 3 * l), dodge: l => rank(10 + 3 * l), tactics: l => rank(2 * l + 10), slot: () => 1e9, blade: () => 1e9, shield: true },
};

const ARMOUR_SLOTS = ['torso', 'outer', 'head', 'legs', 'feet', 'hands', 'wrist', 'neck'];
/** Attribute points already spent for a character by outfit(), so a second call tops up rather than doubles. */
const pointsSpent = new Map<string, number>();

function usable(def: ItemDef, level: number, budget: number): boolean {
  return !def.unique && !def.bound && (def.req?.level ?? 0) <= level && !def.req?.attr && def.value <= budget;
}

/** The best sword, shield and armour such a character could have come by at that level. */
export function kitFor(build: Build, level: number): { weapon: ItemDef | undefined; shield: ItemDef | undefined; armour: ItemDef[] } {
  const all = [...world.items.values()];
  const reach = (d: ItemDef): number => ((d.weapon?.dmg[0] ?? 0) + (d.weapon?.dmg[1] ?? 0)) / 2 / (d.weapon?.speed ?? 3);
  const weapon = all.filter(d => d.weapon && d.weapon.skill === 'blades' && !d.weapon.twoHanded && !d.weapon.ranged && usable(d, level, build.blade(level)))
    .sort((a, b) => reach(b) - reach(a))[0];
  const shield = build.shield
    ? all.filter(d => d.armor?.shield && usable(d, level, build.slot(level))).sort((a, b) => (b.armor?.defense ?? 0) - (a.armor?.defense ?? 0))[0]
    : undefined;
  const armour: ItemDef[] = [];
  for (const slot of ARMOUR_SLOTS) {
    const best = all.filter(d => d.armor && !d.armor.shield && d.slot === slot && usable(d, level, build.slot(level)))
      .sort((a, b) => (b.armor?.defense ?? 0) - (a.armor?.defense ?? 0))[0];
    if (best) armour.push(best);
  }
  return { weapon, shield, armour };
}

/**
 * Make a character into a fighter of the given level and build: attribute points spent as a
 * fighter spends them, skills set, and the kit in their hands and on their back. Whatever they
 * were holding goes into their pack (or onto the ground if it will not fit); armour and weapons
 * they wore before are replaced; everything else they own is left alone. Returns a one-line summary.
 */
export function outfit(t: Tester, build: Build, level: number): string {
  const p = t.p;
  const order = ['strength', 'endurance', 'agility'] as const;
  const spent = pointsSpent.get(p.id) ?? 0;
  const due = Math.max(0, (level - 1) * 2 - spent);
  for (let i = 0; i < due; i++) p.attrs[order[(spent + i) % 3]]++;
  pointsSpent.set(p.id, spent + due);
  p.level = level; p.attrPoints = 0;
  const { weapon, shield, armour } = kitFor(build, level);
  // Old war gear goes; whatever else is in hand is put away.
  for (const inst of [...items.wornBy(p.id), ...items.heldBy(p.id)]) {
    if (inst.def.armor || inst.def.weapon) items.destroyItem(inst);
  }
  for (const inst of items.heldBy(p.id)) {
    const pack = items.wornBy(p.id).find(c => items.isContainer(c) && items.isOpen(c) && !items.fitError(c, inst));
    items.place(inst, pack ? { container: pack.id } : { room: p.roomId });
  }
  if (weapon) items.createItem(weapon.id, 1, { owner: p.id, slot: 'right_hand' }, items.freshState(weapon, 55));
  if (shield) items.createItem(shield.id, 1, { owner: p.id, slot: 'left_hand' }, items.freshState(shield, 55));
  for (const a of armour) {
    // Whatever was worn where the armour goes (the straw hat a farmer's child lands in) makes way for it.
    for (const worn of items.wornBy(p.id)) if (worn.slot === a.slot) items.destroyItem(worn);
    items.createItem(a.id, 1, { owner: p.id, slot: a.slot as string }, items.freshState(a, 55));
  }
  t.setSkill(weapon?.weapon?.skill ?? 'brawling', Math.max(t.skill(weapon?.weapon?.skill ?? 'brawling'), build.weapon(level)));
  t.setSkill('defense', Math.max(t.skill('defense'), build.defense(level)));
  t.setSkill('dodge', Math.max(t.skill('dodge'), build.dodge(level)));
  t.setSkill('tactics', Math.max(t.skill('tactics'), build.tactics(level)));
  p.hp = ch.maxHp(p); p.sp = ch.maxSp(p); p.fp = ch.maxFp(p);
  p.dirty = true;
  return `${build.name}, level ${level}: ${weapon?.name ?? 'bare hands'}${shield ? ` and ${shield.name}` : ''}, armour ${combat.armorSoak(p)}, weapon skill ${build.weapon(level)}, defence ${build.defense(level)}/${build.dodge(level)}, ${ch.maxHp(p)} health`;
}

/** Take everyone out of the world (end of a test file). */
export function everyoneLeaves(): void {
  for (const p of [...players.values()]) depart(p);
}

export { db, world, ch, items, combat, npcs, events, voc };
