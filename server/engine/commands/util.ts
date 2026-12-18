import * as ch from '../character';
import * as combat from '../combat';
import * as items from '../items';
import * as npcs from '../npcs';
import { mobsInRoom, playersInRoom, type Mob, type Player } from '../state';
import { clamp, findMatch, parseTarget, type TargetSpec } from '../text';
import type { AttrKey, NpcDef } from '../types';
import { canSee } from './movement';

/** Shared helpers for the command modules: finding the things a player names. */

export function findNpc(p: Player, text: string): NpcDef | undefined {
  const spec = parseTarget(text);
  if (!spec.words.length) return undefined;
  return findMatch(spec, npcs.npcsInRoom(p.roomId), n => npcs.npcNames(n));
}

export function findMob(p: Player, text: string): Mob | undefined {
  const spec = parseTarget(text);
  const here = mobsInRoom(p.roomId);
  if (!spec.words.length) return undefined;
  return findMatch(spec, here, m => [m.def.name, ...(m.def.keywords ?? [])]);
}

export function findPlayerHere(p: Player, text: string, includeSelf = false): Player | undefined {
  const q = text.trim().toLowerCase();
  if (!q) return undefined;
  if (includeSelf && ['me', 'self', 'myself'].includes(q)) return p;
  const here = playersInRoom(p.roomId).filter(o => (includeSelf || o !== p) && (!o.hidden || o === p));
  return here.find(o => o.name.toLowerCase() === q) ?? here.find(o => o.name.toLowerCase().startsWith(q));
}

/** Items in the player's hands. */
export function findHeld(p: Player, spec: TargetSpec): items.Inst | undefined {
  return findMatch(spec, items.heldBy(p.id), i => items.matchNames(i));
}

/** Items worn. */
export function findWorn(p: Player, spec: TargetSpec): items.Inst | undefined {
  return findMatch(spec, items.wornBy(p.id), i => items.matchNames(i));
}

/** Everything in open containers the player wears or holds (one level). */
export function stowedItems(p: Player): items.Inst[] {
  const out: items.Inst[] = [];
  for (const c of items.ownedBy(p.id)) {
    if (c.def.container && items.isOpen(c)) out.push(...items.contentsOf(c));
  }
  return out;
}

/** Containers within reach: held, worn, on the ground, room fixtures, and the player's tent chest. */
export function reachableContainers(p: Player): items.Inst[] {
  // What you carry you can find by feel; what stands or lies about you, only with light to see it by.
  const here = canSee(p) ? visibleGround(p) : [];
  return [...items.heldBy(p.id), ...items.wornBy(p.id), ...here].filter(i => i.def.container && canUseFixture(p, i));
}

/** Personal containers (a tent chest) may only be used by their owner or the owner's party. */
export function canUseFixture(p: Player, inst: items.Inst): boolean {
  const owner = inst.state.owner;
  if (!owner || owner === p.id) return true;
  return !!p.partyId && [...(playersInRoom(p.roomId))].some(o => o.id === owner && o.partyId === p.partyId);
}

/** Fixtures the player can currently see (hidden ones must be found with SEARCH first). */
export function visibleFixtures(p: Player): items.Inst[] {
  return items.fixturesInRoom(p.roomId).filter(f => (!f.state.hidden || !!ch.getFlag(p, `found_${f.fixtureKey}`)) && canUseFixture(p, f));
}

export function visibleGround(p: Player): items.Inst[] {
  return [...items.looseInRoom(p.roomId), ...visibleFixtures(p)];
}

/** A check against a raw attribute rather than a skill (perception to spot things, strength to force them). */
export function attrCheck(p: Player, attr: AttrKey, difficulty: number, bonus = 0): boolean {
  const odds = clamp(50 + (ch.attr(p, attr) - 10) * 5 + bonus + ch.luck(p) / 2 - difficulty * 2.5, 5, 96);
  return Math.random() * 100 < odds;
}

/** Split "X in Y", "X from Y", "X on Y", "X to Y" into its two halves. */
export function splitOn(arg: string, preps: string[]): [string, string] | null {
  const lower = ` ${arg.toLowerCase()} `;
  for (const prep of preps) {
    const idx = lower.indexOf(` ${prep} `);
    if (idx >= 0) {
      const left = arg.slice(0, Math.max(0, idx)).trim();
      const right = arg.slice(idx + prep.length + 1).trim();
      if (left && right) return [left, right];
    }
  }
  return null;
}

export function conditionOf(pct: number): string {
  if (pct >= 100) return 'unhurt';
  if (pct >= 75) return 'lightly hurt';
  if (pct >= 50) return 'hurt';
  if (pct >= 25) return 'badly hurt';
  return 'near collapse';
}

export function mobLine(m: Mob): string {
  return combat.mobName(m, 'a');
}

export function notWhileFighting(p: Player): boolean {
  if (p.target) { p.send('error', 'Not while you are fighting!'); return true; }
  return false;
}
