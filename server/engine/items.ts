import db from '../db';
import { itemMatchesRef, world } from './world';
import { SLOT_CAPACITY, type FixtureDef, type HandSlot, type Id, type ItemDef, type LootEntry, type LootTableDef, type WearSlot } from './types';
import { chance, pluralize, rollRange, weightedPick, withArticle } from './text';

/**
 * Item instances: every physical object in the world.
 *
 * All instances are held in memory (indexed by owner, container and room) and written
 * through to SQLite on every change. An instance is in exactly one place:
 *   • carried by a character in a slot ("right_hand", "left_hand" or a wear slot),
 *   • inside another instance (a container), or
 *   • in a room (lying loose, or a fixture such as a chest or workbench).
 * Bank vault boxes are the one exception — they live "nowhere" and are reached through a banker.
 */

export interface InstState {
  open?: boolean;
  locked?: boolean;
  /** Key item id, and lockpicking difficulty. */
  key?: string;
  pick?: number;
  /** Quality 0–100. */
  q?: number;
  /** Weight in pounds (fish) and carats (gems). */
  lb?: number;
  ct?: number;
  /** Quality has been judged by an appraiser. */
  known?: boolean;
  lit?: boolean;
  /** Minutes of light left. */
  fuel?: number;
  loaded?: boolean;
  foul?: number;
  /** Gem set in a piece of jewelry: item id and quality. */
  gem?: string;
  gemQ?: number;
  /** Worth of the set stone when it went into the piece (size and polish included). */
  gemV?: number;
  polish?: number;
  /** Custom name / description (fixtures, crafted pieces). */
  name?: string;
  desc?: string;
  /** Character id of the owner of a personal container (vault box, tent chest). */
  owner?: string;
  /** Creature id for a carcass; skinned flag; what a SEARCH of the body yields; whether it has been gone over. */
  creature?: string;
  skinned?: boolean;
  loot?: { item: string; qty: number }[];
  searched?: boolean;
  /** Fixture bookkeeping. */
  stockedAt?: number;
  hidden?: number;
  /** Maker's name. */
  maker?: string;
  /** Capacity override for this one container (tent kit chests take their size from the tent). */
  cap?: number;
  /** Tied up as a bundle: the whole quantity moves, sells and packs as one lot, and never mixes with loose ones. */
  tied?: boolean;
  /** A pledge held by a pawnbroker: who holds it, what was lent on it, and the game day it falls forfeit. */
  pawnAt?: string;
  pawnLoan?: number;
  pawnDue?: number;
  [k: string]: unknown;
}

export interface Inst {
  id: number;
  defId: Id;
  def: ItemDef;
  qty: number;
  ownerId: string | null;
  slot: string | null;
  containerId: number | null;
  roomId: Id | null;
  state: InstState;
  fixtureKey: string | null;
  decayAt: number | null;
}

export type Loc =
  | { owner: string; slot: string }
  | { container: number }
  | { room: Id }
  | { nowhere: true };

interface Row {
  id: number; def_id: string; qty: number; owner_id: string | null; slot: string | null;
  container_id: number | null; room_id: string | null; state: string; fixture_key: string | null; decay_at: number | null;
}

const byId = new Map<number, Inst>();
const byOwner = new Map<string, Set<Inst>>();
const byContainer = new Map<number, Set<Inst>>();
const byRoom = new Map<Id, Set<Inst>>();
const byFixture = new Map<string, Inst>();

const EMPTY: Inst[] = [];

function index(inst: Inst): void {
  byId.set(inst.id, inst);
  if (inst.ownerId) addTo(byOwner, inst.ownerId, inst);
  if (inst.containerId != null) addTo(byContainer, inst.containerId, inst);
  if (inst.roomId) addTo(byRoom, inst.roomId, inst);
  if (inst.fixtureKey) byFixture.set(inst.fixtureKey, inst);
}
function unindex(inst: Inst): void {
  if (inst.ownerId) byOwner.get(inst.ownerId)?.delete(inst);
  if (inst.containerId != null) byContainer.get(inst.containerId)?.delete(inst);
  if (inst.roomId) byRoom.get(inst.roomId)?.delete(inst);
}
function addTo<K>(map: Map<K, Set<Inst>>, key: K, inst: Inst): void {
  let set = map.get(key);
  if (!set) { set = new Set(); map.set(key, set); }
  set.add(inst);
}

/** Load every instance from the database. Rows whose definition no longer exists are left untouched on disk. */
export function loadItems(): { loaded: number; skipped: number } {
  byId.clear(); byOwner.clear(); byContainer.clear(); byRoom.clear(); byFixture.clear();
  const rows = db.prepare('SELECT * FROM item_instances').all() as Row[];
  let skipped = 0;
  for (const r of rows) {
    const def = world.items.get(r.def_id);
    if (!def) { skipped++; continue; }
    let state: InstState = {};
    try { state = JSON.parse(r.state) as InstState; } catch { /* keep empty */ }
    index({
      id: r.id, defId: r.def_id, def, qty: r.qty, ownerId: r.owner_id, slot: r.slot,
      containerId: r.container_id, roomId: r.room_id, state, fixtureKey: r.fixture_key, decayAt: r.decay_at,
    });
  }
  return { loaded: byId.size, skipped };
}

/** After definitions change (an admin edit), point every live instance at its current definition. */
export function refreshDefs(): void {
  for (const inst of byId.values()) {
    const def = world.items.get(inst.defId);
    if (def) inst.def = def;
  }
}

function locColumns(loc: Loc): [string | null, string | null, number | null, string | null] {
  if ('owner' in loc) return [loc.owner, loc.slot, null, null];
  if ('container' in loc) return [null, null, loc.container, null];
  if ('room' in loc) return [null, null, null, loc.room];
  return [null, null, null, null];
}

function decayFor(def: ItemDef, loc: Loc): number | null {
  // What a player sets down stays where it was put: only things that spoil by nature (meat,
  // carcasses, oysters) carry their own decay. Rooms are never swept or reset.
  if (!('room' in loc) || def.fixed) return null;
  const secs = def.decay ?? 0;
  return secs > 0 ? Date.now() + secs * 1000 : null;
}

/** Create a new instance. Does not merge with existing stacks — use `place` for that. */
export function createItem(defId: Id, qty: number, loc: Loc, state: InstState = {}, fixtureKey: string | null = null): Inst {
  const def = world.items.get(defId);
  if (!def) throw new Error(`Unknown item "${defId}"`);
  const [owner, slot, container, room] = locColumns(loc);
  const decayAt = fixtureKey ? null : decayFor(def, loc);
  const info = db.prepare(
    'INSERT INTO item_instances (def_id, qty, owner_id, slot, container_id, room_id, state, fixture_key, decay_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
  ).run(defId, qty, owner, slot, container, room, JSON.stringify(state), fixtureKey, decayAt);
  const inst: Inst = {
    id: Number(info.lastInsertRowid), defId, def, qty, ownerId: owner, slot, containerId: container, roomId: room,
    state, fixtureKey, decayAt,
  };
  index(inst);
  return inst;
}

/** Move an instance to a new place (no merging). */
export function moveItem(inst: Inst, loc: Loc): void {
  unindex(inst);
  const [owner, slot, container, room] = locColumns(loc);
  inst.ownerId = owner; inst.slot = slot; inst.containerId = container; inst.roomId = room;
  inst.decayAt = inst.fixtureKey ? null : decayFor(inst.def, loc);
  index(inst);
  db.prepare('UPDATE item_instances SET owner_id = ?, slot = ?, container_id = ?, room_id = ?, decay_at = ? WHERE id = ?')
    .run(owner, slot, container, room, inst.decayAt, inst.id);
}

export function setQty(inst: Inst, qty: number): void {
  if (qty <= 0) { destroyItem(inst); return; }
  inst.qty = qty;
  db.prepare('UPDATE item_instances SET qty = ? WHERE id = ?').run(qty, inst.id);
  // One thing on its own is not a bundle.
  if (inst.state.tied && qty <= 1) { delete inst.state.tied; saveState(inst); }
}

export function saveState(inst: Inst): void {
  db.prepare('UPDATE item_instances SET state = ? WHERE id = ?').run(JSON.stringify(inst.state), inst.id);
}

/** Destroy an instance and everything inside it. */
export function destroyItem(inst: Inst): void {
  for (const child of [...contentsOf(inst)]) destroyItem(child);
  unindex(inst);
  byId.delete(inst.id);
  byContainer.delete(inst.id);
  if (inst.fixtureKey) byFixture.delete(inst.fixtureKey);
  db.prepare('DELETE FROM item_instances WHERE id = ?').run(inst.id);
}

export function getItem(id: number): Inst | undefined {
  return byId.get(id);
}
export function fixtureByKey(key: string): Inst | undefined {
  return byFixture.get(key);
}

// ── Queries ──

export function inRoom(roomId: Id): Inst[] {
  const set = byRoom.get(roomId);
  return set ? [...set] : EMPTY;
}
export function looseInRoom(roomId: Id): Inst[] {
  return inRoom(roomId).filter(i => !i.def.fixed);
}
export function fixturesInRoom(roomId: Id): Inst[] {
  return inRoom(roomId).filter(i => i.def.fixed);
}
export function contentsOf(inst: Inst): Inst[] {
  const set = byContainer.get(inst.id);
  return set ? [...set] : EMPTY;
}
export function ownedBy(pid: string): Inst[] {
  const set = byOwner.get(pid);
  return set ? [...set] : EMPTY;
}
export function inHand(pid: string, slot: HandSlot): Inst | undefined {
  for (const i of byOwner.get(pid) ?? []) if (i.slot === slot) return i;
  return undefined;
}
export function heldBy(pid: string): Inst[] {
  const out: Inst[] = [];
  const r = inHand(pid, 'right_hand');
  const l = inHand(pid, 'left_hand');
  if (r) out.push(r);
  if (l) out.push(l);
  return out;
}
export function wornBy(pid: string): Inst[] {
  return ownedBy(pid).filter(i => i.slot !== 'right_hand' && i.slot !== 'left_hand');
}
export function wornInSlot(pid: string, slot: WearSlot): Inst[] {
  return ownedBy(pid).filter(i => i.slot === slot);
}

/** A hand that can take a new item, or null. Bulky two-handed loads occupy both. */
export function freeHand(pid: string): HandSlot | null {
  const r = inHand(pid, 'right_hand');
  const l = inHand(pid, 'left_hand');
  if ((r && r.def.hands === 2) || (l && l.def.hands === 2)) return null;
  if (!r) return 'right_hand';
  if (!l) return 'left_hand';
  return null;
}
/** What the armour on someone's back (and any shield on their arm) weighs: it drags at a swimmer and a diver. */
export function armourWeight(pid: string): number {
  let lb = 0;
  for (const i of ownedBy(pid)) if (i.def.armor) lb += i.def.weight ?? 0;
  return lb;
}
export function bothHandsFree(pid: string): boolean {
  return !inHand(pid, 'right_hand') && !inHand(pid, 'left_hand');
}

export function isContainer(inst: Inst): boolean {
  return !!inst.def.container;
}
export function isOpen(inst: Inst): boolean {
  const c = inst.def.container;
  if (!c) return false;
  if (c.closable === false) return true;
  return inst.state.open === true;
}

/** Everything a character carries: hands, worn, and the contents of unlocked containers (one level deep and below). */
export function carriedDeep(pid: string): Inst[] {
  const out: Inst[] = [];
  const visit = (i: Inst) => {
    out.push(i);
    if (i.def.container && !i.state.locked) for (const c of contentsOf(i)) visit(c);
  };
  for (const i of ownedBy(pid)) visit(i);
  return out;
}

export function bulkOf(def: ItemDef): number {
  return Math.max(0.05, def.bulk ?? def.weight);
}
/** How much bulk a container holds. */
export function capacityOf(container: Inst): number {
  return container.state.cap ?? container.def.container?.capacity ?? 0;
}
/** Room one unit of this instance takes up in a container: a tied bundle packs a quarter tighter than the same things loose. */
export function unitBulk(inst: Inst): number {
  return bulkOf(inst.def) * (inst.state.tied ? 0.75 : 1);
}
export function loadOf(container: Inst): number {
  let total = 0;
  for (const c of contentsOf(container)) total += unitBulk(c) * c.qty;
  return total;
}
export function weightOf(inst: Inst): number {
  let w = inst.def.weight * inst.qty;
  if (inst.state.lb) w = inst.state.lb;
  for (const c of contentsOf(inst)) w += weightOf(c);
  return w;
}
export function carriedWeight(pid: string): number {
  let w = 0;
  for (const i of ownedBy(pid)) w += weightOf(i);
  return w;
}

export function isPlain(inst: Inst): boolean {
  return Object.keys(inst.state).length === 0;
}

// ── Bundles ──

/** The most things one tied bundle will hold together. */
export const BUNDLE_MAX = 72;
/** How many of this kind can be tied into one bundle (1 = it cannot be bundled at all).
 * Anything of a kind that sits in one hand bundles with its exact likes, up to BUNDLE_MAX. */
export function bundleCap(def: ItemDef): number {
  if (def.container || def.fixed || def.bound || def.hands === 2) return 1;
  return BUNDLE_MAX;
}
/** A tied bundle of two or more. */
export function isBundle(inst: Inst): boolean {
  return !!inst.state.tied && inst.qty > 1;
}
/** Loose and fit to be tied: plain goods of a kind that stacks. */
export function isLooseBundleable(inst: Inst): boolean {
  return bundleCap(inst.def) > 1 && isPlain(inst);
}
/** Tie a loose handful into a bundle where it is. */
export function tie(inst: Inst): void {
  if (inst.qty < 2) return;
  inst.state.tied = true;
  saveState(inst);
}
/** Untie a bundle where it is: the same things, loose. */
export function untie(inst: Inst): void {
  if (!inst.state.tied) return;
  delete inst.state.tied;
  saveState(inst);
}
export function canStackWith(a: Inst, b: Inst): boolean {
  return a !== b && a.defId === b.defId && (a.def.stack ?? 1) > 1 && isPlain(a) && isPlain(b);
}

/**
 * Why `qty` of `item` cannot go into `container` (null if it can).
 * Returns the number that fit in `fits` when only part of a stack would.
 */
export function fitError(container: Inst, item: Inst, qty = item.qty): string | null {
  const spec = container.def.container;
  if (!spec) return `${cap(nameOf(container, { article: 'the' }))} is not a container.`;
  if (item === container) return 'You cannot put something inside itself.';
  if (!isOpen(container)) return `${cap(nameOf(container, { article: 'the' }))} is closed.`;
  if (item.def.fixed) return 'That cannot be moved.';
  if (spec.only && !spec.only.some(t => (item.def.tags ?? []).includes(t))) {
    return `${cap(nameOf(container, { article: 'the' }))} is not made to hold that.`;
  }
  const fixedStore = container.def.fixed;
  if (!fixedStore && item.def.container && contentsOf(item).length > 0) {
    return `Empty ${nameOf(item, { article: 'the' })} first — a full bag will not pack inside another.`;
  }
  if (!fixedStore && item.def.hands === 2) return `${cap(nameOf(item, { article: 'the' }))} is far too bulky for that.`;
  // Part of a tied bundle comes away loose, and packs loose.
  const unit = qty < item.qty ? bulkOf(item.def) : unitBulk(item);
  const capacity = capacityOf(container);
  if (bulkOf(item.def) > (spec.maxBulk ?? capacity)) return `${cap(nameOf(item, { article: 'the' }))} is too big to fit in ${nameOf(container, { article: 'the' })}.`;
  if (loadOf(container) + unit * qty > capacity + 1e-9) {
    return `There is not enough room in ${nameOf(container, { article: 'the' })}.`;
  }
  return null;
}
/** How many units of the item's stack fit in the container right now. */
export function fitCount(container: Inst, item: Inst): number {
  const spec = container.def.container;
  if (!spec || fitError(container, item, 1)) return 0;
  const room = capacityOf(container) - loadOf(container);
  if (unitBulk(item) * item.qty <= room + 1e-9) return item.qty;
  return Math.min(item.qty, Math.floor((room + 1e-9) / bulkOf(item.def)));
}

/**
 * Take `qty` units out of a stack. Returns the stack itself when all of it is taken,
 * otherwise a new instance (placed "nowhere" until the caller moves it).
 */
export function splitOff(inst: Inst, qty: number): Inst {
  if (qty >= inst.qty) return inst;
  // Whatever is drawn out of a tied bundle comes away loose.
  const { tied: _tied, ...state } = inst.state;
  setQty(inst, inst.qty - qty);
  return createItem(inst.defId, qty, { nowhere: true }, state);
}

/** Move an instance somewhere, merging into a compatible stack already there. Returns the surviving instance. */
export function place(inst: Inst, loc: Loc): Inst {
  let neighbours: Inst[] = [];
  if ('container' in loc) neighbours = contentsOf(byId.get(loc.container) as Inst);
  else if ('room' in loc) neighbours = looseInRoom(loc.room);
  else if ('owner' in loc) neighbours = ownedBy(loc.owner).filter(i => i.slot === loc.slot);
  if ((inst.def.stack ?? 1) > 1 && isPlain(inst)) {
    for (const n of neighbours) {
      if (!canStackWith(n, inst)) continue;
      const room = (n.def.stack as number) - n.qty;
      if (room <= 0) continue;
      const moved = Math.min(room, inst.qty);
      setQty(n, n.qty + moved);
      if ('room' in loc) { n.decayAt = decayFor(n.def, loc); db.prepare('UPDATE item_instances SET decay_at = ? WHERE id = ?').run(n.decayAt, n.id); }
      if (moved >= inst.qty) { destroyItem(inst); return n; }
      setQty(inst, inst.qty - moved);
    }
  }
  moveItem(inst, loc);
  return inst;
}

// ── Names ──

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function qualityWord(q: number | undefined): string {
  if (q === undefined) return '';
  if (q >= 97) return 'masterwork';
  if (q >= 85) return 'superb';
  if (q >= 62) return 'fine';
  if (q < 22) return 'crude';
  return '';
}

/** Multiplier applied to value and effectiveness for a quality score. */
export function qualityFactor(q: number | undefined): number {
  if (q === undefined) return 1;
  return 0.6 + (q / 100) * 0.9;
}

/** Name without article or quantity: "fine iron cutlass". */
export function bareName(inst: Inst): string {
  let name = inst.state.name ?? inst.def.name;
  if (inst.state.gem) {
    const gem = world.items.get(inst.state.gem);
    if (gem) name = `${name} set with ${withArticle(gem.name.replace(/^cut /, ''))}`;
  }
  if (inst.def.quality && inst.state.q !== undefined && inst.state.known !== false) {
    const qw = qualityWord(inst.state.q);
    if (qw) name = `${qw} ${name}`;
  }
  if (inst.state.lb) name = `${inst.state.lb} lb ${name}`;
  if (inst.state.ct) name = `${name} of ${inst.state.ct} carats`;
  return name;
}

export interface NameOpts {
  /** "a" (default: indefinite), "the", or "" for none. */
  article?: 'a' | 'the' | '';
  /** Override quantity shown. */
  qty?: number;
  /** Append state notes such as (lit), (open). */
  notes?: boolean;
}

export function nameOf(inst: Inst, opts: NameOpts = {}): string {
  const qty = opts.qty ?? inst.qty;
  const base = bareName(inst);
  let out: string;
  if (qty > 1) {
    const plural = inst.state.name || inst.state.gem || inst.state.lb ? pluralize(base) : (inst.def.plural ?? pluralize(base));
    // A tied bundle is named as one thing — unless only part of it is meant, which comes away loose.
    if (inst.state.tied && qty === inst.qty) out = `${opts.article === 'the' ? 'the' : opts.article === '' ? '' : 'a'} ${/^bundles? /i.test(plural) ? 'load' : 'bundle'} of ${qty} ${plural}`.trim();
    else out = opts.article === 'the' ? `the ${qty} ${plural}` : `${qty} ${plural}`;
  } else if (opts.article === 'the') {
    out = inst.def.article === '' ? base : `the ${base}`;
  } else if (opts.article === '') {
    out = base;
  } else {
    out = inst.state.name && /^(a|an|the|some) /i.test(inst.state.name) ? base : withArticle(base, inst.def.article);
  }
  if (opts.notes) {
    const notes: string[] = [];
    if (inst.state.lit) notes.push('lit');
    if (inst.state.loaded) notes.push('loaded');
    if (inst.def.container && inst.def.container.closable !== false) notes.push(inst.state.locked ? 'locked' : inst.state.open ? 'open' : 'closed');
    if (notes.length) out += ` (${notes.join(', ')})`;
  }
  return out;
}

/** A pair of boots or trousers is "them", and so are several of anything. */
export function many(inst: Inst, qty = inst.qty): boolean {
  return qty > 1 || /\bpair\b/.test(inst.def.article ?? '');
}

/** Names and keywords used to match player input against an instance. */
export function matchNames(inst: Inst): string[] {
  const names = [bareName(inst), inst.def.name, ...(inst.def.keywords ?? [])];
  if (inst.def.plural) names.push(inst.def.plural);
  if (inst.state.creature) names.push('carcass', 'body', 'corpse');
  if (inst.state.tied) names.push('bundle', 'bundles', 'load', 'lot', `bundle of ${inst.def.plural ?? pluralize(inst.def.name)}`, `bundle of ${inst.def.name}`);
  return names;
}

export function describe(inst: Inst): string {
  return inst.state.desc ?? inst.def.desc;
}

/** Current worth in duits of a whole instance (quality, size and gems included). */
export function valueOf(inst: Inst): number {
  let v = inst.def.value;
  if (inst.def.quality && inst.state.q !== undefined) v *= qualityFactor(inst.state.q);
  if (inst.state.ct) v *= inst.state.ct;
  if (inst.state.lb && inst.def.weight > 0) v *= Math.max(0.5, inst.state.lb / inst.def.weight);
  if (inst.state.polish) v *= 1 + 0.15 * inst.state.polish;
  if (inst.state.gem) {
    const gem = world.items.get(inst.state.gem);
    if (gem) v += (inst.state.gemV ?? gem.value * qualityFactor(inst.state.gemQ)) * 1.2;
  }
  return Math.max(0, Math.round(v)) * inst.qty;
}

// ── Reference helpers ("item_id" or "tag:xyz") ──

export function matchesRef(inst: Inst, ref: string): boolean {
  return itemMatchesRef(inst.def, ref);
}
const MASS_NOUNS = new Set(['fish', 'meat', 'fruit', 'timber', 'cloth', 'liquor', 'food', 'drink', 'incense', 'betel', 'leather', 'coral', 'bamboo', 'cane', 'fibre', 'firewood', 'ironware']);
/** A requirement in words: "bar of iron", "3 bars of iron", "2 cut gems", "fish". */
export function refLabel(ref: string, qty = 1): string {
  if (ref.startsWith('tag:')) {
    const label = ref.slice(4).replace(/_/g, ' ');
    return qty > 1 && !MASS_NOUNS.has(label) ? pluralize(label) : label;
  }
  const def = world.items.get(ref);
  if (!def) return ref;
  return qty > 1 ? def.plural ?? pluralize(def.name) : def.name;
}
/**
 * Can this instance be used up to satisfy `ref`? A generic requirement ("any fish",
 * "any cut gem") never swallows a one-of-a-kind or legendary thing by accident.
 */
function spendable(i: Inst, ref: string): boolean {
  if (!matchesRef(i, ref)) return false;
  if (!ref.startsWith('tag:') || ref === 'tag:legendary') return true;
  return !i.def.unique && !(i.def.tags ?? []).includes('legendary');
}
export function countCarried(pid: string, ref: string): number {
  let n = 0;
  for (const i of carriedDeep(pid)) if (spendable(i, ref)) n += i.qty;
  return n;
}
export function findCarried(pid: string, ref: string): Inst | undefined {
  return carriedDeep(pid).find(i => matchesRef(i, ref));
}
export function isHolding(pid: string, ref: string): Inst | undefined {
  return heldBy(pid).find(i => matchesRef(i, ref));
}
export function isWearing(pid: string, ref: string): Inst | undefined {
  return wornBy(pid).find(i => matchesRef(i, ref));
}
/** Does the character hold (in a hand) a tool with the given capability? Returns the best one. */
export function heldTool(pid: string, tool: string): Inst | undefined {
  return heldBy(pid).filter(i => (i.def.tool ?? []).includes(tool)).sort((a, b) => (b.def.tier ?? 1) - (a.def.tier ?? 1))[0];
}
/** Does the character carry (anywhere) a tool with the given capability? */
export function carriedTool(pid: string, tool: string): Inst | undefined {
  return carriedDeep(pid).filter(i => (i.def.tool ?? []).includes(tool)).sort((a, b) => (b.def.tier ?? 1) - (a.def.tier ?? 1))[0];
}

/** Remove up to `qty` matching items from a character. Hands are used first. Returns the number removed. */
export function consumeCarried(pid: string, ref: string, qty: number): number {
  let left = qty;
  const all = carriedDeep(pid).filter(i => spendable(i, ref));
  // Things in hand go first; for generic requirements, the least valuable match goes first.
  const unit = (i: Inst) => (ref.startsWith('tag:') ? valueOf(i) / Math.max(1, i.qty) : 0);
  // Loose stock is used up before a counted bundle is broken into.
  all.sort((a, b) => Number(!!a.state.tied) - Number(!!b.state.tied) || Number(!!b.ownerId) - Number(!!a.ownerId) || unit(a) - unit(b));
  for (const i of all) {
    if (left <= 0) break;
    const take = Math.min(left, i.qty);
    left -= take;
    setQty(i, i.qty - take);
  }
  return qty - left;
}

// ── Giving things to characters ──

export interface GiveResult {
  /** Units that ended in a hand, in a carried container, and on the ground. */
  hand: number;
  stowed: number;
  ground: number;
  container?: Inst;
  /** One of the resulting instances (for naming). */
  inst?: Inst;
}

export interface Receiver {
  id: string;
  roomId: Id;
  /** Maximum weight the character can carry. */
  carryCap: number;
}

function openCarriedContainers(pid: string): Inst[] {
  // Worn containers first (pack before pouch by capacity), then held ones.
  const worn = wornBy(pid).filter(i => i.def.container && isOpen(i));
  worn.sort((a, b) => (b.def.container!.capacity) - (a.def.container!.capacity));
  const held = heldBy(pid).filter(i => i.def.container && isOpen(i));
  return [...worn, ...held];
}

/** Containers preferred for an item by tag (sheaths for blades, quivers for arrows). */
function preferredContainers(pid: string, def: ItemDef): Inst[] {
  const all = openCarriedContainers(pid);
  const tags = def.tags ?? [];
  const pref = all.filter(c => (c.def.container!.prefers ?? c.def.container!.only ?? []).some(t => tags.includes(t)));
  return [...pref, ...all.filter(c => !pref.includes(c))];
}

/**
 * Put newly obtained items into a character's possession: merge with stacks in hand,
 * else a free hand, else an open carried container, else the ground at their feet.
 * With `stowFirst` (the produce of steady work: gathering, diving, skinning) an open
 * container is tried before a hand, so the hands stay free for the next reach.
 */
export function giveItem(who: Receiver, defId: Id, qty = 1, state: InstState = {}, stowFirst = false): GiveResult {
  const def = world.items.get(defId);
  if (!def) throw new Error(`Unknown item "${defId}"`);
  const res: GiveResult = { hand: 0, stowed: 0, ground: 0 };
  const plainState = Object.keys(state).length === 0;
  const maxStack = def.stack ?? 1;
  let left = qty;

  if (maxStack > 1 && plainState) {
    for (const h of heldBy(who.id)) {
      if (left <= 0) break;
      if (h.defId !== defId || !isPlain(h)) continue;
      const add = Math.min(left, maxStack - h.qty);
      if (add > 0) { setQty(h, h.qty + add); left -= add; res.hand += add; res.inst = h; }
    }
  }
  while (left > 0) {
    const n = Math.min(left, maxStack);
    const tooHeavy = carriedWeight(who.id) + def.weight * n > who.carryCap + 1e-9;
    if (!tooHeavy && stowFirst) {
      const probe = createItem(defId, n, { nowhere: true }, { ...state });
      let fitted = 0;
      for (const c of preferredContainers(who.id, def)) {
        const fits = fitCount(c, probe);
        if (fits <= 0) continue;
        const part = splitOff(probe, fits);
        res.inst = place(part, { container: c.id });
        res.stowed += fits; res.container = c; left -= fits; fitted += fits;
        if (part === probe) break;
      }
      if (byId.has(probe.id) && probe.containerId == null && probe.ownerId == null && probe.roomId == null) destroyItem(probe);
      if (fitted > 0) continue;
    }
    const hand = def.hands === 2 ? (bothHandsFree(who.id) ? 'right_hand' as HandSlot : null) : freeHand(who.id);
    if (!tooHeavy && hand) {
      res.inst = createItem(defId, n, { owner: who.id, slot: hand }, { ...state });
      res.hand += n; left -= n;
      continue;
    }
    let placed = false;
    if (!tooHeavy) {
      const probe = createItem(defId, n, { nowhere: true }, { ...state });
      for (const c of preferredContainers(who.id, def)) {
        const fits = fitCount(c, probe);
        if (fits <= 0) continue;
        const part = splitOff(probe, fits);
        res.inst = place(part, { container: c.id });
        res.stowed += fits; res.container = c; left -= fits;
        placed = true;
        if (part === probe) break;
      }
      if (byId.has(probe.id) && probe.containerId == null && probe.ownerId == null && probe.roomId == null) {
        // Whatever did not fit falls to the ground.
        const rest = probe.qty;
        res.inst = place(probe, { room: who.roomId });
        res.ground += rest; left -= rest;
        placed = true;
      }
    }
    if (!placed) {
      const dropped = createItem(defId, n, { nowhere: true }, { ...state });
      res.inst = place(dropped, { room: who.roomId });
      res.ground += n; left -= n;
    }
  }
  return res;
}

/** A short clause describing where a given item ended up. */
export function givePhrase(res: GiveResult): string {
  const many = res.hand + res.stowed + res.ground > 1;
  if (res.ground > 0 && res.hand === 0 && res.stowed === 0) {
    return ` Your hands are full and you have nowhere to put ${many ? 'them, so they fall' : 'it, so it falls'} at your feet.`;
  }
  if (res.ground > 0) return ' You cannot carry it all — some falls at your feet.';
  if (res.stowed > 0 && res.container) return ` You tuck ${res.hand > 0 ? 'the rest' : many ? 'them' : 'it'} into your ${bareName(res.container)}.`;
  return '';
}

// ── Loot ──

export interface Drop { item: Id; qty: number }

/** The same thing rolled twice is one find, not two. */
function mergeDrops(drops: Drop[]): Drop[] {
  const out: Drop[] = [];
  for (const d of drops) {
    const same = out.find(o => o.item === d.item);
    if (same) same.qty += d.qty; else out.push({ ...d });
  }
  return out;
}

export function rollLoot(entries: LootEntry[], rank = 0, test?: (e: LootEntry) => boolean, luck = 0): Drop[] {
  const out: Drop[] = [];
  for (const e of entries) {
    if (e.minRank && rank < e.minRank) continue;
    if (test && !test(e)) continue;
    const p = e.chance ?? 1;
    if (p < 1 && !chance(Math.min(0.98, p * (1 + luck / 100)))) continue;
    out.push({ item: e.item, qty: rollRange(e.qty, 1) });
  }
  return mergeDrops(out);
}

export function rollTable(table: LootTableDef, rank = 0, test?: (e: LootEntry) => boolean, luck = 0): Drop[] {
  if (table.pick === undefined) return rollLoot(table.entries, rank, test, luck);
  const pool = table.entries.filter(e => (!e.minRank || rank >= e.minRank) && (!test || test(e)));
  const out: Drop[] = [];
  const n = rollRange(table.pick, 1);
  for (let i = 0; i < n; i++) {
    const e = weightedPick(pool, x => x.weight ?? 1);
    if (!e) break;
    out.push({ item: e.item, qty: rollRange(e.qty, 1) });
  }
  return mergeDrops(out);
}

/** Items that roll a quality get one on creation. */
export function freshState(def: ItemDef, quality?: number): InstState {
  if (!def.quality) return {};
  const q = quality ?? Math.round(30 + Math.random() * 35);
  return { q: Math.max(1, Math.min(100, Math.round(q))) };
}

// ── Fixtures, vaults, upkeep ──

function stockFixture(inst: Inst, fx: FixtureDef): void {
  for (const d of rollLoot(fx.contents ?? [])) {
    const def = world.items.get(d.item);
    if (!def) continue;
    place(createItem(d.item, d.qty, { nowhere: true }, freshState(def)), { container: inst.id });
  }
  inst.state.stockedAt = Date.now();
  if (fx.locked !== undefined) inst.state.locked = fx.locked;
  if (inst.def.container && inst.def.container.closable !== false) inst.state.open = fx.locked ? false : !!fx.open;
  saveState(inst);
}

/** Make sure every fixture named in a room definition exists, and remove ones that no longer do. */
export function syncFixtures(): void {
  const wanted = new Set<string>();
  for (const room of world.rooms.values()) {
    for (const fx of room.fixtures ?? []) {
      const key = `${room.id}:${fx.id}`;
      wanted.add(key);
      const def = world.items.get(fx.item);
      if (!def) continue;
      let inst = byFixture.get(key);
      if (inst && inst.defId !== fx.item) { destroyItem(inst); inst = undefined; }
      if (!inst) {
        inst = createItem(fx.item, 1, { room: room.id }, {}, key);
        if (fx.name) inst.state.name = fx.name;
        if (fx.desc) inst.state.desc = fx.desc;
        if (fx.key) inst.state.key = fx.key;
        if (fx.pick !== undefined) inst.state.pick = fx.pick;
        if (fx.hidden) inst.state.hidden = fx.hidden;
        stockFixture(inst, fx);
      } else {
        // Keep presentation in step with the definition.
        let changed = false;
        const want: Partial<InstState> = { name: fx.name, desc: fx.desc, key: fx.key, pick: fx.pick, hidden: fx.hidden };
        for (const [k, v] of Object.entries(want)) {
          if (inst.state[k] !== v) { if (v === undefined) delete inst.state[k]; else inst.state[k] = v; changed = true; }
        }
        if (inst.roomId !== room.id) moveItem(inst, { room: room.id });
        if (changed) saveState(inst);
      }
    }
  }
  for (const [key, inst] of [...byFixture]) {
    if (key.includes(':') && !key.startsWith('vault:') && !key.startsWith('tent:') && !wanted.has(key)) destroyItem(inst);
  }
}

/** Periodic upkeep: restock emptied fixtures, respawn loose room items, rot what has lain too long. */
const roomItemTimers = new Map<string, number>();
export function upkeepItems(): void {
  const now = Date.now();
  for (const room of world.rooms.values()) {
    for (const fx of room.fixtures ?? []) {
      if (!fx.restock || !fx.contents) continue;
      const inst = byFixture.get(`${room.id}:${fx.id}`);
      if (!inst) continue;
      if (contentsOf(inst).length === 0 && now - (inst.state.stockedAt ?? 0) > fx.restock * 1000) stockFixture(inst, fx);
    }
    for (const it of room.items ?? []) {
      const key = `${room.id}:${it.item}`;
      const present = looseInRoom(room.id).some(i => i.defId === it.item);
      if (present) { roomItemTimers.delete(key); continue; }
      const due = roomItemTimers.get(key);
      if (due === undefined) {
        // First pass after boot places the item at once; later disappearances start the respawn clock.
        if (!roomItemTimers.has(`${key}#seen`)) {
          roomItemTimers.set(`${key}#seen`, 1);
          const inst = createItem(it.item, it.qty ?? 1, { nowhere: true }, freshState(world.items.get(it.item) as ItemDef));
          place(inst, { room: room.id });
          noDecay(inst);
        } else {
          roomItemTimers.set(key, now + (it.respawn ?? 900) * 1000);
        }
      } else if (now >= due) {
        roomItemTimers.delete(key);
        const inst = createItem(it.item, it.qty ?? 1, { nowhere: true }, freshState(world.items.get(it.item) as ItemDef));
        place(inst, { room: room.id });
        noDecay(inst);
      }
    }
  }
  for (const inst of [...byId.values()]) {
    if (inst.decayAt && inst.roomId && now >= inst.decayAt) destroyItem(inst);
  }
}

function noDecay(inst: Inst): void {
  inst.decayAt = null;
  db.prepare('UPDATE item_instances SET decay_at = NULL WHERE id = ?').run(inst.id);
}

/** A character's bank strongbox (created on first use). */
export function vaultOf(pid: string, defId = 'bank_strongbox', kind = 'vault'): Inst {
  const key = `${kind}:${pid}`;
  let inst = byFixture.get(key);
  if (!inst) {
    inst = createItem(defId, 1, { nowhere: true }, { open: true, owner: pid }, key);
  }
  return inst;
}

/** Remove every instance carried by or stored for a character (used when a character is deleted). */
export function destroyAllOwnedBy(pid: string): void {
  for (const i of [...ownedBy(pid)]) destroyItem(i);
  for (const kind of ['vault', 'pawn']) {
    const store = byFixture.get(`${kind}:${pid}`);
    if (store) destroyItem(store);
  }
}

export function slotCapacity(slot: WearSlot): number {
  return SLOT_CAPACITY[slot];
}

export function allInstances(): IterableIterator<Inst> {
  return byId.values();
}
