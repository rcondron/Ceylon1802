import type { AttrKey, CreatureDef, GameMessage, Id, MessageType } from './types';
import { world } from './world';

/**
 * Live, in-memory game state: connected players, creatures abroad in the world,
 * parties, and the helpers that deliver text to them.
 */

/** Where a player's output goes. The WebSocket layer and the test harness both implement this. */
export interface Conn {
  send(msg: GameMessage): void;
  close(): void;
}

export interface SkillState { rank: number; xp: number }

export interface QuestState {
  status: 'active' | 'done' | 'abandoned';
  progress: Record<string, number>;
  startedAt: number;
  completedAt: number | null;
  times: number;
}

export interface NpcMemory {
  affinity: number;
  met?: boolean;
  talks?: number;
  /** Game day index of the last conversation. */
  lastDay?: number;
  topics?: string[];
  gifts?: number;
  giftDay?: number;
  /** Haggling: day of last attempt and the discount won (fraction). */
  haggleDay?: number;
  discount?: number;
  /** Things bought from this trader, ever; and whether their back room has been opened to this character. */
  bought?: number;
  backroom?: boolean;
  /** Recent free-form exchanges (for AI continuity). */
  chat?: { q: string; a: string }[];
}

export interface StatusState { until: number; potency: number }

/** Miscellaneous persistent character data stored as JSON. */
export interface CharData {
  titles?: string[];
  brief?: boolean;
  statuses?: Record<string, StatusState>;
  kills?: Record<string, number>;
  /** Duel rating and record. */
  rating?: number;
  duelsWon?: number;
  duelsLost?: number;
  /** Channels switched off. */
  muted?: string[];
  /** Action cooldowns: key → real ms when available again. */
  cooldowns?: Record<string, number>;
  /** Counters for achievements. */
  counts?: Record<string, number>;
  /** Unspent training points: one comes with each new level, and a teacher turns one into a skill rank. */
  trainPoints?: number;
  /** Names of NPCs the character has been introduced to. */
  met?: string[];
  /** Rooms visited (for the map), capped. */
  seen?: string[];
}

export type Target = { kind: 'mob'; uid: number } | { kind: 'player'; id: string };

export interface PendingOffer {
  fromId: string;
  fromName: string;
  /** Instance id on offer, or 0 for a duel/party invitation. */
  instId: number;
  qty: number;
  price: number;
  kind: 'item' | 'duel' | 'party';
  wager?: number;
  expires: number;
}

export interface DuelState {
  opponentId: string;
  wager: number;
  startsAt: number;
  /** Health at or below which this fighter is beaten (set when the bout begins). */
  floor?: number;
  active: boolean;
}

export type Stance = 'aggressive' | 'balanced' | 'defensive';
export type Pose = 'standing' | 'sitting' | 'kneeling' | 'resting' | 'sleeping';

export class Player {
  conn: Conn | null = null;
  isAdmin = false;

  // ── persistent ──
  background = 'deckhand';
  roomId: Id = '';
  bindRoom: Id | null = null;
  level = 1;
  xp = 0;
  attrPoints = 0;
  attrs: Record<AttrKey, number> = {
    strength: 10, agility: 10, endurance: 10, intellect: 10, perception: 10, presence: 10, willpower: 10,
  };
  hp = 100;
  sp = 100;
  fp = 50;
  coins = 0;
  bank = 0;
  title: string | null = null;
  data: CharData = {};
  playSeconds = 0;
  skills = new Map<Id, SkillState>();
  flags = new Map<string, string | number>();
  quests = new Map<Id, QuestState>();
  rep = new Map<Id, number>();
  npc = new Map<Id, NpcMemory>();
  journal = new Map<string, string>();
  recipes = new Set<Id>();
  ignores = new Set<string>();
  statuses = new Map<string, StatusState>();

  // ── runtime ──
  target: Target | null = null;
  /** Which hand the character favours: a weapon in the other is harder to land. */
  handed: 'right' | 'left' = 'right';
  nextAttackAt = 0;
  stance: Stance = 'balanced';
  aiming = false;
  /** Opening strike from hiding does extra damage. */
  ambush = false;
  busyUntil = 0;
  pose: Pose = 'standing';
  hidden = false;
  /** Real ms until which the player lies unconscious (0 = up and about). */
  downedUntil = 0;
  partyId: string | null = null;
  following: string | null = null;
  convo: { npcId: Id; until: number } | null = null;
  lastTellFrom: string | null = null;
  offer: PendingOffer | null = null;
  duel: DuelState | null = null;
  /** Opaque per-system session state (fishing line in the water, a board game in play, a dive). */
  session: Record<string, unknown> = {};
  timers = new Set<NodeJS.Timeout>();
  chatTimes: number[] = [];
  aiTimes: number[] = [];
  loginAt = Date.now();
  lastSaveAt = Date.now();
  lastCombatAt = 0;
  dirty = false;
  /** Set while a quest turn-in is waiting for a reward choice. */
  pendingChoice: { questId: Id; npcId: Id } | null = null;

  constructor(public id: string, public accountId: string, public name: string) {}

  get inCombat(): boolean {
    return this.target !== null || Date.now() - this.lastCombatAt < 6000;
  }
  get isDown(): boolean {
    return this.downedUntil > 0;
  }
  send(type: MessageType, content: string, data?: unknown): void {
    if (!this.conn) return;
    try { this.conn.send(data === undefined ? { type, content } : { type, content, data }); } catch { /* socket gone */ }
  }
  /** Schedule something for later; cancelled automatically when the player leaves the game. */
  later(ms: number, fn: () => void): NodeJS.Timeout {
    const t = setTimeout(() => {
      this.timers.delete(t);
      if (players.get(this.id) !== this) return;
      try { fn(); } catch (e) { console.error('[timer]', e); }
    }, ms);
    this.timers.add(t);
    return t;
  }
  cancelTimers(): void {
    for (const t of this.timers) clearTimeout(t);
    this.timers.clear();
  }
}

export interface Mob {
  uid: number;
  def: CreatureDef;
  roomId: Id;
  hp: number;
  maxHp: number;
  targetId: string | null;
  /** Damage dealt by each player (for credit). */
  threat: Map<string, number>;
  nextAttackAt: number;
  /** "roomId#index" of the spawn entry that produced it, or null for summoned/event creatures. */
  spawnKey: string | null;
  /** When it first noticed each player (aggression delay / territorial warnings). */
  noticed: Map<string, number>;
  stunnedUntil: number;
  /** Database id of the event that spawned it, if any. */
  eventId: number | null;
  lastPlayerAt: number;
  /** Status-like damage over time: [damage per tick, ticks left]. */
  bleed: [number, number] | null;
  /** It tried to run and found no way out: it will not try again. */
  cornered?: boolean;
}

export interface Party {
  id: string;
  leaderId: string;
  members: Set<string>;
}

export const players = new Map<string, Player>();
const playersByName = new Map<string, Player>();
const roomPlayers = new Map<Id, Set<Player>>();

export const mobs = new Map<number, Mob>();
const roomMobs = new Map<Id, Set<Mob>>();
let nextMobUid = 1;

export const parties = new Map<string, Party>();

// ── Players ──

export function addPlayer(p: Player): void {
  players.set(p.id, p);
  playersByName.set(p.name.toLowerCase(), p);
  let set = roomPlayers.get(p.roomId);
  if (!set) { set = new Set(); roomPlayers.set(p.roomId, set); }
  set.add(p);
}

export function removePlayer(p: Player): void {
  players.delete(p.id);
  playersByName.delete(p.name.toLowerCase());
  roomPlayers.get(p.roomId)?.delete(p);
  p.cancelTimers();
}

export function setPlayerRoom(p: Player, roomId: Id): void {
  roomPlayers.get(p.roomId)?.delete(p);
  p.roomId = roomId;
  let set = roomPlayers.get(roomId);
  if (!set) { set = new Set(); roomPlayers.set(roomId, set); }
  set.add(p);
  p.dirty = true;
}

export function playersInRoom(roomId: Id): Player[] {
  const set = roomPlayers.get(roomId);
  return set ? [...set] : [];
}

export function findPlayerByName(name: string): Player | undefined {
  const key = name.trim().toLowerCase();
  if (!key) return undefined;
  const exact = playersByName.get(key);
  if (exact) return exact;
  const hits = [...playersByName.entries()].filter(([n]) => n.startsWith(key));
  return hits.length === 1 ? hits[0][1] : undefined;
}

export function occupiedRooms(): Id[] {
  const out: Id[] = [];
  for (const [id, set] of roomPlayers) if (set.size) out.push(id);
  return out;
}

// ── Creatures ──

export function addMob(def: CreatureDef, roomId: Id, spawnKey: string | null = null, eventId: number | null = null): Mob {
  const mob: Mob = {
    uid: nextMobUid++, def, roomId, hp: def.hp, maxHp: def.hp, targetId: null, threat: new Map(),
    nextAttackAt: 0, spawnKey, noticed: new Map(), stunnedUntil: 0, eventId, lastPlayerAt: Date.now(), bleed: null,
  };
  mobs.set(mob.uid, mob);
  let set = roomMobs.get(roomId);
  if (!set) { set = new Set(); roomMobs.set(roomId, set); }
  set.add(mob);
  return mob;
}

export function removeMob(mob: Mob): void {
  mobs.delete(mob.uid);
  roomMobs.get(mob.roomId)?.delete(mob);
}

export function moveMob(mob: Mob, roomId: Id): void {
  roomMobs.get(mob.roomId)?.delete(mob);
  mob.roomId = roomId;
  let set = roomMobs.get(roomId);
  if (!set) { set = new Set(); roomMobs.set(roomId, set); }
  set.add(mob);
}

export function mobsInRoom(roomId: Id): Mob[] {
  const set = roomMobs.get(roomId);
  return set ? [...set] : [];
}

// ── Messaging ──

type Except = Player | Player[] | null | undefined;
function excluded(p: Player, except: Except): boolean {
  if (!except) return false;
  return Array.isArray(except) ? except.includes(p) : except === p;
}

export function toRoom(roomId: Id, type: MessageType, content: string, except?: Except, data?: unknown): void {
  for (const p of roomPlayers.get(roomId) ?? []) {
    if (!excluded(p, except)) p.send(type, content, data);
  }
}

export function toAll(type: MessageType, content: string, except?: Except): void {
  for (const p of players.values()) if (!excluded(p, except)) p.send(type, content);
}

export function toRegion(regionId: Id, type: MessageType, content: string, except?: Except): void {
  for (const p of players.values()) {
    if (excluded(p, except)) continue;
    if (world.rooms.get(p.roomId)?.region === regionId) p.send(type, content);
  }
}

export function partyOf(p: Player): Party | undefined {
  return p.partyId ? parties.get(p.partyId) : undefined;
}

/** Party members (including the player) who are online and in the same room. */
export function partyHere(p: Player): Player[] {
  const party = partyOf(p);
  if (!party) return [p];
  const out: Player[] = [];
  for (const id of party.members) {
    const m = players.get(id);
    if (m && m.roomId === p.roomId && !m.isDown) out.push(m);
  }
  return out.includes(p) ? out : [p, ...out];
}

export function toParty(party: Party, type: MessageType, content: string, except?: Except): void {
  for (const id of party.members) {
    const m = players.get(id);
    if (m && !excluded(m, except)) m.send(type, content);
  }
}

/** Reset all live state (tests). */
export function resetState(): void {
  for (const p of players.values()) p.cancelTimers();
  players.clear(); playersByName.clear(); roomPlayers.clear();
  mobs.clear(); roomMobs.clear(); parties.clear();
}
