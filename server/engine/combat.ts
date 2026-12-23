import db from '../db';
import * as ch from './character';
import { check } from './cond';
import { gameTime } from './clock';
import * as items from './items';
import {
  addMob, mobs, mobsInRoom, moveMob, occupiedRooms, partyHere, players, playersInRoom, removeMob, toRoom,
  type Mob, type Player,
} from './state';
import { STATUSES } from './statuses';
import { cap, chance, clamp, listJoin, money, pick, rand, weightedPick, withArticle } from './text';
import type { CreatureDef, DamageType, Id, ItemDef, RoomDef, SpawnDef, WeaponSpec } from './types';
import { exitOf, world } from './world';

/**
 * Combat: creature spawning and behaviour, attack resolution for players and creatures,
 * falling and recovering, duels and open player-versus-player fighting.
 */

/* eslint-disable @typescript-eslint/no-var-requires */
const questsMod = () => require('./quests') as typeof import('./quests');
const eventsMod = () => require('./events') as typeof import('./events');
const moveMod = () => require('./commands/movement') as typeof import('./commands/movement');
const vocMod = () => require('./vocations') as typeof import('./vocations');
const npcsMod = () => require('./npcs') as typeof import('./npcs');
/* eslint-enable @typescript-eslint/no-var-requires */

const UNARMED: WeaponSpec = { skill: 'unarmed', dmg: [1, 4], type: 'crush', speed: 2.4 };
const GUN_BUTT: WeaponSpec = { skill: 'clubs', dmg: [2, 6], type: 'crush', speed: 3 };

// ─────────────────────────────── Names ───────────────────────────────

export function mobName(mob: Mob | CreatureDef, art: 'a' | 'the' = 'the'): string {
  const def = 'def' in mob ? mob.def : mob;
  if (def.article === '') return def.name;
  return art === 'the' ? `the ${def.name}` : withArticle(def.name, def.article);
}

function mobDefense(def: CreatureDef): number {
  return def.defense ?? def.level * 2 + 4;
}
function mobAccuracy(def: CreatureDef): number {
  return def.accuracy ?? def.level * 2 + 6;
}
function mobArmor(def: CreatureDef): number {
  return def.armor ?? Math.floor(def.level * 0.3);
}

// ─────────────────────────────── Spawning ───────────────────────────────

const spawnTimers = new Map<string, number>();
const visited = new Set<Id>();

function spawnAllowed(room: RoomDef, s: SpawnDef): boolean {
  const def = world.creatures.get(s.creature);
  if (!def) return false;
  const t = gameTime();
  if (def.active === 'night' && t.timeOfDay !== 'night' && t.timeOfDay !== 'dusk') return false;
  if (def.active === 'day' && t.timeOfDay === 'night') return false;
  if (s.if) {
    // Spawn conditions concern the world (time, weather, events, world flags), so any occupant will do as context.
    const anyone = playersInRoom(room.id)[0];
    if (anyone && !check(s.if, { p: anyone })) return false;
  }
  return true;
}

export function spawnMob(creatureId: Id, roomId: Id, announce = false, spawnKey: string | null = null, eventId: number | null = null): Mob | null {
  const def = world.creatures.get(creatureId);
  if (!def || !world.rooms.has(roomId)) return null;
  const mob = addMob(def, roomId, spawnKey, eventId);
  if (announce) toRoom(roomId, 'text', def.arrive ?? `${cap(mobName(mob, 'a'))} appears.`);
  return mob;
}

/** Bring a room's creature population up to date. Called when players are present. */
export function ensureSpawns(roomId: Id): void {
  const room = world.rooms.get(roomId);
  if (!room?.spawns?.length) return;
  const now = Date.now();
  const first = !visited.has(roomId);
  visited.add(roomId);
  const here = mobsInRoom(roomId);
  room.spawns.forEach((s, idx) => {
    const key = `${roomId}#${idx}`;
    const alive = here.filter(m => m.spawnKey === key).length;
    if (alive >= s.max || !spawnAllowed(room, s)) return;
    const due = spawnTimers.get(key);
    if (first || due === undefined) {
      // The first time anyone comes here — or the first time this spawn's condition holds, as
      // when night falls on a place first seen by day — the creatures are simply there.
      const seen = !first && playersInRoom(roomId).length > 0;
      // A lair is never found empty by chance: its one slow-returning occupant is always at home.
      const sure = world.creatures.get(s.creature)?.behavior === 'boss' || (s.max === 1 && s.chance === undefined && s.respawn >= 900);
      for (let i = alive; i < s.max; i++) if (chance((s.chance ?? 1) * (sure ? 1 : 0.75))) spawnMob(s.creature, roomId, seen, key);
      spawnTimers.set(key, now + s.respawn * 1000);
      return;
    }
    if (now >= due) {
      spawnTimers.set(key, now + s.respawn * 1000);
      if (chance(s.chance ?? 1)) spawnMob(s.creature, roomId, playersInRoom(roomId).length > 0, key);
    }
  });
}

// ─────────────────────────────── Player combat numbers ───────────────────────────────

interface Wielded { spec: WeaponSpec; inst: items.Inst | null; note?: string }

/** The weapon a player fights with right now: the favoured hand's, else the other hand's. */
export function wielded(p: Player): Wielded {
  const a = items.inHand(p.id, p.handed === 'left' ? 'left_hand' : 'right_hand');
  const b = items.inHand(p.id, p.handed === 'left' ? 'right_hand' : 'left_hand');
  const inst = a?.def.weapon ? a : b?.def.weapon ? b : null;
  if (!inst || !inst.def.weapon) return { spec: UNARMED, inst: null };
  return asWielded(inst);
}

function asWielded(inst: items.Inst): Wielded {
  const spec = inst.def.weapon;
  if (!spec) return { spec: improvised(inst), inst, note: 'improvised' };
  if (spec.ranged?.firearm && !inst.state.loaded) return { spec: GUN_BUTT, inst, note: 'unloaded' };
  return { spec, inst };
}

/** Anything in hand will serve as a crude club: a hammer, a bottle, a salted fish. It serves badly. */
function improvised(inst: items.Inst): WeaponSpec {
  const heft = clamp(inst.def.weight, 0.2, 12);
  return { skill: 'clubs', dmg: [1, Math.max(2, Math.round(2 + heft * 0.7))], type: 'crush', speed: 2.6 + heft * 0.12, accuracy: -4 };
}

/** Which hand holds this; null if it is not in a hand at all. */
export function handOf(p: Player, inst: items.Inst): 'right' | 'left' | null {
  if (items.inHand(p.id, 'right_hand') === inst) return 'right';
  if (items.inHand(p.id, 'left_hand') === inst) return 'left';
  return null;
}

function shieldOf(p: Player): items.Inst | undefined {
  return items.heldBy(p.id).find(i => i.def.armor?.shield);
}

export function armorSoak(p: Player): number {
  let soak = 0;
  for (const i of items.wornBy(p.id)) {
    if (i.def.armor && !i.def.armor.shield) soak += i.def.armor.defense * (i.def.quality ? items.qualityFactor(i.state.q) : 1);
  }
  return Math.round(soak);
}

function armorResist(p: Player, type: DamageType): number {
  let r = 0;
  for (const i of items.wornBy(p.id)) r += i.def.armor?.resist?.[type] ?? 0;
  return clamp(r, 0, 0.6);
}

export function playerDefense(p: Player): number {
  const w = wielded(p);
  const shield = shieldOf(p);
  // A fighter leans on whichever they have practised more, parrying or keeping out of the way; the other only helps.
  const parrying = ch.skillRank(p, 'defense');
  const dodging = ch.skillRank(p, 'dodge');
  let d = Math.max(parrying, dodging) * 0.75 + Math.min(parrying, dodging) * 0.25 + ch.attr(p, 'agility') * 0.5;
  d += (w.spec.parry ?? 0) + (shield ? (shield.def.armor?.defense ?? 0) : 0) + ch.gearBonus(p, 'defense');
  d += p.stance === 'defensive' ? 5 : p.stance === 'aggressive' ? -4 : 0;
  d = ch.statusMod(p, 'defense', d);
  if (p.pose !== 'standing') d -= 6;
  if (items.carriedWeight(p.id) > ch.carryCap(p) * 0.8) d -= 3;
  return d;
}

export function playerAccuracy(p: Player, w: Wielded): number {
  let a = ch.skillRank(p, w.spec.skill) + ch.attr(p, 'agility') * 0.5 + ch.attr(p, 'perception') * 0.3;
  a += (w.spec.accuracy ?? 0) + (w.inst?.def.tier ?? 0);
  a = ch.statusMod(p, 'accuracy', a);
  if (p.aiming) a += 10;
  if (!moveMod().canSee(p)) a -= 8;
  return a;
}

/**
 * The chance out of 100 that a blow lands. Evenly matched, it is `even`; every point of advantage
 * counts, but less and less, so that no fighter is ever quite safe from a creature of their own
 * measure, nor quite helpless against one.
 */
export function hitChance(advantage: number, even = 50, lo = 6, hi = 95): number {
  const lean = Math.tanh(advantage / 35);
  return clamp(even + (lean >= 0 ? hi - even : even - lo) * lean, lo, hi);
}
const PLAYER_EVEN = 60;
const PLAYER_BEST = 96;
const PLAYER_WORST = 10;

/**
 * The share of a blow that worn armour turns. More armour always helps, each point a little less
 * than the last, and the stronger the attacker the less they are troubled by it.
 */
export function armourTurns(soak: number, attackerLevel: number): number {
  return soak <= 0 ? 0 : soak / (soak + 18 + 3 * attackerLevel);
}

function rollPlayerDamage(p: Player, w: Wielded): { dmg: number; crit: boolean } {
  let dmg = rand(w.spec.dmg[0], w.spec.dmg[1]);
  if (w.inst?.def.quality && w.spec !== GUN_BUTT) dmg *= items.qualityFactor(w.inst.state.q);
  if (w.spec.ranged?.firearm) dmg += 0;
  else if (w.spec.ranged) dmg += (ch.attr(p, 'agility') - 10) * 0.3;
  else dmg += (ch.attr(p, 'strength') - 10) * 0.4;
  dmg *= p.stance === 'aggressive' ? 1.2 : p.stance === 'defensive' ? 0.8 : 1;
  dmg = ch.statusMod(p, 'damage', dmg);
  if (p.sp <= 0) dmg *= 0.6;
  if (p.ambush) dmg *= 1.6;
  const crit = chance((4 + ch.attr(p, 'perception') * 0.4 + ch.skillRank(p, 'tactics') * 0.08 + ch.luck(p) / 3 + (p.aiming ? 10 : 0)) / 100);
  if (crit) dmg *= 1.6;
  return { dmg: Math.max(1, Math.round(dmg)), crit };
}

const VERBS: Record<DamageType, [string, string]> = {
  slash: ['slash', 'slashes'], pierce: ['stab', 'stabs'], crush: ['strike', 'strikes'], bite: ['bite', 'bites'],
  claw: ['claw', 'claws'], shot: ['shoot', 'shoots'], fire: ['burn', 'burns'], venom: ['sting', 'stings'],
};

/** Share of damage of a type that gets through a creature's natural resistance (above 1 if it is vulnerable). */
function mobResist(def: CreatureDef, type: DamageType): number {
  return clamp(1 - (def.resist?.[type] ?? 0), 0.1, 2);
}

/** "bite" → "bites", "slash" → "slashes". */
function thirdPerson(verb: string): string {
  return /(s|sh|ch|x|z)$/.test(verb) ? `${verb}es` : `${verb}s`;
}

function severity(dmg: number, maxHp: number): string {
  const f = dmg / Math.max(1, maxHp);
  if (f >= 0.35) return 'a devastating blow';
  if (f >= 0.2) return 'a heavy blow';
  if (f >= 0.1) return 'a solid hit';
  if (f >= 0.04) return 'a light hit';
  return 'a scratch';
}

// ─────────────────────────────── Starting and stopping fights ───────────────────────────────

export function canFightHere(room: RoomDef | undefined): string | null {
  if (!room) return 'You cannot fight here.';
  const flags = room.flags ?? [];
  if (flags.includes('sacred')) return 'This is holy ground. No blood may be shed here.';
  if (flags.includes('safe')) return 'There is no fighting here — the watch would be on you in a moment.';
  return null;
}

export function pvpAllowed(a: Player, b: Player): string | null {
  if (a.duel?.active && a.duel.opponentId === b.id) return null;
  const room = world.rooms.get(a.roomId);
  const flags = room?.flags ?? [];
  if (flags.includes('pvp')) return null;
  if (flags.includes('arena') && eventsMod().isEventActive('grand_melee')) return null;
  return `You cannot attack ${b.name} here. Challenge them to a DUEL, or settle it somewhere lawless.`;
}

/** Closing with a foe takes a moment — ten slow seconds for the clumsy, two for the quick and practised. */
export function engageDelayMs(p: Player): number {
  return clamp(10000 - (ch.attr(p, 'agility') - 8) * 700 - ch.skillRank(p, 'tactics') * 60, 2000, 10000);
}

/** Getting clear again takes a moment too, on the same legs. */
export function disengageDelayMs(p: Player): number {
  return clamp(8000 - (ch.attr(p, 'agility') - 8) * 550 - ch.skillRank(p, 'acrobatics') * 120, 2000, 8000);
}

export function engageMob(p: Player, mob: Mob): void {
  p.target = { kind: 'mob', uid: mob.uid };
  p.lastCombatAt = Date.now();
  if (p.pose !== 'standing') { p.pose = 'standing'; p.send('text', 'You scramble to your feet.'); }
  p.nextAttackAt = Math.max(p.nextAttackAt, Date.now() + engageDelayMs(p));
  sendCooldown(p);
  if (!mob.targetId) mob.targetId = p.id;
  if (!mob.threat.has(p.id)) mob.threat.set(p.id, 0);
  if (mob.nextAttackAt < Date.now()) mob.nextAttackAt = Date.now() + rand(3000, 6000);
  if (p.hidden) { p.hidden = false; p.ambush = true; }
}

export function engagePlayer(p: Player, other: Player): void {
  p.target = { kind: 'player', id: other.id };
  p.lastCombatAt = Date.now();
  if (p.pose !== 'standing') p.pose = 'standing';
  p.nextAttackAt = Math.max(p.nextAttackAt, Date.now() + engageDelayMs(p));
  sendCooldown(p);
  if (p.hidden) { p.hidden = false; p.ambush = true; }
  if (!other.target && !other.isDown) {
    other.target = { kind: 'player', id: p.id };
    other.lastCombatAt = Date.now();
    if (other.pose !== 'standing') other.pose = 'standing';
    other.nextAttackAt = Math.max(other.nextAttackAt, Date.now() + engageDelayMs(other));
    sendCooldown(other);
  }
}

export function stopFighting(p: Player): void {
  p.target = null;
  p.aiming = false;
  p.ambush = false;
}

// ─────────────────────────────── Player attacks ───────────────────────────────

/** Take ammunition for a ranged weapon from the quiver/pouch or the off hand. */
function takeAmmo(p: Player, tag: string): ItemDef | null {
  const found = items.carriedDeep(p.id).find(i => (i.def.tags ?? []).includes(tag));
  if (!found) return null;
  const def = found.def;
  items.setQty(found, found.qty - 1);
  return def;
}

export type StrikeKind = 'swing' | 'jab' | 'punch' | 'kick' | 'shoot' | 'auto';

/** Each manoeuvre trades blow weight against recovery time. */
const MOVES: Record<Exclude<StrikeKind, 'auto'>, { dmg: number; cd: number; acc: number }> = {
  swing: { dmg: 1, cd: 1, acc: 0 },
  jab: { dmg: 0.65, cd: 0.6, acc: 4 },
  punch: { dmg: 1, cd: 0.8, acc: 2 },
  kick: { dmg: 1.4, cd: 1.25, acc: -2 },
  shoot: { dmg: 1, cd: 1, acc: 0 },
};

/**
 * How long a blow takes to recover from: the manoeuvre, the weapon's heft against the arm swinging
 * it, and practice. Never more than half a minute, never less than a heartbeat and a half.
 */
export function strikeCooldownMs(p: Player, w: Wielded, kind: Exclude<StrikeKind, 'auto'>): number {
  const weight = w.inst?.def.weight ?? 0;
  const base = (w.spec.speed + weight * 0.25) * MOVES[kind].cd;
  // Skill is the great divider: an unskilled arm waits half a minute between blows with a middling
  // sword; a practised one, a few breaths. Heft slows the blow; agility and strength buy a little back.
  let secs = (6 + base * 6) * clamp(1 - ch.skillRank(p, w.spec.skill) / 110, 0.08, 1);
  secs *= 1 - (ch.attr(p, 'agility') - 10) * 0.012 - (ch.attr(p, 'strength') - 10) * (weight >= 4 ? 0.012 : 0.004);
  if (p.sp <= 0) secs *= 1.4;
  return Math.round(clamp(secs, 2.5, 30) * 1000);
}

/** Seconds until the player may strike again, or 0 if they are ready. */
export function cooldownLeft(p: Player): number {
  return Math.max(0, Math.ceil((p.nextAttackAt - Date.now()) / 1000));
}

/** Tell the client how long the recovery runs, so it can draw the countdown bar. */
export function sendCooldown(p: Player): void {
  const ms = p.nextAttackAt - Date.now();
  if (ms > 250) p.send('cooldown', '', { ms });
}

/**
 * One deliberate blow, struck because the player asked for it. `named` is a weapon the player
 * called for by name ("swing crab with dagger"); otherwise the favoured hand's weapon serves.
 * The harness's `auto` picks swing or shoot by what is wielded, as the old automatic rounds did.
 */
export function strike(p: Player, kindIn: StrikeKind, named?: items.Inst | null): void {
  const target = p.target;
  if (!target) return;
  const now = Date.now();
  if (now < p.busyUntil) { p.send('error', 'You are too busy to strike.'); return; }
  if (now < p.nextAttackAt) {
    if (kindIn !== 'auto') { p.send('text', `You are still recovering — ready to strike again in ${cooldownLeft(p)}s.`); sendCooldown(p); }
    return;
  }

  // What is struck with.
  let w = named ? asWielded(named) : wielded(p);
  let kind: Exclude<StrikeKind, 'auto'> = kindIn === 'auto' ? (w.spec.ranged && w.note !== 'unloaded' ? 'shoot' : 'swing') : kindIn;
  if (kind === 'punch' || kind === 'kick') w = { spec: UNARMED, inst: null };
  if (kind === 'shoot' && (!w.spec.ranged || w.note === 'unloaded')) {
    p.send('error', w.note === 'unloaded' ? `Your ${items.bareName(w.inst as items.Inst)} is not loaded. (LOAD it first.)` : 'You hold nothing to shoot with. (A bow, a blowpipe or a firelock.)');
    return;
  }
  if ((kind === 'swing' || kind === 'jab') && w.spec.ranged && !w.spec.ranged.firearm) {
    p.send('error', `${cap(items.bareName(w.inst as items.Inst))} is no weapon for that — SHOOT with it, or swing with your fists.`);
    return;
  }
  if (kind === 'jab' && !w.inst) kind = 'punch';
  const move = MOVES[kind];

  // The off hand is the weaker servant.
  const hand = w.inst ? handOf(p, w.inst) : null;
  const offHand = hand !== null && hand !== p.handed;

  // Resolve the target.
  let mob: Mob | undefined;
  let foe: Player | undefined;
  if (target.kind === 'mob') {
    mob = mobs.get(target.uid);
    if (!mob || mob.roomId !== p.roomId) { stopFighting(p); return; }
  } else {
    foe = players.get(target.id);
    if (!foe || foe.roomId !== p.roomId || foe.isDown) { stopFighting(p); return; }
    if (pvpAllowed(p, foe)) { stopFighting(p); return; }
  }

  let spec = w.spec;
  let ammoBonus = 0;
  if (w.note === 'unloaded' && w.inst) {
    if (!p.session.gunHint || now - (p.session.gunHint as number) > 20000) {
      p.session.gunHint = now;
      p.send('combat', `Your ${items.bareName(w.inst)} is not loaded — you swing it like a club. (LOAD it when you get a moment.)`);
    }
  }
  if (spec.twoHanded && w.inst) {
    const other = items.heldBy(p.id).find(i => i !== w.inst);
    if (other) {
      p.send('error', `You need both hands for the ${items.bareName(w.inst)} — put away the ${items.bareName(other)} first. (STOW or DROP it.)`);
      return;
    }
  }
  if (spec.ranged && !spec.ranged.firearm) {
    const ammo = takeAmmo(p, spec.ranged.ammo);
    if (!ammo) {
      const kind = world.itemsByTag.get(spec.ranged.ammo)?.[0];
      p.send('combat', `You reach for ${kind ? withArticle(kind.name, kind.article) : 'ammunition'} and find none!`);
      p.nextAttackAt = now + 3000;
      spec = UNARMED;
    } else {
      ammoBonus = ammo.ammo?.dmg ?? 0;
      // Half of spent arrows can be recovered from the ground.
      if (chance(0.5)) items.place(items.createItem(ammo.id, 1, { nowhere: true }), { room: p.roomId });
    }
  }
  // A blade in each hand strikes with both in the same breath, on one combined recovery.
  const offInst = !named && kind === 'swing' && w.inst && !spec.ranged && !spec.twoHanded
    ? items.heldBy(p.id).find(i => i !== w.inst && !!i.def.weapon && !i.def.weapon.twoHanded && !i.def.weapon.ranged)
    : undefined;

  p.nextAttackAt = now + strikeCooldownMs(p, { ...w, spec }, kind)
    + (offInst ? strikeCooldownMs(p, asWielded(offInst), kind) : 0);
  sendCooldown(p);
  p.lastCombatAt = now;
  p.sp = Math.max(0, p.sp - (spec.twoHanded || kind === 'kick' ? 3 : 2));

  let accuracy = playerAccuracy(p, { ...w, spec }) + move.acc;
  if (offHand) accuracy -= 8;

  // Firearms: flash in the pan?
  let fired = false;
  if (spec.ranged?.firearm && w.inst) {
    fired = true;
    const room = world.rooms.get(p.roomId);
    const wet = room && moveMod().isRaining(room) ? 0.25 : 0;
    const misfire = (spec.ranged.misfire ?? 0.06) + wet + (w.inst.state.foul ?? 0) * 0.03 - ch.skillRank(p, 'firearms') * 0.001;
    w.inst.state.loaded = false;
    w.inst.state.foul = (w.inst.state.foul ?? 0) + 1;
    items.saveState(w.inst);
    if (chance(clamp(misfire, 0.01, 0.7))) {
      p.send('combat', `You pull the trigger — *click* — the priming ${wet ? 'is damp and ' : ''}flashes in the pan. A misfire!`);
      toRoom(p.roomId, 'combat', `${p.name}'s ${items.bareName(w.inst)} misfires with a hiss.`, p);
      ch.gainSkill(p, 'firearms', 1, 10);
      p.aiming = false;
      return;
    }
    toRoom(p.roomId, 'combat', `**CRACK!** ${p.name}'s ${items.bareName(w.inst)} goes off in a cloud of white smoke.`, p);
  }

  // Anything that looses a missile "shoots", whatever kind of wound it makes.
  const shot = !!spec.ranged;
  const targetName = mob ? mobName(mob) : (foe as Player).name;
  const defense = mob ? mobDefense(mob.def) : playerDefense(foe as Player);
  const toHit = hitChance(accuracy - defense, PLAYER_EVEN, PLAYER_WORST, PLAYER_BEST);
  const typed = VERBS[spec.type][0];
  const verb = kind === 'swing' || kind === 'shoot' ? typed : kind;
  const weaponName = w.inst && spec !== UNARMED ? items.bareName(w.inst) : kind === 'kick' ? 'boot' : 'fists';
  const offNote = offHand ? ' (off hand)' : '';
  const level = mob ? mob.def.level : (foe as Player).level;

  if (rand(1, 100) > toHit) {
    p.send('combat', shot ? `Your shot goes wide of ${targetName}.` : `You ${kind === 'swing' && spec === UNARMED ? 'swing at' : `${verb} at`} ${targetName} and miss${offNote}.`);
    if (foe) foe.send('combat', `${p.name} ${fired ? 'fires at you and misses' : shot ? 'shoots at you and misses' : 'attacks you and misses'}.`);
    ch.gainSkill(p, spec.skill, 1, level * 2.5);
    if (foe) ch.gainSkill(foe, shieldOf(foe) || wielded(foe).spec.parry ? 'defense' : 'dodge', 2, p.level * 2.5);
    p.aiming = false; p.ambush = false;
    if (offInst) offhandBlow(p, offInst, mob, foe);
    sayRecovery(p);
    return;
  }

  const roll = rollPlayerDamage(p, { ...w, spec });
  let dmg = Math.max(1, Math.round(roll.dmg * move.dmg)) + ammoBonus;
  if (mob) {
    dmg = Math.max(1, Math.round((dmg - rand(0, mobArmor(mob.def))) * mobResist(mob.def, spec.type)));
  } else if (foe) {
    dmg = Math.max(1, Math.round(dmg * (1 - armourTurns(armorSoak(foe), p.level)) * (1 - armorResist(foe, spec.type))));
    // Player fights are gentler: nobody is cut down in two blows.
    dmg = Math.max(1, Math.round(dmg * 0.7));
  }
  const wasAmbush = p.ambush;
  p.aiming = false; p.ambush = false;
  ch.gainSkill(p, spec.skill, 3, level * 2.5);
  if (roll.crit || wasAmbush || p.stance !== 'balanced') ch.gainSkill(p, 'tactics', roll.crit ? 3 : 1, level * 2.5);

  const maxHp = mob ? mob.maxHp : ch.maxHp(foe as Player);
  const plain = severity(dmg, maxHp);
  const how = roll.crit && plain === 'a scratch' ? 'a light hit' : plain;
  const lead = wasAmbush ? 'Striking from hiding, you' : roll.crit ? '**A telling blow!** You' : 'You';
  p.send('combat', `${lead} ${shot ? 'shoot' : verb} ${targetName} with your ${weaponName} — ${how}${offNote}. (${dmg})`);

  if (mob) {
    woundMob(p, mob, dmg, spec.type, roll.crit);
  } else if (foe) {
    foe.send('hurt', `${p.name} ${shot ? 'shoots' : VERBS[spec.type][1]} you with ${w.inst && spec !== UNARMED ? `${p.name === foe.name ? 'a' : 'their'} ${weaponName}` : 'bare fists'} — ${how}. (${dmg})`);
    toRoom(p.roomId, 'combat', `${p.name} lands ${how} on ${foe.name}.`, [p, foe]);
    ch.gainSkill(foe, 'dodge', 1, p.level * 2.5);
    hurtPlayer(foe, dmg, p);
  }
  if (offInst) offhandBlow(p, offInst, mob, foe);
  sayRecovery(p);
}

/** The little italic line under each blow: how long until the next. */
function sayRecovery(p: Player): void {
  const secs = Math.ceil((p.nextAttackAt - Date.now()) / 1000);
  if (secs > 0) p.send('text', `*You recover for ${secs}s.*`);
}

/** The off hand's blow, struck in the same breath as the main hand's: one recovery covers both. */
function offhandBlow(p: Player, inst: items.Inst, mob: Mob | undefined, foe: Player | undefined): void {
  const spec = inst.def.weapon;
  if (!spec) return;
  if (mob && (!mobs.get(mob.uid) || mob.hp <= 0 || mob.roomId !== p.roomId)) return;
  if (foe && (foe.roomId !== p.roomId || foe.isDown)) return;
  const name = items.bareName(inst);
  const targetName = mob ? mobName(mob) : (foe as Player).name;
  const level = mob ? mob.def.level : (foe as Player).level;
  const accuracy = playerAccuracy(p, { spec, inst }) - 8;
  const defense = mob ? mobDefense(mob.def) : playerDefense(foe as Player);
  if (rand(1, 100) > hitChance(accuracy - defense, PLAYER_EVEN, PLAYER_WORST, PLAYER_BEST)) {
    p.send('combat', `Your ${name} cuts only air (off hand).`);
    ch.gainSkill(p, spec.skill, 1, level * 2.5);
    return;
  }
  const roll = rollPlayerDamage(p, { spec, inst });
  let dmg = Math.max(1, Math.round(roll.dmg * 0.8));
  if (mob) {
    dmg = Math.max(1, Math.round((dmg - rand(0, mobArmor(mob.def))) * mobResist(mob.def, spec.type)));
  } else if (foe) {
    dmg = Math.max(1, Math.round(dmg * (1 - armourTurns(armorSoak(foe), p.level)) * (1 - armorResist(foe, spec.type)) * 0.7));
  }
  const maxHp = mob ? mob.maxHp : ch.maxHp(foe as Player);
  p.send('combat', `You ${VERBS[spec.type][0]} ${targetName} with your ${name} — ${severity(dmg, maxHp)} (off hand). (${dmg})`);
  ch.gainSkill(p, spec.skill, 2, level * 2.5);
  if (mob) {
    woundMob(p, mob, dmg, spec.type, false);
  } else if (foe) {
    foe.send('hurt', `${p.name} ${VERBS[spec.type][1]} you with their ${name} — ${severity(dmg, maxHp)}. (${dmg})`);
    hurtPlayer(foe, dmg, p);
  }
}

/** A player's blow lands on a creature: threat, bleeding, stuns, death and flight. */
function woundMob(p: Player, mob: Mob, dmg: number, type: DamageType, crit: boolean): void {
  const now = Date.now();
  mob.hp -= dmg;
  mob.threat.set(p.id, (mob.threat.get(p.id) ?? 0) + dmg);
  const current = mob.targetId ? players.get(mob.targetId) : undefined;
  if (!current || current.roomId !== mob.roomId) mob.targetId = p.id;
  if (mob.nextAttackAt < now) mob.nextAttackAt = now + rand(2500, 5000);
  if (type === 'slash' && crit) mob.bleed = [Math.max(1, Math.round(dmg * 0.15)), 4];
  if (type === 'crush' && crit && mob.def.behavior !== 'boss') mob.stunnedUntil = now + 2500;
  if (mob.hp <= 0) { killMob(mob, p); return; }
  rallyPack(mob, p);
  // A badly hurt creature makes up its mind once: it runs for it, or it stands and fights the thing out.
  if (mob.def.flee && !mob.cornered && mob.hp / mob.maxHp <= mob.def.flee) {
    // Whichever it chooses, it has chosen: a creature that ran and is caught again fights it out.
    if (chance(0.3)) mobFlee(mob);
    mob.cornered = true;
  }
  else if (mob.def.behavior === 'skittish' && chance(0.6)) mobFlee(mob);
}

/** Hurl a throwing weapon at a creature or (where fighting is allowed) another player. It lands on the ground afterwards. */
export function throwWeapon(p: Player, inst: items.Inst, mob: Mob | undefined, foe: Player | undefined): void {
  const spec = inst.def.weapon;
  if (!spec || (!mob && !foe)) return;
  const now = Date.now();
  const quality = inst.def.quality ? items.qualityFactor(inst.state.q) : 1;
  const name = items.bareName(inst);
  items.place(items.splitOff(inst, 1), { room: p.roomId });

  if (mob) engageMob(p, mob); else if (foe) engagePlayer(p, foe);
  const wasAmbush = p.ambush;
  const wasAiming = p.aiming;
  p.aiming = false; p.ambush = false;
  p.nextAttackAt = now + 2200;
  sendCooldown(p);
  p.lastCombatAt = now;
  p.sp = Math.max(0, p.sp - 3);

  const targetName = mob ? mobName(mob) : (foe as Player).name;
  const level = mob ? mob.def.level : (foe as Player).level;
  let accuracy = ch.skillRank(p, 'throwing') + ch.attr(p, 'agility') * 0.5 + ch.attr(p, 'perception') * 0.3 + (spec.accuracy ?? 0);
  accuracy = ch.statusMod(p, 'accuracy', accuracy) + (wasAiming ? 10 : 0) - (moveMod().canSee(p) ? 0 : 8);
  const defense = mob ? mobDefense(mob.def) : playerDefense(foe as Player);
  toRoom(p.roomId, 'combat', `${p.name} hurls ${withArticle(name)} at ${targetName}.`, p);

  if (rand(1, 100) > hitChance(accuracy - defense, PLAYER_EVEN, PLAYER_WORST, PLAYER_BEST)) {
    p.send('combat', `You hurl your ${name} at ${targetName} — it flies wide and clatters to the ground.`);
    if (foe) foe.send('combat', `${p.name}'s ${name} whistles past you.`);
    ch.gainSkill(p, 'throwing', 1, level * 2.5);
    return;
  }
  let dmg = rand(spec.dmg[0], spec.dmg[1]) * 1.2 * quality + (ch.attr(p, 'strength') - 10) * 0.4;
  dmg = ch.statusMod(p, 'damage', dmg) * (wasAmbush ? 1.6 : 1);
  const crit = chance((4 + ch.attr(p, 'perception') * 0.4 + ch.luck(p) / 3 + (wasAiming ? 10 : 0)) / 100);
  if (crit) dmg *= 1.6;
  ch.gainSkill(p, 'throwing', 3, level * 2.5);
  if (mob) {
    dmg = Math.max(1, Math.round((dmg - rand(0, mobArmor(mob.def))) * mobResist(mob.def, spec.type)));
    p.send('combat', `${crit ? '**A telling throw!** Your' : 'Your'} ${name} strikes ${targetName} — ${severity(dmg, mob.maxHp)}. (${dmg})`);
    woundMob(p, mob, dmg, spec.type, crit);
  } else if (foe) {
    dmg = Math.max(1, Math.round(dmg * (1 - armourTurns(armorSoak(foe), p.level)) * (1 - armorResist(foe, spec.type)) * 0.7));
    const how = severity(dmg, ch.maxHp(foe));
    p.send('combat', `Your ${name} strikes ${targetName} — ${how}. (${dmg})`);
    foe.send('hurt', `${p.name}'s thrown ${name} strikes you — ${how}. (${dmg})`);
    hurtPlayer(foe, dmg, p);
  }
}

function rallyPack(mob: Mob, p: Player): void {
  if (mob.def.behavior !== 'pack') return;
  for (const other of mobsInRoom(mob.roomId)) {
    if (other !== mob && other.def.id === mob.def.id && !other.targetId) {
      other.targetId = p.id;
      other.nextAttackAt = Date.now() + rand(1000, 2500);
    }
  }
}

/** A creature runs for it: out of a fight, or (startled) at the mere sight of someone. Hunters can follow the way it went. */
function mobFlee(mob: Mob, startled = false): void {
  const room = world.rooms.get(mob.roomId);
  if (!room) return;
  // Never by a hidden or guarded way: a fleeing beast must not give away a secret door, nor run into a lair.
  const ways = Object.keys(room.exits ?? {}).map(dir => ({ dir, exit: exitOf(room, dir) }))
    .filter(w => !!w.exit && !w.exit.hidden && !w.exit.if)
    .map(w => ({ dir: w.dir, to: world.rooms.get(w.exit?.to ?? '') }))
    .filter((w): w is { dir: string; to: RoomDef } => !!w.to && w.to.region === room.region && !(w.to.flags ?? []).some(f => f === 'safe' || f === 'indoors' || f === 'sacred'));
  if (!ways.length && !startled) {
    // Nowhere to run: a cornered creature turns at bay and fights it out.
    if (!mob.cornered) {
      mob.cornered = true;
      toRoom(mob.roomId, 'combat', `${cap(mobName(mob))} looks about for a way out, finds none, and turns at bay.`);
    }
    return;
  }
  for (const pl of playersInRoom(mob.roomId)) {
    if (pl.target?.kind === 'mob' && pl.target.uid === mob.uid) stopFighting(pl);
  }
  if (!ways.length) {
    toRoom(mob.roomId, 'combat', `${cap(mobName(mob))} startles and is gone into cover.`);
    removeMob(mob);
    return;
  }
  const way = pick(ways);
  const dest = way.to;
  const off = way.dir === 'up' ? 'upward' : way.dir === 'down' ? 'downward' : `to the ${way.dir}`;
  toRoom(mob.roomId, startled ? 'text' : 'combat', startled ? `${cap(mobName(mob))} startles and bolts away ${off}.` : `${cap(mobName(mob))} breaks off and flees ${off}!`);
  moveMob(mob, dest.id);
  mob.targetId = null;
  mob.noticed.clear();
  toRoom(dest.id, 'text', `${cap(mobName(mob, 'a'))} bursts into view, wild-eyed.`);
}

// ─────────────────────────────── Creature death ───────────────────────────────

function killMob(mob: Mob, killer: Player): void {
  const def = mob.def;
  const roomId = mob.roomId;
  removeMob(mob);
  const person = (def.tags ?? []).includes('human');
  toRoom(roomId, 'combat', `**${def.death ?? (person ? `${cap(mobName(mob))} has had enough, breaks away beaten and is gone.` : `${cap(mobName(mob))} collapses and lies still.`)}**`);

  // Everyone who fought, plus their party members in the room, shares the credit.
  const credit = new Set<Player>();
  for (const id of mob.threat.keys()) {
    const pl = players.get(id);
    if (pl && pl.roomId === roomId) for (const m of partyHere(pl)) credit.add(m);
  }
  credit.add(killer);
  for (const pl of playersInRoom(roomId)) {
    if (pl.target?.kind === 'mob' && pl.target.uid === mob.uid) stopFighting(pl);
  }

  const n = credit.size;
  const coins = def.coins ? rand(def.coins[0], def.coins[1]) : 0;
  for (const pl of credit) {
    const gap = pl.level - def.level;
    const scale = gap > 12 ? 0.05 : gap > 7 ? 0.3 : gap > 4 ? 0.7 : gap < -3 ? 1.2 : 1;
    ch.gainXp(pl, Math.max(1, Math.round((def.xp * scale * (1 + 0.15 * (n - 1))) / n)));
    const kills = (pl.data.kills ??= {});
    kills[def.id] = (kills[def.id] ?? 0) + 1;
    pl.dirty = true;
    questsMod().questEvent(pl, 'kill', def.id, 1, { tags: def.tags });
    eventsMod().scoreEvent(pl, 'kill', def.id, 1, def.tags);
    for (const [faction, amount] of def.rep ?? []) ch.changeRep(pl, faction, amount, true);
    if (coins > 0) {
      const share = Math.max(1, Math.floor(coins / n));
      ch.addCoins(pl, share);
      pl.send('loot', `You find ${money(share)}.`);
    }
  }

  const drops = items.rollLoot(def.loot ?? [], 0, undefined, ch.luck(killer));
  // People are beaten, not butchered: no body is left, but what they carried falls where they stood —
  // and a chest, box or trunk among it falls locked, a job for a lockpick.
  if (!def.nocorpse && !person && world.items.has('carcass')) {
    items.createItem('carcass', 1, { room: roomId }, {
      creature: def.id, name: `dead ${def.name}`,
      desc: `The remains of ${withArticle(def.name, def.article)}. (SEARCH it for anything worth taking${def.skin?.length ? '; with a skinning knife, a hunter could make use of it — SKIN CARCASS' : ''}.)`,
      loot: drops,
    });
  } else {
    const names: string[] = [];
    for (const d of drops) {
      const idef = world.items.get(d.item);
      if (!idef) continue;
      const state = items.freshState(idef);
      if (person && idef.container && /chest|strongbox|trunk|coffer|casket|lacquer/i.test(`${idef.id} ${idef.name}`)) {
        state.open = false; state.locked = true;
        state.pick = Math.max(15, Math.min(60, 15 + def.level * 2));
      }
      const inst = items.place(items.createItem(d.item, d.qty, { nowhere: true }, state), { room: roomId });
      names.push(items.nameOf(inst, { qty: d.qty, notes: true }));
    }
    if (names.length) toRoom(roomId, 'loot', person ? `Left behind: ${listJoin(names)}.` : `It leaves behind ${listJoin(names)}.`);
  }
  if (def.behavior === 'boss') {
    const who = [...credit].map(c => c.name).join(', ');
    toRoom(mob.roomId, 'event', `**${cap(mobName(mob))} has been brought down by ${who}!**`);
    ch.logDeed('boss', `${who} brought down ${mobName(mob)}.`);
  }
}

// ─────────────────────────────── Creature attacks ───────────────────────────────

/** A creature's hit line as its victim reads it: "{target}" is "you", "{target}’s guard" and "the guard of {target}" are "your guard". */
export function attackLine(msg: string, creature: string): string {
  return msg.replace('{creature}', creature)
    .replace(/\{target\}[’']s/g, 'your')
    .replace(/\bthe (\w+) of \{target\}/g, 'your $1')
    .replace(/\{target\}/g, 'you');
}

function mobAttack(mob: Mob, p: Player): void {
  const def = mob.def;
  const now = Date.now();
  // Creatures keep the same measured pace as the people they fight: a blow every dozen seconds or so.
  mob.nextAttackAt = now + (def.speed ?? 3) * 4000 + rand(-1000, 1000);
  const attack = def.attacks?.length ? weightedPick(def.attacks, a => a.weight ?? 1) : undefined;
  const dmgRange = attack?.dmg ?? def.attack;
  const type = attack?.type ?? def.damageType ?? 'bite';
  // A bird with no attack of its own named has a beak, not teeth.
  const beak = !attack && type === 'bite' && (def.tags ?? []).includes('bird');
  const verb = beak ? 'pecks you' : !attack ? `${VERBS[type][1]} you` : attack.name.includes(' ') ? `catches you with ${withArticle(attack.name)}` : `${thirdPerson(attack.name)} you`;
  const toHit = hitChance(mobAccuracy(def) - playerDefense(p));
  p.lastCombatAt = now;
  if (!p.target && !p.isDown && p.pose !== 'sleeping') {
    // Fight back unless the player has chosen otherwise.
    engageMob(p, mob);
  } else if (p.pose === 'sleeping') {
    p.pose = 'standing';
    p.send('combat', 'You are jolted awake!');
    engageMob(p, mob);
  }
  const defSkill = shieldOf(p) || wielded(p).spec.parry ? 'defense' : 'dodge';
  if (rand(1, 100) > toHit) {
    p.send('combat', attack ? `${cap(mobName(mob))} misses you with ${withArticle(attack.name)}.` : `${cap(mobName(mob))} lunges at you and misses.`);
    // Keeping a creature off teaches as much as landing a blow on it does.
    ch.gainSkill(p, defSkill, 3, def.level * 2.5);
    return;
  }
  let dmg = rand(dmgRange[0], dmgRange[1]);
  dmg = Math.max(1, Math.round(dmg * (1 - armourTurns(armorSoak(p), def.level)) * (1 - armorResist(p, type))));
  const how = severity(dmg, ch.maxHp(p));
  const line = attack?.msg
    ? attackLine(attack.msg, cap(mobName(mob)))
    : `${cap(mobName(mob))} ${verb}`;
  p.send('hurt', `${line} — ${how}. (${dmg})`);
  ch.gainSkill(p, defSkill, 2, def.level * 2.5);
  if (attack?.status && chance(attack.status[2])) ch.addStatus(p, attack.status[0], attack.status[1]);
  hurtPlayer(p, dmg, null, mob);
}

// ─────────────────────────────── Harm, falling and recovering ───────────────────────────────

/** Apply damage to a player from another player, a creature, or the world. */
export function hurtPlayer(p: Player, dmg: number, by: Player | null, mob?: Mob): void {
  if (p.isDown) return;
  p.hp -= dmg;
  p.dirty = true;
  if (p.pose === 'sleeping' || p.pose === 'resting') p.pose = 'standing';

  // Duels stop when one fighter is plainly beaten: nobody is truly struck down.
  if (by && p.duel?.active && p.duel.opponentId === by.id && p.hp <= (p.duel.floor ?? 0)) {
    p.hp = Math.max(1, p.hp);
    endDuel(by, p, 'won');
    return;
  }
  if (p.hp > 0) return;
  downPlayer(p, by, mob);
}

export function downPlayer(p: Player, by: Player | null, mob?: Mob): void {
  p.hp = 0;
  p.downedUntil = Date.now() + 45000;
  stopFighting(p);
  p.hidden = false;
  p.session = {};
  if (p.duel) cancelDuel(p, `${p.name} can fight no more.`);
  p.send('hurt', '**The world tilts and goes dark. You fall senseless to the ground.**\nA companion could TEND you; otherwise you will be carried to safety shortly. (RELEASE to go now.)');
  toRoom(p.roomId, 'combat', `**${p.name} crumples to the ground, senseless!**`, p);
  for (const m of mobsInRoom(p.roomId)) {
    if (m.targetId === p.id) { m.targetId = null; m.threat.delete(p.id); }
  }
  for (const o of playersInRoom(p.roomId)) {
    if (o.target?.kind === 'player' && o.target.id === p.id) stopFighting(o);
  }
  if (by && by !== p) {
    // On lawless ground the victor helps themselves to a little of the loser's purse; a bout on the sand of an arena is only sport.
    const lawless = (world.rooms.get(p.roomId)?.flags ?? []).includes('pvp');
    const taken = lawless ? Math.min(Math.floor(p.coins * 0.1), p.level * 36) : 0;
    if (taken > 0) {
      ch.addCoins(p, -taken); ch.addCoins(by, taken);
      by.send('loot', `You take ${money(taken)} from ${p.name}'s purse.`);
    }
    ch.bump(by, 'pvp_wins');
    eventsMod().scoreEvent(by, 'win', 'pvp', 1);
    ch.logDeed('pvp', `${by.name} struck down ${p.name}.`);
  } else if (mob) {
    ch.bump(p, 'falls');
  }
  p.session.downBy = by ? 'player' : 'world';
}

/** Wake at the nearest refuge. */
export function recover(p: Player): void {
  if (!p.isDown) return;
  const here = world.rooms.get(p.roomId);
  const region = here ? world.regions.get(here.region) : undefined;
  const dest = (p.bindRoom && world.rooms.has(p.bindRoom) ? p.bindRoom : undefined)
    ?? (region?.infirmary && world.rooms.has(region.infirmary) ? region.infirmary : undefined)
    ?? world.startRoom;
  const byPlayer = p.session.downBy === 'player';
  p.downedUntil = 0;
  p.session = {};
  p.hp = Math.round(ch.maxHp(p) * 0.3);
  p.sp = Math.round(ch.maxSp(p) * 0.5);
  toRoom(p.roomId, 'text', `Bearers lift ${p.name} onto a litter and carry them away.`, p);
  let note = '';
  if (!byPlayer) {
    const lost = Math.min(Math.floor(p.coins * 0.05), p.level * 24);
    if (lost > 0) { ch.addCoins(p, -lost); note = ` Your purse is lighter by ${money(lost)} — the bearers' fee, no doubt.`; }
  }
  moveMod().relocate(p, dest, `You wake on a rope cot, bruised and aching, with no clear memory of how you got here.${note}`);
  ch.addStatus(p, 'weakened', 180);
  ch.savePlayer(p);
}

/** Bring a fallen player round where they lie. */
export function revive(p: Player, by: Player, fraction: number): void {
  p.downedUntil = 0;
  p.session = {};
  p.hp = Math.max(1, Math.round(ch.maxHp(p) * fraction));
  p.send('combat', `**${by.name} brings you round. You sit up, dizzy but alive.**`);
  toRoom(p.roomId, 'text', `${p.name} stirs and sits up.`, p);
  ch.addStatus(p, 'weakened', 90, 1, true);
}

// ─────────────────────────────── Duels ───────────────────────────────

const BASE_RATING = 1000;

export function startDuel(a: Player, b: Player, wager: number): void {
  const startsAt = Date.now() + 5000;
  a.duel = { opponentId: b.id, wager, startsAt, active: false };
  b.duel = { opponentId: a.id, wager, startsAt, active: false };
  if (wager > 0) { ch.addCoins(a, -wager); ch.addCoins(b, -wager); }
  toRoom(a.roomId, 'combat', `**${a.name} and ${b.name} square off for a duel${wager ? ` — ${money(wager)} a side` : ''}!** It begins in five seconds.`);
}

/** The five seconds are up: the bout begins (called from the combat tick, so it survives anything a timer would not). */
function beginDuel(a: Player): void {
  const b = a.duel ? players.get(a.duel.opponentId) : undefined;
  if (!a.duel || !b?.duel || b.duel.opponentId !== a.id) { cancelDuel(a, 'The duel is off.'); return; }
  if (a.roomId !== b.roomId || a.isDown || b.isDown) { cancelDuel(a, 'The duel is off.'); return; }
  a.duel.active = true; b.duel.active = true;
  // A bout is to the point where one fighter plainly has the better of it, not to the last drop of blood.
  for (const f of [a, b]) if (f.duel) f.duel.floor = Math.max(1, Math.round(f.hp - ch.maxHp(f) * 0.4));
  toRoom(a.roomId, 'combat', '**Fight!**');
  engagePlayer(a, b);
  engagePlayer(b, a);
}

function refund(p: Player): void {
  if (p.duel && p.duel.wager > 0) ch.addCoins(p, p.duel.wager);
}

export function cancelDuel(p: Player, reason: string): void {
  const other = p.duel ? players.get(p.duel.opponentId) : undefined;
  if (p.duel?.active && other) { endDuel(other, p, 'forfeit'); return; }
  refund(p);
  p.duel = null; stopFighting(p);
  p.send('combat', reason);
  if (other?.duel) { refund(other); other.duel = null; stopFighting(other); other.send('combat', reason); }
}

export function endDuel(winner: Player, loser: Player, how: 'won' | 'forfeit' | 'yield'): void {
  const wager = winner.duel?.wager ?? 0;
  winner.duel = null; loser.duel = null;
  stopFighting(winner); stopFighting(loser);
  const ra = winner.data.rating ?? BASE_RATING;
  const rb = loser.data.rating ?? BASE_RATING;
  const expected = 1 / (1 + Math.pow(10, (rb - ra) / 400));
  const delta = Math.max(1, Math.round(24 * (1 - expected)));
  winner.data.rating = ra + delta; loser.data.rating = Math.max(100, rb - delta);
  winner.data.duelsWon = (winner.data.duelsWon ?? 0) + 1;
  loser.data.duelsLost = (loser.data.duelsLost ?? 0) + 1;
  winner.dirty = true; loser.dirty = true;
  if (wager > 0) ch.addCoins(winner, wager * 2);
  const verb = how === 'yield' ? `${loser.name} yields` : how === 'forfeit' ? `${loser.name} forfeits` : `${loser.name} is beaten`;
  toRoom(winner.roomId, 'combat', `**${verb} — ${winner.name} wins the duel${wager ? ` and takes the ${money(wager * 2)} stake` : ''}!**`);
  if (loser.roomId !== winner.roomId) loser.send('combat', `You forfeit the duel to ${winner.name}.`);
  eventsMod().setRecord(winner, 'duel_rating', winner.data.rating, `${winner.data.duelsWon} won`, 'set');
  eventsMod().setRecord(loser, 'duel_rating', loser.data.rating, `${loser.data.duelsWon ?? 0} won`, 'set');
  questsMod().questEvent(winner, 'win', 'duel', 1);
  eventsMod().scoreEvent(winner, 'win', 'duel', 1);
  ch.gainXp(winner, 20 + loser.level * 4);
  ch.savePlayer(winner); ch.savePlayer(loser);
}

// ─────────────────────────────── Ticks ───────────────────────────────

function fireKeepsBeastsOff(roomId: Id, def: CreatureDef): boolean {
  return (def.tags ?? []).includes('beast') && vocMod().hasFire(roomId);
}

/**
 * The harness's stand-in for a player at the keys: one standard blow whenever ready. The game
 * itself never swings for a player — every blow is typed (SWING, JAB, PUNCH, KICK, SHOOT).
 */
export function autoStrike(p: Player): void {
  if (!p.target || p.isDown) return;
  if (p.duel && !p.duel.active && p.target.kind === 'player') return;
  const now = Date.now();
  if (now >= p.nextAttackAt && now >= p.busyUntil) strike(p, 'auto');
}

/** Runs twice a second: duels starting, stale targets, creature behaviour. The players' own blows are typed. */
export function combatTick(): void {
  const now = Date.now();
  for (const p of [...players.values()]) {
    if (p.duel && !p.duel.active && now >= p.duel.startsAt) beginDuel(p);
  }
  // A target that has died, fled or left the room no longer holds the player in the fight.
  for (const p of players.values()) {
    if (!p.target || p.isDown) continue;
    if (p.target.kind === 'mob') {
      const m = mobs.get(p.target.uid);
      if (!m || m.roomId !== p.roomId) stopFighting(p);
    } else {
      const foe = players.get(p.target.id);
      if (!foe || foe.roomId !== p.roomId || foe.isDown) stopFighting(p);
    }
  }

  for (const roomId of occupiedRooms()) {
    const room = world.rooms.get(roomId);
    if (!room) continue;
    const here = mobsInRoom(roomId);
    if (!here.length) continue;
    const present = playersInRoom(roomId).filter(p => !p.isDown);
    for (const mob of here) {
      mob.lastPlayerAt = now;
      if (mob.stunnedUntil > now) continue;
      let target = mob.targetId ? players.get(mob.targetId) : undefined;
      if (target && (target.roomId !== roomId || target.isDown)) {
        mob.threat.delete(target.id);
        mob.targetId = null;
        target = undefined;
        // Turn on whoever else has hurt it.
        let best: Player | undefined; let most = -1;
        for (const [id, t] of mob.threat) {
          const pl = players.get(id);
          if (pl && pl.roomId === roomId && !pl.isDown && t > most) { best = pl; most = t; }
        }
        if (best) { mob.targetId = best.id; target = best; }
      }
      if (target) {
        if (now >= mob.nextAttackAt) mobAttack(mob, target);
        continue;
      }
      // Not fighting: notice and react to players according to temperament.
      const b = mob.def.behavior;
      if (b === 'passive') continue;
      // Wild things keep their distance where people are about their work; only the truly dangerous start a fight in company.
      if (b !== 'skittish' && b !== 'aggressive' && b !== 'boss' && npcsMod().npcsInRoom(roomId).length > 0) continue;
      for (const p of present) {
        if (p.hidden) continue;
        const first = mob.noticed.get(p.id);
        if (b === 'skittish') {
          // Shy game gives a newcomer a few moments; a practised hunter moves so as to be given rather more.
          if (first === undefined) mob.noticed.set(p.id, now);
          else if (now - first > 6000 + ch.skillRank(p, 'hunting') * 150) {
            mobFlee(mob, true);
            break;
          }
          continue;
        }
        if (fireKeepsBeastsOff(roomId, mob.def)) continue;
        if (b !== 'boss' && b !== 'pack' && p.level >= mob.def.level + 8) continue;
        if (first === undefined) {
          mob.noticed.set(p.id, now);
          const person = (mob.def.tags ?? []).includes('human');
          p.send('combat', b === 'territorial'
            ? `${cap(mobName(mob))} turns to face you, warning you off. ${person ? 'You will not be suffered here for long.' : 'It will not suffer you here for long.'}`
            : person ? `${cap(mobName(mob))} looks you over, and a hand goes to a weapon.` : `${cap(mobName(mob))} fixes its eyes on you.`);
          continue;
        }
        const patience = b === 'territorial' ? 20000 : 3500;
        if (now - first >= patience) {
          mob.targetId = p.id;
          mob.threat.set(p.id, mob.threat.get(p.id) ?? 0);
          mob.nextAttackAt = now + rand(1500, 3000);
          p.send('combat', `**${cap(mobName(mob))} attacks you!**`);
          toRoom(roomId, 'combat', `${cap(mobName(mob))} attacks ${p.name}!`, p);
          rallyPack(mob, p);
          break;
        }
      }
    }
  }
}

let regenCount = 0;

/** Runs every five seconds: recovery, status effects, spawns, the fallen. */
export function slowTick(): void {
  const now = Date.now();
  regenCount++;
  for (const p of players.values()) {
    if (p.isDown) {
      if (now >= p.downedUntil) recover(p);
      continue;
    }
    // Status effects.
    for (const [id, s] of [...p.statuses]) {
      const def = STATUSES[id];
      if (s.until <= now) {
        ch.removeStatus(p, id, true);
        if (def?.off) p.send('text', def.off);
        continue;
      }
      if (def?.tick?.hp) {
        const d = def.tick.hp * s.potency;
        if (d < 0) { p.hp += d; if (p.hp <= 0) { p.hp = 1; } } else p.hp = Math.min(ch.maxHp(p), p.hp + d);
      }
      if (def?.tick?.sp) p.sp = clamp(p.sp + def.tick.sp * s.potency, 0, ch.maxSp(p));
    }
    const mhp = ch.maxHp(p); const msp = ch.maxSp(p); const mfp = ch.maxFp(p);
    const fighting = p.target !== null || now - p.lastCombatAt < 8000;
    const poseMult = p.pose === 'sleeping' ? 6 : p.pose === 'resting' ? 3.5 : p.pose === 'sitting' ? 2 : 1;
    const regen = ch.statusMod(p, 'regen', 1) * poseMult * (vocMod().shelterBonus(p));
    if (!fighting && p.hp < mhp) p.hp = Math.min(mhp, p.hp + (1 + ch.attr(p, 'endurance') / 10) * regen);
    if (p.sp < msp) p.sp = Math.min(msp, p.sp + (3 + ch.attr(p, 'agility') / 5) * (fighting ? 0.4 : regen));
    if (p.fp < mfp) p.fp = Math.min(mfp, p.fp + (1 + ch.attr(p, 'willpower') / 10) * (fighting ? 0.3 : regen));
    if (p.hp > mhp) p.hp = mhp;
    if (p.sp > msp) p.sp = msp;
    if (p.fp > mfp) p.fp = mfp;
    if (p.pose === 'sleeping' && p.hp >= mhp && p.sp >= msp) {
      p.pose = 'standing';
      p.send('text', 'You wake, rested and whole.');
      ch.addStatus(p, 'rested', 1200);
    }
    ch.sendVitals(p);
    if (p.dirty && now - p.lastSaveAt > 20000) ch.savePlayer(p);
  }

  // Creatures: bleed, recover out of combat, drift away from empty rooms.
  for (const mob of [...mobs.values()]) {
    if (mob.bleed) {
      mob.hp -= mob.bleed[0];
      mob.bleed[1]--;
      if (mob.bleed[1] <= 0) mob.bleed = null;
      if (mob.hp <= 0) {
        const killer = [...mob.threat.keys()].map(id => players.get(id)).find((x): x is Player => !!x && x.roomId === mob.roomId);
        if (killer) killMob(mob, killer); else removeMob(mob);
        continue;
      }
    }
    if (!mob.targetId && mob.hp < mob.maxHp) mob.hp = Math.min(mob.maxHp, mob.hp + Math.ceil(mob.maxHp * 0.08));
    if (!mob.targetId && mob.threat.size && now - mob.lastPlayerAt > 30000) mob.threat.clear();
    if (now - mob.lastPlayerAt > 600000 && mob.eventId === null) removeMob(mob);
  }

  for (const roomId of occupiedRooms()) ensureSpawns(roomId);
}

// ─────────────────────────────── Records for admin / who ───────────────────────────────

/**
 * A sober estimate of a fight: the share of the player's present health that killing this creature
 * alone would cost, as they stand now (weapon in hand, armour on, skills as they are). Above 1, they lose.
 */
export function fightCost(p: Player, mob: Mob): number {
  const def = mob.def;
  const w = wielded(p);
  const spec = w.spec;
  const toHit = hitChance(playerAccuracy(p, w) - mobDefense(def), PLAYER_EVEN, PLAYER_WORST, PLAYER_BEST) / 100;
  let blow = (spec.dmg[0] + spec.dmg[1]) / 2;
  if (w.inst?.def.quality && spec !== GUN_BUTT) blow *= items.qualityFactor(w.inst.state.q);
  if (!spec.ranged) blow += (ch.attr(p, 'strength') - 10) * 0.4;
  else if (!spec.ranged.firearm) blow += (ch.attr(p, 'agility') - 10) * 0.3;
  blow = Math.max(1, (blow - mobArmor(def) / 2) * mobResist(def, spec.type));
  // A firearm has to be loaded again between shots.
  const swing = clamp(spec.speed * (1 - (ch.attr(p, 'agility') - 10) * 0.012), 1.2, 8) + (spec.ranged?.firearm ? 6 : 0);
  const seconds = mob.hp / Math.max(0.05, (blow * toHit) / swing);
  const bite = def.attacks?.length
    ? def.attacks.reduce((sum, a) => sum + ((a.dmg[0] + a.dmg[1]) / 2) * (a.weight ?? 1), 0) / def.attacks.reduce((sum, a) => sum + (a.weight ?? 1), 0)
    : (def.attack[0] + def.attack[1]) / 2;
  const landed = hitChance(mobAccuracy(def) - playerDefense(p)) / 100;
  const hurt = (bite * landed * (1 - armourTurns(armorSoak(p), def.level))) / ((def.speed ?? 3) * 4);
  return (hurt * seconds) / Math.max(1, p.hp);
}

export function considerText(p: Player, mob: Mob): string {
  const cost = fightCost(p, mob);
  const it = (mob.def.tags ?? []).includes('human') ? 'This one' : 'It';
  const odds = cost >= 2 ? `${it} would tear you apart.` : cost >= 1.1 ? `${it} would very likely be the end of you.` : cost >= 0.75 ? `${it} would be a desperate fight, and might go either way.`
    : cost >= 0.45 ? `${it} would be a hard fight: you should win, and be badly hurt doing it.` : cost >= 0.2 ? `${it} looks a fair match: you would win, and bleed for it.`
      : cost >= 0.07 ? 'You should have the better of it.' : `${it} is no threat to you.`;
  const mood = { passive: 'It is minding its own business.', skittish: 'It looks ready to bolt.', territorial: 'It is guarding its ground.',
    aggressive: 'It is plainly hostile.', pack: 'It hunts with its fellows.', boss: 'Something about it makes your skin prickle.' }[mob.def.behavior];
  const health = mob.hp >= mob.maxHp ? 'unhurt' : mob.hp > mob.maxHp * 0.6 ? 'lightly wounded' : mob.hp > mob.maxHp * 0.3 ? 'badly hurt' : 'near collapse';
  return `${cap(mobName(mob))} (level ${mob.def.level}, ${health}). ${odds} ${mood}${mob.def.protected ? ` ${mob.def.protected}` : ''}`;
}

export function chatLog(channel: string, p: Player, message: string): void {
  db.prepare('INSERT INTO chat_log (channel, character_id, character_name, message, room_id) VALUES (?, ?, ?, ?, ?)')
    .run(channel, p.id, p.name, message.slice(0, 500), p.roomId);
}
