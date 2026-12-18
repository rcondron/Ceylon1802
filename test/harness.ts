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
import type { GameMessage } from '../server/engine/types';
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
Date.now = (): number => realNow() + skew;

/** Let this many real seconds go by, then run every timer once. */
export function wait(seconds: number): void {
  skew += seconds * 1000;
  tickAll();
}

let booted = false;
export function boot(): void {
  if (booted) return;
  const report = bootWorld(true);
  if (report.world.errors.length) throw new Error(`World has errors:\n${report.world.errors.join('\n')}`);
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
  setSkill(id: string, rank: number): void { this.p.skills.set(id, { rank, xp: 0 }); this.p.dirty = true; }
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

/** Fight until the room is clear or the character falls. Returns the text of the fight. */
export function fightOut(t: Tester, maxRounds = 400): string {
  const from = t.mark;
  for (let i = 0; i < maxRounds; i++) {
    if (t.p.isDown) break;
    if (!t.p.target && !mobsInRoom(t.p.roomId).some(m => m.targetId === t.p.id)) break;
    // One exchange: the character's blow, then each creature's answer. The engine spaces
    // these out in real time; if both clocks were simply zeroed together, a blow that landed
    // would push the creature's turn back every time and it would hardly ever get one.
    t.p.nextAttackAt = 0;
    for (const m of mobsInRoom(t.p.roomId)) m.nextAttackAt = Number.MAX_SAFE_INTEGER;
    combat.combatTick();
    for (const m of mobsInRoom(t.p.roomId)) m.nextAttackAt = 0;
    combat.combatTick();
  }
  for (const m of mobsInRoom(t.p.roomId)) if (m.nextAttackAt === Number.MAX_SAFE_INTEGER) m.nextAttackAt = 0;
  return t.since(from);
}

/** Take everyone out of the world (end of a test file). */
export function everyoneLeaves(): void {
  for (const p of [...players.values()]) depart(p);
}

export { db, world, ch, items, combat, npcs, events, voc };
