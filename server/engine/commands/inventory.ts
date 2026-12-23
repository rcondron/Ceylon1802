import * as ch from '../character';
import { apply, check } from '../cond';
import * as items from '../items';
import * as npcs from '../npcs';
import * as quests from '../quests';
import { players, toRoom, type Player } from '../state';
import { bareAll, cap, findAll, findMatch, listJoin, matchesWords, money, parseMoney, parseTarget, pluralize, type TargetSpec } from '../text';
import { SLOT_LABEL, WEAR_SLOTS, type HandSlot, type ItemDef, type WearSlot } from '../types';
import * as voc from '../vocations';
import { world } from '../world';
import { tryFeatureAction } from './features';
import { canSee } from './movement';
import { findCommand, register } from './registry';
import { canUseFixture, findNpc, findPlayerHere, reachableContainers, splitOn, stowedItems, visibleFixtures } from './util';

/**
 * Hands, packs and pockets.
 *
 * A character has two hands. Whatever is picked up goes into a free hand, and most things can only
 * be used, dropped, given or put away from a hand. Everything else must be worn, or stowed in a
 * container that is worn or held — so what you carry, and where, is always a decision.
 */

const HAND_NAME: Record<HandSlot, string> = { right_hand: 'right hand', left_hand: 'left hand' };
/** A strongbox is kept by a banker, not carried: putting things in it and taking them out are DEPOSIT and WITHDRAW. */
const STRONGBOX = /^(?:my |the )?(?:strongbox|strong box|vault)$/i;
const FULL_HANDS = 'Your hands are full. (DROP something, STOW it in a container you carry, or WEAR it.)';
const EMPTY_HANDS = 'Your hands are empty.';
/** "it", or "them" for several things or a pair of boots. */
const it = (i: items.Inst) => (items.many(i) ? 'them' : 'it');

function the(i: items.Inst, qty?: number): string {
  return items.nameOf(i, { article: 'the', qty });
}
function a(i: items.Inst, qty?: number): string {
  return items.nameOf(i, { qty });
}

/** The hand a new item can go into: one already holding a matching stack, else a free one. */
export function handFor(p: Player, inst: items.Inst): HandSlot | null {
  if (inst.def.hands === 2) return items.bothHandsFree(p.id) ? 'right_hand' : null;
  if ((inst.def.stack ?? 1) > 1 && items.isPlain(inst)) {
    const same = items.heldBy(p.id).find(h => items.canStackWith(h, inst) && h.qty < (h.def.stack as number));
    if (same) return same.slot as HandSlot;
  }
  return items.freeHand(p.id);
}

function unitWeight(inst: items.Inst): number {
  return items.weightOf(inst) / Math.max(1, inst.qty);
}

function tooHeavy(p: Player, inst: items.Inst, qty: number): boolean {
  return items.carriedWeight(p.id) + unitWeight(inst) * qty > ch.carryCap(p) * 1.25 + 1e-9;
}

function afterGain(p: Player, inst: items.Inst): void {
  quests.questEvent(p, 'have', inst.defId, 0, { tags: inst.def.tags });
}

function douse(inst: items.Inst): boolean {
  if (!inst.state.lit) return false;
  inst.state.lit = false;
  items.saveState(inst);
  return true;
}

// ─────────────────────────────── Fetching to hand ───────────────────────────────

interface FetchOpts {
  /** Take the whole stack rather than one. */
  whole?: boolean;
  /** A tied bundle comes out whole, as the one thing it is. */
  bundle?: boolean;
  /** Also look among worn things (drawing a slung musket). */
  worn?: boolean;
  filter?: (i: items.Inst) => boolean;
  /** Message when nothing matches. */
  missing?: string;
}

/**
 * Find a named thing in the player's hands; failing that, take it out of an open container they carry.
 * Sends its own error and returns null when it cannot be done.
 */
export function fetchToHand(p: Player, spec: TargetSpec, opts: FetchOpts = {}): items.Inst | null {
  const ok = opts.filter ?? (() => true);
  // A bare ALL means what is in hand: it does not go rummaging in the pack, or take the coat off one's back.
  if (bareAll(spec)) {
    const inHand = items.heldBy(p.id);
    const first = inHand.find(ok);
    if (!first) p.send('error', inHand.length ? opts.missing ?? 'You are holding nothing of that kind.' : EMPTY_HANDS);
    return first ?? null;
  }
  // Loose ones come to hand before a counted bundle is broken into — unless it is the bundle that was asked for.
  const order = (list: items.Inst[]) => (spec.words.some(w => /^bundles?$/.test(w)) ? list : [...list].sort((x, y) => Number(!!x.state.tied) - Number(!!y.state.tied)));
  const held = findMatch(spec, order(items.heldBy(p.id).filter(ok)), i => items.matchNames(i));
  if (held) return held;
  const pool = order([...(opts.worn ? items.wornBy(p.id) : []), ...stowedItems(p)].filter(ok));
  const found = findMatch(spec, pool, i => items.matchNames(i));
  if (!found) {
    const worn = !opts.worn ? findMatch(spec, items.wornBy(p.id).filter(ok), i => items.matchNames(i)) : undefined;
    p.send('error', worn ? `You are wearing ${the(worn)}. (REMOVE ${it(worn)} first.)` : opts.missing ?? 'You are not carrying anything like that.');
    return null;
  }
  // A number asked for is the number taken out (GIVE 4 HERBS), as far as the stack goes.
  const qty = opts.whole || (opts.bundle && found.state.tied) ? found.qty : spec.hasQty && Number.isFinite(spec.qty) ? Math.max(1, Math.min(spec.qty, found.qty)) : 1;
  const hand = handFor(p, found);
  if (!hand) { p.send('error', found.def.hands === 2 ? `You need both hands free for ${the(found)}.` : FULL_HANDS); return null; }
  const source = found.containerId != null ? items.getItem(found.containerId) : undefined;
  const part = items.splitOff(found, qty);
  const inHand = items.place(part, { owner: p.id, slot: hand });
  p.send('text', source ? `(You take ${a(part, qty)} from your ${items.bareName(source)}.)` : `(You take ${the(part)} in your ${HAND_NAME[hand]}.)`);
  return inHand;
}

// ─────────────────────────────── Get ───────────────────────────────

function pickUp(p: Player, inst: items.Inst, wanted: number, from: items.Inst | null): boolean {
  if (inst.def.fixed) { p.send('error', `${cap(the(inst))} cannot be moved.`); return false; }
  const qty = Math.min(wanted, inst.qty);
  if (tooHeavy(p, inst, qty)) { p.send('error', `${cap(the(inst, qty))} ${qty > 1 ? 'are' : 'is'} more than you can carry with everything else.`); return false; }
  const hand = handFor(p, inst);
  if (!hand) { p.send('error', inst.def.hands === 2 ? `You need both hands free to lift ${the(inst)}.` : FULL_HANDS); return false; }
  const name = a(inst, qty);
  const part = items.splitOff(inst, qty);
  const mine = items.place(part, { owner: p.id, slot: hand });
  if (from) {
    const own = from.ownerId === p.id;
    p.send('text', `You take ${name} from ${own ? `your ${items.bareName(from)}` : the(from)}.`);
    if (!own) toRoom(p.roomId, 'text', `${p.name} takes ${name} from ${the(from)}.`, p);
  } else {
    p.send('text', `You pick up ${name}.`);
    toRoom(p.roomId, 'text', `${p.name} picks up ${name}.`, p);
  }
  if (items.carriedWeight(p.id) > ch.carryCap(p)) p.send('text', '*You are carrying more than is comfortable; you will tire quickly.*');
  afterGain(p, mine);
  return true;
}

function getFrom(p: Player, pool: items.Inst[], spec: TargetSpec, from: items.Inst | null, nothing: string): void {
  const hits = spec.all ? findAll(spec, pool, i => items.matchNames(i)).filter(i => !i.def.fixed) : [findMatch(spec, pool, i => items.matchNames(i))].filter((i): i is items.Inst => !!i);
  if (!hits.length) { p.send('error', nothing); return; }
  let left = spec.hasQty && !spec.all ? spec.qty : Infinity;
  let taken = 0;
  for (const inst of hits) {
    if (left <= 0) break;
    const want = spec.all || !spec.hasQty ? inst.qty : Math.min(left, inst.qty);
    if (!pickUp(p, inst, want, from)) break;
    left -= want;
    taken++;
  }
  if (spec.all && taken < hits.length && taken > 0) p.send('text', `(There ${hits.length - taken === 1 ? 'is' : 'are'} ${hits.length - taken} more you could not take.)`);
}

function get(p: Player, arg: string): void {
  if (!arg.trim()) { p.send('text', 'Get what? (GET <thing>, or GET <thing> FROM <container>.)'); return; }
  // In the dark you can still find things in your own pack by feel, but nothing that lies about you.
  const dark = !canSee(p);
  const DARK = 'You grope about in the dark but cannot find it. You need a light.';
  const parts = splitOn(arg, ['from', 'out of', 'off']);
  if (parts) {
    const cont = findMatch(parseTarget(parts[1]), reachableContainers(p), i => items.matchNames(i));
    if (!cont && STRONGBOX.test(parts[1].trim())) { findCommand('withdraw')?.run(p, parts[0], 'withdraw'); return; }
    if (!cont) { p.send('error', dark ? DARK : 'You see no such container here.'); return; }
    if (!items.isOpen(cont)) { p.send('error', `${cap(the(cont))} is ${cont.state.locked ? 'locked' : 'closed'}.`); return; }
    getFrom(p, items.contentsOf(cont), parseTarget(parts[0]), cont, `There is nothing like that in ${the(cont)}.`);
    return;
  }
  const spec = parseTarget(arg);
  const ground = dark ? [] : items.looseInRoom(p.roomId);
  if (dark && spec.all) { p.send('error', DARK); return; }
  if (spec.all || findMatch(spec, ground, i => items.matchNames(i))) {
    getFrom(p, ground, spec, null, 'There is nothing here to pick up.');
    return;
  }
  // Not lying loose: is it in something open that you carry, or in an open chest here?
  for (const cont of [...items.wornBy(p.id), ...items.heldBy(p.id), ...(dark ? [] : visibleFixtures(p)), ...ground].filter(c => c.def.container && items.isOpen(c) && canUseFixture(p, c))) {
    if (findMatch(spec, items.contentsOf(cont), i => items.matchNames(i))) {
      getFrom(p, items.contentsOf(cont), spec, cont, '');
      return;
    }
  }
  if (dark) { p.send('error', DARK); return; }
  const fixed = findMatch(spec, visibleFixtures(p), i => items.matchNames(i));
  if (fixed) { p.send('error', `${cap(the(fixed))} is not something you can pick up.`); return; }
  const worn = findMatch(spec, items.wornBy(p.id), i => items.matchNames(i));
  if (worn) { p.send('text', `You are wearing ${the(worn)}. (REMOVE ${it(worn)} to take ${it(worn)} in hand.)`); return; }
  const held = findMatch(spec, items.heldBy(p.id), i => items.matchNames(i));
  if (held) { p.send('text', `You already have ${the(held)} in your ${HAND_NAME[held.slot as HandSlot] ?? 'hand'}.`); return; }
  p.send('error', 'You see nothing like that here.');
}

// ─────────────────────────────── Drop ───────────────────────────────

function drop(p: Player, arg: string): void {
  const spec = parseTarget(arg);
  if (!arg.trim()) { p.send('text', 'Drop what? (You can only drop what is in your hands.)'); return; }
  const held = items.heldBy(p.id);
  // DROP LEFT, DROP RIGHT HAND, DROP BOTH: by the hand, for when the name of the thing is long or two things are alike.
  const hand = arg.trim().toLowerCase().replace(/^(?:my|the)\s+/, '').replace(/\s+hands?$/, '');
  const byHand = hand === 'left' || hand === 'right' ? held.filter(i => i.slot === `${hand}_hand`) : hand === 'both' ? held : null;
  if (byHand && !byHand.length) { p.send('text', hand === 'both' ? EMPTY_HANDS : `Your ${hand} hand is empty.`); return; }
  const hits = byHand ?? (spec.all ? findAll(spec, held, i => items.matchNames(i)) : [findMatch(spec, held, i => items.matchNames(i))].filter((i): i is items.Inst => !!i));
  if (!hits.length) {
    // DROP ALL with nothing in hand names no thing at all: it is not a wish to drop the coat off one's back.
    if (bareAll(spec)) { p.send('text', EMPTY_HANDS); return; }
    const elsewhere = findMatch(spec, [...items.wornBy(p.id), ...stowedItems(p)], i => items.matchNames(i));
    p.send('error', elsewhere ? `You are not holding ${the(elsewhere)}. (Take ${it(elsewhere)} in hand first: ${elsewhere.ownerId === p.id ? 'REMOVE' : 'GET'} ${it(elsewhere)}.)` : 'You are not holding anything like that.');
    return;
  }
  for (const inst of hits) {
    if (inst.def.bound) { p.send('error', `You cannot part with ${the(inst)}.`); continue; }
    const qty = spec.hasQty && !spec.all && !byHand ? Math.min(spec.qty, inst.qty) : inst.qty;
    const name = a(inst, qty);
    const part = items.splitOff(inst, qty);
    items.place(part, { room: p.roomId });
    p.send('text', `You drop ${name}.`);
    toRoom(p.roomId, 'text', `${p.name} drops ${name}.`, p);
  }
}

// ─────────────────────────────── Put / stow / sheathe ───────────────────────────────

function putInto(p: Player, inst: items.Inst, cont: items.Inst, wanted: number): boolean {
  if (inst === cont) { p.send('error', 'You cannot put something inside itself.'); return false; }
  if (inst.def.bound && cont.ownerId !== p.id && !cont.state.owner) { p.send('error', `You cannot part with ${the(inst)}.`); return false; }
  let qty = Math.min(wanted, inst.qty);
  const err = items.fitError(cont, inst, qty);
  if (err) {
    const fits = items.fitCount(cont, inst);
    if (fits <= 0 || items.fitError(cont, inst, 1)) { p.send('error', err); return false; }
    if (inst.state.tied && wanted >= inst.qty) {
      p.send('error', `${cap(the(inst))} will not fit whole in ${cont.ownerId === p.id ? `your ${items.bareName(cont)}` : the(cont)}. (UNBUNDLE it to pack part of it.)`);
      return false;
    }
    qty = fits;
  }
  const lit = !cont.def.fixed && douse(inst);
  const name = a(inst, qty);
  const part = items.splitOff(inst, qty);
  items.place(part, { container: cont.id });
  const own = cont.ownerId === p.id;
  const prep = cont.def.container?.surface ? 'on' : 'in';
  p.send('text', `${lit ? 'You put it out first. ' : ''}You put ${name} ${prep} ${own ? `your ${items.bareName(cont)}` : the(cont)}.${qty < wanted && wanted !== Infinity ? ' That is all that will fit.' : ''}`);
  if (!own) toRoom(p.roomId, 'text', `${p.name} puts ${name} ${prep} ${the(cont)}.`, p);
  return true;
}

function put(p: Player, arg: string): void {
  const parts = splitOn(arg, ['in', 'into', 'inside', 'on', 'onto']);
  if (!parts) { p.send('text', 'Put what where? (PUT <thing> IN <container>)'); return; }
  const cont = findMatch(parseTarget(parts[1]), reachableContainers(p), i => items.matchNames(i));
  if (!cont && STRONGBOX.test(parts[1].trim())) { findCommand('deposit')?.run(p, parts[0], 'deposit'); return; }
  if (!cont) { p.send('error', 'You see no such container.'); return; }
  const spec = parseTarget(parts[0]);
  const held = items.heldBy(p.id).filter(i => i !== cont);
  const hits = spec.all ? findAll(spec, held, i => items.matchNames(i)) : [findMatch(spec, held, i => items.matchNames(i))].filter((i): i is items.Inst => !!i);
  if (!hits.length) {
    if (bareAll(spec)) { p.send('text', EMPTY_HANDS); return; }
    const elsewhere = findMatch(spec, [...items.wornBy(p.id), ...stowedItems(p), ...items.looseInRoom(p.roomId)], i => items.matchNames(i));
    p.send('error', elsewhere ? `You need ${the(elsewhere)} in your hand first.` : 'You are not holding anything like that.');
    return;
  }
  for (const inst of hits) putInto(p, inst, cont, spec.hasQty && !spec.all ? spec.qty : inst.qty);
}

/** Open containers the player carries, best home for this item first. */
function homesFor(p: Player, inst: items.Inst): items.Inst[] {
  const all = [...items.wornBy(p.id), ...items.heldBy(p.id)].filter(c => c !== inst && c.def.container && items.isOpen(c));
  const tags = inst.def.tags ?? [];
  const wants = (c: items.Inst) => (c.def.container?.prefers ?? c.def.container?.only ?? []).some(t => tags.includes(t));
  return all.sort((x, y) => Number(wants(y)) - Number(wants(x)) || Number(y.ownerId === p.id && y.slot !== 'right_hand' && y.slot !== 'left_hand') - Number(x.ownerId === p.id && x.slot !== 'right_hand' && x.slot !== 'left_hand')
    || (y.def.container?.capacity ?? 0) - (x.def.container?.capacity ?? 0));
}

function stowOne(p: Player, inst: items.Inst, preferWear: boolean, wanted = Infinity): boolean {
  // STOW 2 BAMBOO puts away two of a loose stack and keeps the rest in hand; a tied bundle goes whole.
  const want = inst.state.tied ? inst.qty : Math.max(1, Math.min(wanted, inst.qty));
  const homes = homesFor(p, inst);
  const tags = inst.def.tags ?? [];
  const fitted = homes.find(c => (c.def.container?.prefers ?? c.def.container?.only ?? []).some(t => tags.includes(t)) && items.fitCount(c, inst) >= want);
  if (fitted) return putInto(p, inst, fitted, want);
  // A thing with a place on the body (a slung musket, a belt knife) goes there.
  if (preferWear && want === inst.qty && inst.def.slot && items.wornInSlot(p.id, inst.def.slot).length < items.slotCapacity(inst.def.slot)) {
    douse(inst);
    items.moveItem(inst, { owner: p.id, slot: inst.def.slot });
    p.send('text', `You settle ${the(inst)} ${SLOT_LABEL[inst.def.slot]}.`);
    return true;
  }
  const home = homes.find(c => items.fitCount(c, inst) >= (inst.state.tied ? inst.qty : 1));
  if (!home) {
    p.send('error', homes.length ? `You have nowhere that ${the(inst)} will fit.` : `You have no open container to stow ${the(inst)} in. (WEAR a pack or pouch, and OPEN it.)`);
    return false;
  }
  return putInto(p, inst, home, want);
}

function stow(p: Player, arg: string, sheathe: boolean): void {
  const held = items.heldBy(p.id);
  if (!held.length) { p.send('text', 'Your hands are empty.'); return; }
  const word = arg.trim().toLowerCase();
  let list: items.Inst[];
  let wanted = Infinity;
  if (!word) list = sheathe ? held.filter(i => i.def.weapon).slice(0, 1) : [held[0]];
  else if (word === 'all' || word === 'both') list = held;
  else if (word === 'right' || word === 'left') list = held.filter(i => i.slot === `${word}_hand`);
  else {
    const spec = parseTarget(word);
    list = findAll(spec, held, i => items.matchNames(i)).slice(0, 1);
    if (spec.hasQty && !spec.all && Number.isFinite(spec.qty)) wanted = spec.qty;
  }
  if (!list.length) { p.send('error', sheathe && !word ? 'You are not holding a weapon.' : 'You are not holding anything like that.'); return; }
  for (const inst of list) stowOne(p, inst, sheathe || !!inst.def.weapon, wanted);
}

// ─────────────────────────────── Bundles ───────────────────────────────

/** "10 firewood", "all coir", "bundle of hides": a count (or ALL), and whatever words are left to name the goods. */
function countAndWords(arg: string): { n: number | null; all: boolean; spec: TargetSpec } {
  let s = arg.trim().toLowerCase().replace(/^(?:the|my|a|an|some)\s+/, '');
  let n: number | null = null;
  let all = false;
  let m = s.match(/^(?:all|everything|both)(?:\s+(?:of\s+)?(.*))?$/);
  if (m) { all = true; s = (m[1] ?? '').trim(); }
  else if ((m = s.match(/^(\d+)(?:\s+(?:of\s+)?(.*))?$/))) { n = Math.max(1, parseInt(m[1], 10)); s = (m[2] ?? '').trim(); }
  const spec = parseTarget(s.replace(/^(?:the|my|these|those|them|it)\b\s*/, ''));
  return { n, all, spec: { ...spec, ordinal: 1, qty: 1, hasQty: false, all: false } };
}

function kindName(def: ItemDef, qty: number): string {
  return qty === 1 ? def.name : def.plural ?? pluralize(def.name);
}
function otherHand(slot: HandSlot): HandSlot {
  return slot === 'right_hand' ? 'left_hand' : 'right_hand';
}
/** Why this thing can never be part of a bundle (null when it can). */
function unbundleable(inst: items.Inst): string | null {
  if (items.bundleCap(inst.def) <= 1) return `${cap(the(inst))} ${items.many(inst) ? 'are' : 'is'} not the kind of thing that ties up in a bundle. (What fills both arms, a container, or a thing bound to you will not tie into a bundle.)`;
  if (!inst.state.tied && !items.isPlain(inst)) return `${cap(the(inst))} is a thing of its own, weighed and judged singly; it will not go in a bundle with others.`;
  return null;
}

/**
 * BUNDLE — tie loose things of one kind into a bundle, or work loose ones into a bundle already tied.
 * It is done with the hands: the bundle in one, the loose ones in the other.
 */
function bundle(p: Player, arg: string): void {
  const held = items.heldBy(p.id);
  if (!held.length) { p.send('text', 'Your hands are empty. Hold what you mean to tie up: loose things of one kind, or a bundle in one hand and loose ones in the other.'); return; }
  const { n, all, spec } = countAndWords(arg);
  const words = spec.words.filter(w => w !== 'bundle' && w !== 'bundles' && w !== 'of' && w !== 'into' && w !== 'up' && w !== 'together');
  let kind: items.Inst | undefined;
  if (words.length) {
    kind = findMatch({ ...spec, words }, held, i => items.matchNames(i));
    if (!kind) {
      const elsewhere = findMatch({ ...spec, words }, stowedItems(p), i => items.matchNames(i));
      p.send('error', elsewhere ? `You need ${the(elsewhere)} in your hands to tie ${elsewhere.qty > 1 ? 'them' : 'it'} up. (GET ${kindName(elsewhere.def, 2).toUpperCase()} first.)` : 'You are not holding anything like that. (Things are bundled from your hands.)');
      return;
    }
  } else {
    const able = held.filter(i => !unbundleable(i));
    if (!able.length) { p.send('error', unbundleable(held[0]) as string); return; }
    if (able.length === 2 && able[0].defId !== able[1].defId) {
      p.send('error', `You are holding two different things. Say which to tie up: BUNDLE ${kindName(able[0].def, 2).toUpperCase()}, or BUNDLE ${kindName(able[1].def, 2).toUpperCase()}.`);
      return;
    }
    kind = able[0];
  }
  const why = unbundleable(kind);
  if (why) { p.send('error', why); return; }
  const def = kind.def;
  const max = items.bundleCap(def);
  const plural = kindName(def, 2);
  const mine = held.filter(i => i.defId === def.id && !unbundleable(i));
  const tied = mine.filter(i => i.state.tied);
  const loose = mine.filter(i => !i.state.tied);
  if (n !== null && n > max) { p.send('error', `No more than ${max} ${plural} will tie into one bundle.`); return; }
  // A bundle made without naming a number is made to the count traders buy by, where there is one.
  const goal = all ? max : n ?? def.lot ?? max;
  const done = (b: items.Inst, note: string) => {
    p.send('text', `${note}${def.lot && b.qty === def.lot ? ` *(A full lot of ${def.lot}: the count traders buy by.)*` : def.lot && b.state.tied ? ` *(Traders buy these by the bundle of ${def.lot}.)*` : ''}`);
    toRoom(p.roomId, 'text', `${p.name} ties up a bundle of ${plural}.`, p);
    afterGain(p, b);
  };

  // A bundle in one hand and loose ones in the other: work them in.
  if (tied.length === 1 && loose.length === 1) {
    const b = tied[0];
    const l = loose[0];
    const top = n !== null ? Math.min(max, b.qty + n) : all ? max : b.qty < (def.lot ?? max) ? def.lot ?? max : b.qty;
    const add = Math.min(l.qty, top - b.qty);
    if (n !== null && l.qty < n) { p.send('error', `You have only ${l.qty} loose ${kindName(def, l.qty)} in your other hand.`); return; }
    if (add <= 0) {
      p.send('text', `${b.qty >= max ? `The bundle holds ${b.qty} already, and no more will tie into it.`
        : `The bundle is a full lot of ${b.qty} already — the count traders buy by. (BUNDLE ${Math.min(l.qty, max - b.qty)} adds more all the same.)`}${l.qty >= 2 ? ' (To tie another, STOW or DROP this one first.)' : ''}`);
      return;
    }
    items.setQty(b, b.qty + add);
    items.setQty(l, l.qty - add);
    done(b, `You work ${add} more ${kindName(def, add)} into the bundle and pull the tie tight: ${a(b)} now${add < (n ?? add) || items.getItem(l.id) ? `, with ${l.qty} still loose in your other hand` : ''}.`);
    return;
  }
  // Two bundles of a kind: one is fed into the other.
  if (tied.length === 2) {
    const [b, o] = tied[0].qty >= tied[1].qty ? tied : [tied[1], tied[0]];
    const top = n !== null ? Math.min(max, b.qty + n) : all ? max : b.qty < (def.lot ?? max) ? def.lot ?? max : b.qty;
    const add = Math.min(o.qty, top - b.qty);
    if (add <= 0) { p.send('text', `The larger bundle holds ${b.qty} already${b.qty >= max ? ', and no more will tie into it' : ` — a full lot. (BUNDLE ALL ties both together, up to ${max}.)`}`.replace(/([^.)])$/, '$1.')); return; }
    const left = o.qty - add;
    items.setQty(b, b.qty + add);
    items.setQty(o, left);
    done(b, `You untie the smaller bundle and work ${add} of its ${plural} into the other: ${a(b)} now${left > 0 ? `, and ${left === 1 ? `a single ${def.name}` : `a bundle of ${left}`} left over` : ''}.`);
    return;
  }
  // Loose in both hands: gathered into one bundle, with any over left loose.
  if (loose.length === 2) {
    const total = loose[0].qty + loose[1].qty;
    const size = Math.min(total, goal);
    const over = total - size;
    if (n !== null && total < n) { p.send('error', `You are holding only ${total} ${kindName(def, total)}.`); return; }
    if (over > Math.max(def.stack ?? 1, 1)) { p.send('error', `That is more ${plural} than you can manage at once: put one handful down, and BUNDLE ${goal} from the other.`); return; }
    // The tied bundle settles in the hand the player favours.
    const fav = p.handed === 'left' ? 'left_hand' : 'right_hand';
    const [b, o] = loose[0].slot === fav ? loose : [loose[1], loose[0]];
    items.setQty(b, size);
    items.tie(b);
    items.setQty(o, over);
    done(b, `You gather the ${plural} from both hands, square them up and tie them: ${a(b)}${over > 0 ? `, with ${over} left loose` : ''}.`);
    return;
  }
  // One handful.
  if (tied.length === 1) {
    p.send('text', `${cap(the(tied[0]))} is tied already. Hold loose ${plural} in your other hand and BUNDLE to add to it; UNBUNDLE takes one out.`);
    return;
  }
  const l = loose[0];
  if (l.qty < 2) { p.send('text', `One ${def.name} is not a bundle. Hold more of them — in one hand, or some in each.`); return; }
  if (n !== null && l.qty < n) { p.send('error', `You are holding only ${l.qty} ${kindName(def, l.qty)}.`); return; }
  const free = items.freeHand(p.id);
  if (!free) {
    const other = items.inHand(p.id, otherHand(l.slot as HandSlot));
    p.send('error', `Tying a bundle takes both hands. (STOW or DROP ${other ? the(other) : 'what is in your other hand'} first.)`);
    return;
  }
  const size = Math.min(l.qty, goal);
  if (size < 2) { p.send('text', 'A bundle is two things or more.'); return; }
  if (size >= l.qty) {
    items.tie(l);
    done(l, `You square up the ${plural} and tie them round: ${a(l)}.`);
    return;
  }
  const rest = l.qty - size;
  const b = items.splitOff(l, size);
  items.moveItem(b, { owner: p.id, slot: free });
  items.tie(b);
  done(b, `You count out ${size} ${plural} and tie them round: ${a(b)} in your ${HAND_NAME[free]}, and ${rest} left loose in your ${HAND_NAME[l.slot as HandSlot]}.`);
}

/** UNBUNDLE — take one thing (or several) out of a bundle in hand, or untie it altogether. */
function unbundle(p: Player, arg: string): void {
  const { n, all, spec } = countAndWords(arg);
  const words = spec.words.filter(w => w !== 'bundle' && w !== 'bundles' && w !== 'of' && w !== 'from' && w !== 'out');
  const named = { ...spec, words };
  const bundles = items.heldBy(p.id).filter(i => items.isBundle(i));
  const b = findMatch(named, bundles, i => items.matchNames(i));
  if (!b) {
    const packed = findMatch(named, stowedItems(p).filter(i => items.isBundle(i)), i => items.matchNames(i));
    const held = words.length ? findMatch(named, items.heldBy(p.id), i => items.matchNames(i)) : undefined;
    p.send('error', packed ? `${cap(the(packed))} is packed away. Take it in hand first. (GET BUNDLE)`
      : held ? `${cap(the(held))} ${held.qty > 1 ? 'are' : 'is'} not tied in a bundle.` : 'You are not holding a bundle.');
    return;
  }
  const def = b.def;
  const plural = kindName(def, 2);
  if (all || (n !== null && n >= b.qty)) {
    const count = b.qty;
    items.untie(b);
    p.send('text', `You slip the tie and the bundle comes apart: ${count} ${plural}, loose in your ${HAND_NAME[b.slot as HandSlot]}.`);
    toRoom(p.roomId, 'text', `${p.name} unties a bundle of ${plural}.`, p);
    return;
  }
  const take = n ?? 1;
  const slot = otherHand(b.slot as HandSlot);
  const other = items.inHand(p.id, slot);
  if (b.def.hands === 2 || (other && !(items.canStackWith(other, b) || (other.defId === b.defId && items.isPlain(other))))) {
    p.send('error', `You need a free hand to draw anything out of the bundle. (STOW or DROP ${other ? the(other) : 'something'} — or UNBUNDLE ALL to untie it where it is.)`);
    return;
  }
  if (other && other.qty + take > (def.stack ?? 1)) { p.send('error', `Your other hand cannot hold ${take} more ${kindName(def, take)}.`); return; }
  const part = items.splitOff(b, take);
  items.place(part, { owner: p.id, slot });
  const left = items.getItem(b.id);
  const rest = !left ? '' : left.state.tied ? `, leaving ${a(left)}` : `, leaving a single ${def.name} with nothing to tie it to`;
  p.send('text', `You draw ${take === 1 ? withArticleOf(def) : `${take} ${plural}`} out of the bundle${rest}.`);
  toRoom(p.roomId, 'text', `${p.name} draws something out of a bundle of ${plural}.`, p);
}

function withArticleOf(def: ItemDef): string {
  if (def.article === '') return def.name;
  return `${def.article ?? (/^[aeiou]/i.test(def.name) ? 'an' : 'a')} ${def.name}`;
}

// ─────────────────────────────── Hands ───────────────────────────────

function swap(p: Player): void {
  const r = items.inHand(p.id, 'right_hand');
  const l = items.inHand(p.id, 'left_hand');
  if (!r && !l) { p.send('text', 'Your hands are empty.'); return; }
  if ((r && r.def.hands === 2) || (l && l.def.hands === 2)) { p.send('text', 'You shift your grip on the load; it takes both hands either way.'); return; }
  if (r) items.moveItem(r, { owner: p.id, slot: 'left_hand' });
  if (l) items.moveItem(l, { owner: p.id, slot: 'right_hand' });
  p.send('text', `You swap hands. Right: ${l ? a(l) : 'empty'}. Left: ${r ? a(r) : 'empty'}.`);
}

function handsText(p: Player): string {
  const r = items.inHand(p.id, 'right_hand');
  const l = items.inHand(p.id, 'left_hand');
  const both = (r && r.def.hands === 2) || (l && l.def.hands === 2);
  if (both) return `You are carrying ${items.nameOf((r ?? l) as items.Inst, { notes: true })} in both arms.`;
  return `Right hand: ${r ? items.nameOf(r, { notes: true }) : 'empty'}.\nLeft hand: ${l ? items.nameOf(l, { notes: true }) : 'empty'}.`;
}

function containerLines(c: items.Inst, indent: string): string[] {
  if (!c.def.container) return [];
  if (!items.isOpen(c)) return [];
  const inside = items.contentsOf(c);
  if (!inside.length) return [`${indent}(empty)`];
  return inside.map(i => `${indent}${items.nameOf(i, { notes: true })}`);
}

function inventoryText(p: Player): string {
  const lines: string[] = ['**You are holding**'];
  const r = items.inHand(p.id, 'right_hand');
  const l = items.inHand(p.id, 'left_hand');
  const both = (r && r.def.hands === 2) || (l && l.def.hands === 2);
  if (both) {
    lines.push(`  Both arms: ${items.nameOf((r ?? l) as items.Inst, { notes: true })}`);
  } else {
    lines.push(`  Right hand: ${r ? items.nameOf(r, { notes: true }) : 'nothing'}`);
    if (r) lines.push(...containerLines(r, '      '));
    lines.push(`  Left hand: ${l ? items.nameOf(l, { notes: true }) : 'nothing'}`);
    if (l) lines.push(...containerLines(l, '      '));
  }
  const worn = items.wornBy(p.id);
  lines.push('**You are wearing**');
  if (!worn.length) lines.push('  nothing at all');
  for (const slot of WEAR_SLOTS) {
    for (const i of worn.filter(w => w.slot === slot)) {
      lines.push(`  ${items.nameOf(i, { notes: true })} — ${SLOT_LABEL[slot as WearSlot]}`);
      lines.push(...containerLines(i, '      '));
    }
  }
  const w = Math.round(items.carriedWeight(p.id) * 10) / 10;
  const capy = ch.carryCap(p);
  lines.push(`**Purse:** ${money(p.coins)}.  **Load:** ${w} of ${capy} lb${w > capy ? ' — *overloaded*' : ''}.`);
  return lines.join('\n');
}

function inventoryData(p: Player): unknown {
  const node = (i: items.Inst): unknown => ({
    id: i.id, name: items.nameOf(i, { notes: true }), slot: i.slot,
    contents: i.def.container && items.isOpen(i) ? items.contentsOf(i).map(node) : undefined,
    container: !!i.def.container, open: i.def.container ? items.isOpen(i) : undefined,
  });
  return {
    inventory: {
      right: items.inHand(p.id, 'right_hand') ? node(items.inHand(p.id, 'right_hand') as items.Inst) : null,
      left: items.inHand(p.id, 'left_hand') ? node(items.inHand(p.id, 'left_hand') as items.Inst) : null,
      worn: items.wornBy(p.id).map(node),
      coins: p.coins, weight: Math.round(items.carriedWeight(p.id)), cap: ch.carryCap(p),
    },
  };
}

// ─────────────────────────────── Wear / remove / wield ───────────────────────────────

function meetsReq(p: Player, inst: items.Inst): string | null {
  const req = inst.def.req;
  if (!req) return null;
  if (req.level && p.level < req.level) return `You need to be level ${req.level} to use ${the(inst)}.`;
  if (req.skill && ch.skillRank(p, req.skill[0]) < req.skill[1]) return `You need ${world.skills.get(req.skill[0])?.name ?? req.skill[0]} ${req.skill[1]} to use ${the(inst)}.`;
  if (req.attr && ch.attr(p, req.attr[0]) < req.attr[1]) return `You need ${req.attr[0]} ${req.attr[1]} to use ${the(inst)}.`;
  return null;
}

function wear(p: Player, arg: string): void {
  if (!arg.trim()) { p.send('text', 'Wear what?'); return; }
  const spec = parseTarget(arg);
  const inst = fetchToHand(p, spec, { whole: false, filter: i => !!i.def.slot || !!i.def.armor?.shield, missing: 'You have nothing like that to put on.' });
  if (!inst) return;
  if (inst.def.armor?.shield && !inst.def.slot) { p.send('text', `${cap(the(inst))} is carried on the arm, not worn — keep it in your off hand.`); return; }
  const slot = inst.def.slot as WearSlot;
  const req = meetsReq(p, inst);
  if (req) { p.send('error', req); return; }
  const there = items.wornInSlot(p.id, slot);
  if (there.length >= items.slotCapacity(slot)) {
    p.send('error', `You are already wearing ${listJoin(there.map(i => the(i)))} ${SLOT_LABEL[slot]}. (REMOVE ${there.length > 1 ? 'one' : 'it'} first.)`);
    return;
  }
  const one = items.splitOff(inst, 1);
  items.moveItem(one, { owner: p.id, slot });
  const verb = one.def.container ? (slot === 'back' || slot === 'shoulder' ? 'shoulder' : 'fasten on') : 'put on';
  p.send('text', `You ${verb} ${the(one)}.`);
  toRoom(p.roomId, 'text', `${p.name} puts on ${a(one)}.`, p);
}

function remove(p: Player, arg: string): void {
  if (!arg.trim()) { p.send('text', 'Remove what?'); return; }
  const spec = parseTarget(arg);
  // What comes off goes into a hand, and there are only two of those.
  if (bareAll(spec)) { p.send('text', `One thing at a time: whatever you take off, you must hold. (You are wearing ${listJoin(items.wornBy(p.id).map(i => the(i))) || 'nothing'}.)`); return; }
  const inst = findMatch(spec, items.wornBy(p.id), i => items.matchNames(i));
  if (!inst) { p.send('error', 'You are not wearing anything like that.'); return; }
  const hand = handFor(p, inst);
  if (!hand) { p.send('error', `You need a free hand to take off ${the(inst)}. (DROP or STOW something.)`); return; }
  items.moveItem(inst, { owner: p.id, slot: hand });
  p.send('text', `You take off ${the(inst)} and hold ${it(inst)} in your ${HAND_NAME[hand]}.`);
  toRoom(p.roomId, 'text', `${p.name} takes off ${a(inst)}.`, p);
}

function wield(p: Player, arg: string): void {
  if (bareAll(parseTarget(arg))) arg = '';
  const spec = parseTarget(arg || 'weapon');
  const isWeapon = (i: items.Inst) => !!i.def.weapon;
  const already = arg.trim() ? findMatch(spec, items.heldBy(p.id), i => items.matchNames(i)) : items.heldBy(p.id).find(isWeapon);
  if (already) { p.send('text', `You already have ${the(already)} in your ${HAND_NAME[already.slot as HandSlot]}.`); return; }
  const pool = [...items.wornBy(p.id), ...stowedItems(p)];
  const inst = arg.trim() ? findMatch(spec, pool, i => items.matchNames(i)) : pool.find(isWeapon);
  if (!inst) { p.send('error', arg.trim() ? 'You are not carrying anything like that.' : 'You have no weapon to draw.'); return; }
  const req = meetsReq(p, inst);
  if (req) { p.send('error', req); return; }
  const r = items.inHand(p.id, 'right_hand');
  const l = items.inHand(p.id, 'left_hand');
  if (inst.def.weapon?.twoHanded && (r || l)) { p.send('error', `${cap(the(inst))} takes both hands. (Empty them first.)`); return; }
  const hand = handFor(p, inst);
  if (!hand) { p.send('error', FULL_HANDS); return; }
  const source = inst.containerId != null ? items.getItem(inst.containerId) : undefined;
  const drawn = items.place(inst, { owner: p.id, slot: hand });
  p.send('text', `You ${source ? `draw ${the(drawn)} from your ${items.bareName(source)}` : `take ${the(drawn)} in hand`}${hand === 'left_hand' ? ', left-handed' : ''}.`);
  toRoom(p.roomId, 'text', `${p.name} ${drawn.def.weapon ? 'draws' : 'takes out'} ${a(drawn)}.`, p);
}

// ─────────────────────────────── Open / close / lock ───────────────────────────────

function findContainer(p: Player, arg: string): items.Inst | undefined {
  return findMatch(parseTarget(arg), reachableContainers(p), i => items.matchNames(i));
}

function openClose(p: Player, arg: string, open: boolean, verb: string): void {
  if (!arg.trim()) { p.send('text', `${cap(verb)} what?`); return; }
  const c = findContainer(p, arg);
  if (!c) {
    if (tryFeatureAction(p, verb, arg)) return;
    p.send('error', `You see nothing like that to ${verb}.`);
    return;
  }
  if (c.def.container?.closable === false) { p.send('text', `${cap(the(c))} has no lid or fastening.`); return; }
  if (open) {
    if (c.state.locked) { p.send('text', `${cap(the(c))} is locked. (UNLOCK it — or a deft hand might PICK the lock.)`); return; }
    if (c.state.open) { p.send('text', `${cap(the(c))} is already open.`); return; }
    c.state.open = true;
    items.saveState(c);
    const inside = items.contentsOf(c);
    p.send('text', `You open ${the(c)}. ${inside.length ? `Inside: ${listJoin(inside.map(i => items.nameOf(i)))}.` : 'It is empty.'}`);
  } else {
    if (!c.state.open) { p.send('text', `${cap(the(c))} is already closed.`); return; }
    c.state.open = false;
    items.saveState(c);
    p.send('text', `You close ${the(c)}.`);
  }
  if (c.ownerId !== p.id) toRoom(p.roomId, 'text', `${p.name} ${open ? 'opens' : 'closes'} ${the(c)}.`, p);
}

function lockUnlock(p: Player, arg: string, lock: boolean): void {
  const parts = splitOn(arg, ['with', 'using']);
  const c = findContainer(p, parts ? parts[0] : arg);
  if (!c) {
    if (tryFeatureAction(p, lock ? 'lock' : 'unlock', arg)) return;
    p.send('error', 'You see nothing like that here.');
    return;
  }
  if (!c.def.container?.lockable && !c.state.key) { p.send('text', `${cap(the(c))} has no lock.`); return; }
  if (lock === !!c.state.locked) { p.send('text', `${cap(the(c))} is already ${lock ? 'locked' : 'unlocked'}.`); return; }
  const keyId = c.state.key;
  const key = keyId ? items.findCarried(p.id, keyId) : items.carriedDeep(p.id).find(i => i.def.type === 'key' && (i.def.tags ?? []).includes('skeleton'));
  if (!key) { p.send('text', `You have no key that fits ${the(c)}.${lock ? '' : ' (A deft hand might PICK the lock.)'}`); return; }
  c.state.locked = lock;
  if (lock) c.state.open = false;
  items.saveState(c);
  p.send('text', `You ${lock ? 'lock' : 'unlock'} ${the(c)} with ${the(key)}.`);
  toRoom(p.roomId, 'text', `${p.name} ${lock ? 'locks' : 'unlocks'} ${the(c)}.`, p);
}

export function pickLock(p: Player, arg: string): void {
  const text = arg.replace(/^\s*(the\s+)?lock\s*(on|of)?\s*/i, '').trim();
  const pool = reachableContainers(p).filter(c => c.state.locked);
  const c = text ? findMatch(parseTarget(text), pool, i => items.matchNames(i)) : pool[0];
  if (!c) { p.send('error', 'There is nothing locked here to work on.'); return; }
  const tool = items.heldTool(p.id, 'lockpick');
  if (!tool) { p.send('error', items.carriedTool(p.id, 'lockpick') ? 'You need your lockpick in hand.' : 'You need a lockpick for that.'); return; }
  const difficulty = c.state.pick;
  if (difficulty === undefined || difficulty >= 999) { p.send('text', `The lock on ${the(c)} is beyond any pick.`); return; }
  // A spoiled attempt leaves the fingers no good for a spell; practice shortens it.
  const wait = ch.cooldownLeft(p, `picklock:${c.id}`);
  if (wait > 0) { p.send('text', `You have just fumbled that lock. Steady your hands a moment. (${Math.ceil(wait)}s)`); return; }
  const room = world.rooms.get(p.roomId);
  if ((room?.flags ?? []).includes('safe') && !c.ownerId && c.fixtureKey && !c.fixtureKey.startsWith('tent:')) {
    // Picking locks under the eyes of the watch is a quick way to lose standing.
    const faction = world.regions.get(room?.region ?? '')?.faction;
    if (faction) ch.changeRep(p, faction, -1, true);
  }
  p.send('text', `You slide the pick into the lock of ${the(c)} and feel for the wards...`);
  toRoom(p.roomId, 'text', `${p.name} crouches over ${the(c)}, working at the lock.`, p);
  voc.work(p, 3, () => {
    if (!items.getItem(c.id) || !c.state.locked) return;
    const res = ch.skillCheck(p, 'lockpicking', difficulty, (tool.def.tier ?? 1) * 3);
    ch.gainSkill(p, 'lockpicking', res.success ? 12 : 4, difficulty);
    if (res.success) {
      c.state.locked = false;
      items.saveState(c);
      p.send('text', `*Click.* The lock of ${the(c)} gives.`);
      ch.gainXp(p, 8 + Math.round(difficulty / 2), true);
    } else {
      const cd = Math.max(5, 30 - Math.floor(ch.skillRank(p, 'lockpicking') / 4));
      ch.setCooldown(p, `picklock:${c.id}`, cd);
      if (res.margin < -40) {
        p.send('text', 'The pick snaps off in the lock with a tiny, final sound.');
        items.setQty(tool, tool.qty - 1);
      } else {
        p.send('text', `The wards slip away from the pick. You will have to try again. (Your fingers want ${cd}s to steady.)`);
      }
    }
  });
}

// ─────────────────────────────── Giving and trading ───────────────────────────────

function giveCoins(p: Player, amount: number, toText: string): void {
  if (amount <= 0) { p.send('error', 'Give how much?'); return; }
  if (amount > p.coins) { p.send('error', `You do not have ${money(amount)}.`); return; }
  const other = findPlayerHere(p, toText);
  if (!other) { p.send('error', findNpc(p, toText) ? 'They wave your money away. (If you owe them for something, BUY it.)' : 'You do not see them here.'); return; }
  if (other.ignores.has(p.id)) { p.send('text', `${other.name} will not take anything from you.`); return; }
  ch.addCoins(p, -amount);
  ch.addCoins(other, amount);
  p.send('text', `You give ${money(amount)} to ${other.name}.`);
  other.send('loot', `${p.name} gives you ${money(amount)}.`);
  toRoom(p.roomId, 'text', `${p.name} hands some money to ${other.name}.`, [p, other]);
}

function give(p: Player, arg: string): void {
  const parts = splitOn(arg, ['to']);
  if (!parts) {
    // GIVE <thing> with nobody named: an altar or offering place here may take it.
    if (arg.trim() && tryFeatureAction(p, 'give', arg)) return;
    p.send('text', 'Give what to whom? (GIVE <thing> TO <someone>)');
    return;
  }
  const [what, whom] = parts;
  const spec = parseTarget(what);
  // GIVE ALL TO <someone>: what is in each hand, one after the other.
  if (bareAll(spec)) {
    const inHand = items.heldBy(p.id);
    if (!inHand.length) { p.send('text', EMPTY_HANDS); return; }
    if (!findNpc(p, whom) && !findPlayerHere(p, whom)) { p.send('error', 'You do not see them here.'); return; }
    for (const each of inHand) handOver(p, each, spec, whom);
    return;
  }
  let inst = findMatch(spec, items.heldBy(p.id), i => items.matchNames(i));
  if (!inst) {
    const amount = /\d/.test(what) ? parseMoney(what) : null;
    if (amount !== null) { giveCoins(p, amount, whom); return; }
    inst = fetchToHand(p, spec, { whole: spec.all, bundle: !spec.hasQty, missing: 'You have nothing like that to give.' }) ?? undefined;
    if (!inst) return;
  }
  handOver(p, inst, spec, whom);
}

function handOver(p: Player, inst: items.Inst, spec: TargetSpec, whom: string): void {
  let qty = spec.all ? inst.qty : spec.hasQty ? Math.min(spec.qty, inst.qty) : inst.state.tied ? inst.qty : 1;
  const npc = findNpc(p, whom);
  if (npc) {
    // GIVE ORE TO THE SMITH, when the smith is waiting for eight lumps, hands over what the errand still wants and no more.
    if (!spec.all && !spec.hasQty && !inst.state.tied) qty = Math.max(qty, Math.min(inst.qty, npcs.deliveryNeed(p, npc, inst)));
    if (inst.def.bound && !npcs.wantsItem(p, npc, inst)) { p.send('error', `You cannot part with ${the(inst)} — not to ${npc.name}, at any rate.`); return; }
    if (!npcs.giveToNpc(p, npc, inst, qty)) { p.send('text', `${npc.name} has no use for that, and hands it back.`); return; }
    // GIVE 3 TENTS: things that will not stack are handed over one after another, as far as the number asked for goes.
    let left = spec.hasQty && !spec.all && Number.isFinite(spec.qty) ? spec.qty - qty : 0;
    for (let guard = 0; left > 0 && guard < 40; guard++) {
      const more = { ...spec, qty: left };
      if (!findMatch(more, [...items.heldBy(p.id), ...stowedItems(p)], i => items.matchNames(i))) break;
      const next = fetchToHand(p, more, { bundle: false });
      if (!next || (next.def.bound && !npcs.wantsItem(p, npc, next))) break;
      const n = Math.min(left, next.qty);
      if (!npcs.giveToNpc(p, npc, next, n)) break;
      left -= n;
    }
    return;
  }
  const other = findPlayerHere(p, whom);
  if (!other) { p.send('error', 'You do not see them here.'); return; }
  if (inst.def.bound) { p.send('error', `You cannot part with ${the(inst)}.`); return; }
  if (other.isDown) { p.send('error', `${other.name} is in no state to take anything.`); return; }
  if (other.ignores.has(p.id)) { p.send('text', `${other.name} will not take anything from you.`); return; }
  const hand = handFor(other, inst);
  if (!hand) { p.send('text', `${other.name}'s hands are full.`); other.send('text', `${p.name} tries to hand you ${a(inst, qty)}, but your hands are full.`); return; }
  if (tooHeavy(other, inst, qty)) { p.send('text', `${other.name} cannot carry any more.`); return; }
  const name = a(inst, qty);
  const part = items.splitOff(inst, qty);
  const theirs = items.place(part, { owner: other.id, slot: hand });
  p.send('text', `You give ${name} to ${other.name}.`);
  other.send('loot', `${p.name} gives you ${name}.`);
  toRoom(p.roomId, 'text', `${p.name} gives ${name} to ${other.name}.`, [p, other]);
  afterGain(other, theirs);
  ch.sendVitals(other);
}

function offer(p: Player, arg: string): void {
  // OFFER <thing> TO <player> FOR <price>
  const m = arg.match(/^(.+?)\s+to\s+(\S+)\s+for\s+(.+)$/i);
  if (!m) {
    // OFFER <thing> at a shrine or altar is an offering, not a sale.
    if (arg.trim() && tryFeatureAction(p, 'offer', arg)) return;
    p.send('text', 'Offer what, to whom, for how much? (OFFER <thing> TO <player> FOR <price>, e.g. OFFER SAPPHIRE TO ARJUN FOR 3 RIX)');
    return;
  }
  const spec = parseTarget(m[1]);
  const inst = findMatch(spec, items.heldBy(p.id), i => items.matchNames(i));
  if (!inst) { p.send('error', 'Hold what you want to sell in your hand first.'); return; }
  if (inst.def.bound) { p.send('error', `You cannot part with ${the(inst)}.`); return; }
  const other = findPlayerHere(p, m[2]);
  if (!other) { p.send('error', 'You do not see them here.'); return; }
  const price = parseMoney(m[3]);
  if (price === null || price < 0) { p.send('error', 'Name a price, such as 20 CHALLIS, 5 FANAMS or 2 RIX.'); return; }
  if (other.ignores.has(p.id)) { p.send('text', `${other.name} is not interested.`); return; }
  const qty = spec.all ? inst.qty : spec.hasQty ? Math.min(spec.qty, inst.qty) : inst.qty;
  other.offer = { fromId: p.id, fromName: p.name, instId: inst.id, qty, price, kind: 'item', expires: Date.now() + 60000 };
  p.send('text', `You offer ${a(inst, qty)} to ${other.name} for ${money(price)}.`);
  other.send('text', `**${p.name} offers you ${a(inst, qty)} for ${money(price)}.** (ACCEPT or DECLINE within a minute. EXAMINE it first if you like.)`);
}

/** Complete a sale offered by another player. Called by ACCEPT. */
export function acceptItemOffer(p: Player): void {
  const o = p.offer;
  if (!o) return;
  p.offer = null;
  const seller = players.get(o.fromId);
  const inst = items.getItem(o.instId);
  if (!seller || seller.roomId !== p.roomId) { p.send('error', 'They are no longer here.'); return; }
  if (!inst || inst.ownerId !== seller.id || (inst.slot !== 'right_hand' && inst.slot !== 'left_hand') || inst.qty < o.qty) {
    p.send('error', `${seller.name} no longer has it in hand.`);
    return;
  }
  if (p.coins < o.price) { p.send('error', `You cannot afford ${money(o.price)}.`); seller.send('text', `${p.name} cannot afford it.`); return; }
  const hand = handFor(p, inst);
  // No hand free, or too much to carry: the offer stands for its minute, so the buyer can make room and ACCEPT again.
  if (!hand) { p.offer = o; p.send('error', FULL_HANDS); return; }
  if (tooHeavy(p, inst, o.qty)) { p.offer = o; p.send('error', 'That is more than you can carry.'); return; }
  const name = a(inst, o.qty);
  ch.addCoins(p, -o.price);
  ch.addCoins(seller, o.price);
  const part = items.splitOff(inst, o.qty);
  const mine = items.place(part, { owner: p.id, slot: hand });
  p.send('loot', `You pay ${seller.name} ${money(o.price)} and take ${name}.`);
  seller.send('loot', `${p.name} pays you ${money(o.price)} for ${name}.`);
  toRoom(p.roomId, 'text', `${p.name} buys ${name} from ${seller.name}.`, [p, seller]);
  afterGain(p, mine);
  ch.sendVitals(seller);
}

// ─────────────────────────────── Eating, drinking, using ───────────────────────────────

const CONSUME_WORDS: Record<string, string[]> = {
  eat: ['eat'], drink: ['drink'], apply: ['apply'], smoke: ['smoke'], chew: ['chew', 'eat'],
};

function consume(p: Player, arg: string, verb: string): void {
  if (!arg.trim()) { p.send('text', `${cap(verb)} what?`); return; }
  const spec = parseTarget(arg);
  const inst = fetchToHand(p, spec, { filter: i => !!i.def.consume, missing: `You have nothing like that to ${verb}.` });
  if (!inst) return;
  const c = inst.def.consume;
  if (!c) return;
  const proper = c.verb ?? 'eat';
  if (verb !== 'use' && verb !== 'consume' && !(CONSUME_WORDS[proper] ?? [proper]).includes(verb)) {
    p.send('text', `You cannot ${verb} ${the(inst)}. (Try ${proper.toUpperCase()}.)`);
    return;
  }
  if (inst.def.type === 'medicine') {
    const wait = ch.cooldownLeft(p, 'medicine');
    if (wait > 0) { p.send('text', 'Give the last dose a moment to work.'); return; }
    ch.setCooldown(p, 'medicine', 6);
  }
  const name = a(inst, 1);
  const hand = inst.slot as HandSlot;
  items.setQty(inst, inst.qty - 1);
  const past = proper === 'eat' ? 'eat' : proper === 'drink' ? 'drink' : proper === 'apply' ? 'apply' : proper;
  p.send('text', c.msg ?? `You ${past} ${name}.`);
  toRoom(p.roomId, 'text', `${p.name} ${past === 'apply' ? 'applies' : `${past}s`} ${name}.`, p);
  if (c.heal) { const before = p.hp; p.hp = Math.min(ch.maxHp(p), p.hp + c.heal * (inst.def.type === 'medicine' ? 1 + ch.skillRank(p, 'medicine') / 200 : 1)); if (p.hp > before) p.send('status', `You feel better. (+${Math.round(p.hp - before)} health)`); }
  if (c.stamina) p.sp = Math.min(ch.maxSp(p), p.sp + c.stamina);
  if (c.focus) p.fp = Math.min(ch.maxFp(p), p.fp + c.focus);
  if (c.status) ch.addStatus(p, c.status[0], c.status[1], c.status[2] ?? 1);
  for (const cure of c.cures ?? []) ch.removeStatus(p, cure);
  if (c.leaves && world.items.has(c.leaves)) {
    const stillHolding = items.inHand(p.id, hand);
    if (!stillHolding) items.createItem(c.leaves, 1, { owner: p.id, slot: hand });
    else items.giveItem(ch.receiver(p), c.leaves, 1);
  }
  quests.questEvent(p, 'use', inst.defId, 1, { tags: inst.def.tags });
}

function use(p: Player, arg: string): void {
  if (!arg.trim()) { p.send('text', 'Use what?'); return; }
  const parts = splitOn(arg, ['on', 'with', 'at', 'in']);
  if (parts && tryFeatureAction(p, 'use', arg)) return;
  const spec = parseTarget(parts ? parts[0] : arg);
  const pool = [...items.heldBy(p.id), ...stowedItems(p), ...items.wornBy(p.id)];
  let any = findMatch(spec, pool, i => items.matchNames(i));
  if (!any) {
    if (tryFeatureAction(p, 'use', arg)) return;
    p.send('error', 'You have nothing like that.');
    return;
  }
  // "use oyster", with an oyster knife in hand and oysters in the pack: prefer the thing that can actually be used.
  if (spec.ordinal <= 1 && !any.def.use && !any.def.consume && !any.def.light && !any.def.read) {
    const others = findAll(spec, pool, i => items.matchNames(i));
    any = others.find(i => !!i.def.use) ?? others.find(i => !!i.def.consume || !!i.def.light || !!i.def.read) ?? any;
  }
  if (any.def.use) {
    const inst = fetchToHand(p, spec, { filter: i => !!i.def.use });
    if (!inst) return;
    const u = inst.def.use as NonNullable<typeof inst.def.use>;
    if (u.if && !check(u.if, { p })) { p.send('text', u.else ?? 'Nothing comes of it.'); return; }
    if (u.consume) items.setQty(inst, inst.qty - 1);
    apply(u.do, { p, stow: true });
    quests.questEvent(p, 'use', inst.defId, 1, { tags: inst.def.tags });
    return;
  }
  if (any.def.consume) { consume(p, parts ? parts[0] : arg, 'use'); return; }
  if (any.def.light) { light(p, parts ? parts[0] : arg, !any.state.lit); return; }
  if (any.def.read) { p.send('text', `You read ${the(any)}:\n${any.def.read}`); return; }
  if (tryFeatureAction(p, 'use', arg)) return;
  p.send('text', `You are not sure how to use ${the(any)} just like that. (Tools are used by the work they do: MINE, FISH, MAKE and so on.)`);
}

// ─────────────────────────────── Light ───────────────────────────────

function light(p: Player, arg: string, on: boolean): void {
  const isLight = (i: items.Inst) => !!i.def.light;
  const spec = parseTarget(arg || 'light');
  if (!on) {
    const lit = (arg.trim() ? findAll(spec, items.ownedBy(p.id), i => items.matchNames(i)) : items.ownedBy(p.id)).find(i => i.state.lit);
    if (!lit) { p.send('text', 'You have no light burning.'); return; }
    douse(lit);
    p.send('text', `You put out ${the(lit)}.`);
    toRoom(p.roomId, 'text', `${p.name} puts out ${a(lit)}.`, p);
    return;
  }
  let inst = arg.trim() ? fetchToHand(p, spec, { filter: isLight, whole: false, worn: true, missing: 'You have nothing like that to light.' })
    : items.heldBy(p.id).find(isLight) ?? fetchToHand(p, parseTarget('torch'), { filter: isLight, missing: 'You have nothing to light. (A torch or a lamp.)' });
  if (!inst?.def.light) return;
  if (inst.state.lit) { p.send('text', `${cap(the(inst))} is already burning.`); return; }
  const fuelLeft = inst.state.fuel ?? inst.def.light.minutes;
  if (fuelLeft <= 0) { p.send('text', `${cap(the(inst))} is out of ${inst.def.light.fuel ? 'oil. (REFILL it.)' : 'life.'}`); return; }
  const room = world.rooms.get(p.roomId);
  if ((room?.flags ?? []).includes('underwater')) { p.send('text', 'Not under water!'); return; }
  // A flame already burning is used before the tinderbox is troubled.
  const how = items.ownedBy(p.id).some(i => i.state.lit) ? 'You touch it to the flame you carry.'
    : voc.stationsHere(p.roomId).has('fire') ? 'You hold it to the fire.'
      : items.carriedTool(p.id, 'tinderbox') ? 'You strike a light.' : '';
  if (!how) { p.send('error', 'You have nothing to light it with. (A tinderbox — or any fire, hearth or brazier where you stand.)'); return; }
  if (inst.qty > 1) {
    // One is lit, not the handful: it is drawn out into the other hand.
    const free = items.freeHand(p.id);
    if (!free) { p.send('error', `You need a free hand to draw one out of ${the(inst)} and light it.`); return; }
    const one = items.splitOff(inst, 1);
    items.moveItem(one, { owner: p.id, slot: free });
    inst = one;
  }
  inst.state.lit = true;
  inst.state.fuel = fuelLeft;
  items.saveState(inst);
  p.send('text', `${how} ${cap(the(inst))} catches and burns up, pushing the dark back.`);
  toRoom(p.roomId, 'text', `${p.name} lights ${a(inst)}.`, p);
}

/** Fresh water within reach: a river, a tank, or a well. */
function freshWaterHere(p: Player): boolean {
  const room = world.rooms.get(p.roomId);
  if (!room) return false;
  if (['river', 'lake', 'swamp'].includes(room.terrain)) return true;
  if (voc.stationsHere(room.id).has('well')) return true;
  return (room.flags ?? []).includes('water') && !['sea', 'beach', 'underwater'].includes(room.terrain);
}

function refill(p: Player, arg: string): void {
  // Water vessels first: FILL GOURD at a well or a stream.
  const vessels = items.carriedDeep(p.id).filter(i => i.def.fill && world.items.has(i.def.fill));
  const vessel = arg.trim() ? findMatch(parseTarget(arg), vessels, i => items.matchNames(i)) : undefined;
  const pool = items.carriedDeep(p.id).filter(i => i.def.light?.fuel);
  if (vessel || (!arg.trim() && !pool.length && vessels.length)) {
    const v = vessel ?? vessels[0];
    if (!freshWaterHere(p)) { p.send('error', 'There is no fresh water here. Find a well, a stream or a tank.'); return; }
    const n = v.qty;
    const full = world.items.get(v.def.fill as string) as ItemDef;
    const name = items.nameOf(v, { qty: n });
    items.setQty(v, 0);
    const res = items.giveItem(ch.receiver(p), full.id, n);
    p.send('text', `You fill ${name} with clean water.${items.givePhrase(res)}`);
    toRoom(p.roomId, 'text', `${p.name} fills ${n === 1 ? 'a water vessel' : 'some water vessels'}.`, p);
    return;
  }
  const lamp = arg.trim() ? findMatch(parseTarget(arg), pool, i => items.matchNames(i)) : pool[0];
  if (!lamp?.def.light?.fuel) { p.send('error', vessels.length ? 'Fill what? (FILL <vessel> at fresh water, or REFILL <lamp> with oil.)' : 'You have no lamp that takes oil, and no empty vessel to fill.'); return; }
  if (items.consumeCarried(p.id, lamp.def.light.fuel, 1) < 1) { p.send('error', `You have no ${items.refLabel(lamp.def.light.fuel)} to fill it with.`); return; }
  lamp.state.fuel = lamp.def.light.minutes;
  items.saveState(lamp);
  p.send('text', `You fill ${the(lamp)}. It will burn for about ${lamp.def.light.minutes} minutes.`);
}

function empty(p: Player, arg: string): void {
  const parts = splitOn(arg, ['into', 'in']);
  const src = findMatch(parseTarget(parts ? parts[0] : arg), [...items.heldBy(p.id), ...items.wornBy(p.id)].filter(i => i.def.container), i => items.matchNames(i));
  if (!src) { p.send('error', 'You are not carrying a container like that.'); return; }
  if (!items.isOpen(src)) { p.send('error', `${cap(the(src))} is closed.`); return; }
  const inside = items.contentsOf(src);
  if (!inside.length) { p.send('text', `${cap(the(src))} is already empty.`); return; }
  if (parts) {
    const dest = findMatch(parseTarget(parts[1]), reachableContainers(p).filter(c => c !== src), i => items.matchNames(i));
    if (!dest) { p.send('error', 'You see no such container to empty it into.'); return; }
    let moved = 0;
    for (const i of inside) {
      const n = items.fitCount(dest, i);
      if (n <= 0 || (i.state.tied && n < i.qty)) continue;
      items.place(items.splitOff(i, n), { container: dest.id });
      moved++;
    }
    p.send('text', moved ? `You tip ${moved === inside.length ? 'everything' : 'what will fit'} from ${the(src)} into ${the(dest)}.` : `Nothing from ${the(src)} will fit in ${the(dest)}.`);
    return;
  }
  for (const i of inside) items.place(i, { room: p.roomId });
  p.send('text', `You upend ${the(src)}: ${listJoin(inside.map(i => items.nameOf(i)))} tumble${inside.length === 1 && inside[0].qty === 1 ? 's' : ''} out on the ground.`);
  toRoom(p.roomId, 'text', `${p.name} empties out ${a(src)}.`, p);
}

// ─────────────────────────────── Commands ───────────────────────────────

/** Cast a carried thing away entirely. It is logged, so a keeper can bring it back. */
function discard(p: Player, arg: string): void {
  const ref = arg.trim();
  if (!ref) { p.send('text', 'Discard what? (DISCARD <thing> destroys it for good.)'); return; }
  const inst = items.heldBy(p.id).find(i => items.matchesRef(i, ref)) ?? items.findCarried(p.id, ref);
  if (!inst) { p.send('error', 'You are not carrying that.'); return; }
  if (inst.def.bound) { p.send('error', 'That is yours in a way that cannot be thrown away.'); return; }
  if (inst.def.container && items.contentsOf(inst).length) { p.send('error', 'It is not empty. Take out what is in it first.'); return; }
  const name = items.nameOf(inst, { qty: inst.qty });
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const db = (require('../../db') as typeof import('../../db')).default;
  db.prepare('INSERT INTO discard_log (at, character_id, character_name, def_id, qty, state, room_id) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(Date.now(), p.id, p.name, inst.defId, inst.qty, JSON.stringify(inst.state), p.roomId);
  items.destroyItem(inst);
  p.send('text', `You cast away ${name}, and it is gone for good.`);
}

register(['get', 'take', 'grab', 'pickup'], (p, arg) => {
  const m = arg.match(/^off\s+(.+)$/i);
  if (m) { remove(p, m[1]); return; }
  get(p, arg.replace(/^up\s+/i, ''));
}, { cat: 'Hands & inventory', usage: 'GET <thing> — pick something up into a free hand. GET <thing> FROM <container>. GET 5 ARROWS, GET ALL.' });
register(['drop'], (p, arg) => drop(p, arg), { cat: 'Hands & inventory', usage: 'DROP <thing|LEFT|RIGHT|ALL> — put down something you are holding. DROP 3 COCONUTS, DROP LEFT, DROP ALL.' });
register(['discard'], (p, arg) => discard(p, arg), { cat: 'Hands & inventory', usage: 'DISCARD <thing> — be rid of something you carry, for good. (The keepers note what is cast away, and can bring it back.)' });
register(['put', 'place'], (p, arg) => {
  if (/^(on|out)\s/i.test(arg)) { const w = arg.replace(/^on\s+/i, ''); if (/^out\s/i.test(arg)) light(p, arg.replace(/^out\s+/i, ''), false); else wear(p, w); return; }
  put(p, arg);
}, { cat: 'Hands & inventory', usage: 'PUT <thing> IN <container> — put something you are holding into a pack, pouch, chest or sack.' });
register(['stow', 'pack'], (p, arg) => stow(p, arg, false), { cat: 'Hands & inventory', usage: 'STOW [thing|LEFT|RIGHT|ALL] — tuck what you hold into the best container you carry.' });
register(['sheathe', 'sheath', 'sling'], (p, arg) => stow(p, arg, true), { cat: 'Hands & inventory', usage: 'SHEATHE — put your weapon away in its scabbard, or sling it.' });
register(['bundle', 'tie', 'bind'], (p, arg) => bundle(p, arg), { cat: 'Hands & inventory', usage: 'BUNDLE [number] [thing] — tie loose things of one kind into a bundle; with a bundle in one hand and loose ones in the other, work them in. BUNDLE 10 FIREWOOD counts out exactly ten.' });
register(['unbundle', 'untie', 'unbind'], (p, arg) => unbundle(p, arg), { cat: 'Hands & inventory', usage: 'UNBUNDLE [number|ALL] — draw one thing (or several) out of a bundle into your free hand, or untie it altogether.' });
register(['swap', 'switch'], p => swap(p), { cat: 'Hands & inventory', usage: 'SWAP — change what you hold from one hand to the other.' });
register(['hands', 'held', 'holding'], p => p.send('inventory', handsText(p)), { cat: 'Hands & inventory', usage: 'HANDS — what is in each hand.', free: true });
// HOLD <thing> is what people say when they mean GET: it used to be read as an abbreviation of HOLDING, and showed the hands instead.
register(['hold'], (p, arg) => { if (arg.trim()) get(p, arg); else p.send('inventory', handsText(p)); }, { cat: 'Hands & inventory', usage: 'HOLD <thing> — take something into a free hand, from the ground or from your pack. HOLD alone shows your hands.' });
register(['inventory', 'i', 'inv', 'equipment', 'eq'], p => p.send('inventory', inventoryText(p), inventoryData(p)), { cat: 'Hands & inventory', usage: 'INVENTORY — everything you hold, wear and carry.', free: true });
register(['wear', 'don'], (p, arg) => wear(p, arg), { cat: 'Hands & inventory', usage: 'WEAR <thing> — put on clothing, armour, a pack or a belt pouch.' });
register(['remove', 'doff', 'unwear'], (p, arg) => remove(p, arg), { cat: 'Hands & inventory', usage: 'REMOVE <thing> — take off something you are wearing (needs a free hand).' });
register(['wield', 'draw', 'unsheathe', 'ready'], (p, arg) => wield(p, arg), { cat: 'Hands & inventory', usage: 'DRAW [weapon] — take a weapon in hand from its sheath, your belt or your pack.' });
register(['open'], (p, arg) => openClose(p, arg, true, 'open'), { cat: 'Hands & inventory', usage: 'OPEN <container> — open a pack, chest, box or bag.' });
register(['close', 'shut'], (p, arg) => openClose(p, arg, false, 'close'), { cat: 'Hands & inventory', usage: 'CLOSE <container>.' });
register(['unlock'], (p, arg) => lockUnlock(p, arg, false), { cat: 'Hands & inventory', usage: 'UNLOCK <container> — needs the right key.' });
register(['lock'], (p, arg) => lockUnlock(p, arg, true), { cat: 'Hands & inventory', usage: 'LOCK <container> — needs the right key.' });
register(['picklock', 'lockpick'], (p, arg) => pickLock(p, arg), { cat: 'Hands & inventory', usage: 'PICK LOCK <container> — try a lock with a lockpick in hand.' });
register(['give', 'hand'], (p, arg) => give(p, arg), { cat: 'Hands & inventory', usage: 'GIVE <thing> TO <someone> — hand over what you hold. GIVE 20 CHALLIS TO <player>.' });
register(['offer'], (p, arg) => offer(p, arg), { cat: 'Trade', usage: 'OFFER <thing> TO <player> FOR <price> — a safe sale: they ACCEPT, and money and goods change hands together.' });
register(['eat'], (p, arg) => consume(p, arg, 'eat'), { cat: 'Hands & inventory', usage: 'EAT <food>.' });
register(['drink', 'quaff', 'sip'], (p, arg) => consume(p, arg, 'drink'), { cat: 'Hands & inventory', usage: 'DRINK <something>.' });
register(['apply', 'rub'], (p, arg) => consume(p, arg, 'apply'), { cat: 'Hands & inventory', usage: 'APPLY <salve or bandage> — to yourself.' });
register(['smoke'], (p, arg) => consume(p, arg, 'smoke'), {});
register(['chew'], (p, arg) => consume(p, arg, 'chew'), {});
register(['use'], (p, arg) => use(p, arg), { cat: 'Hands & inventory', usage: 'USE <thing> [ON <something>].' });
register(['light', 'ignite'], (p, arg) => {
  if (/^(a\s+)?(fire|campfire)$/i.test(arg.trim())) { voc.buildFire(p); return; }
  light(p, arg, true);
}, { cat: 'Hands & inventory', usage: 'LIGHT <torch or lamp> — needs a tinderbox or a flame. LIGHT FIRE builds a campfire.' });
register(['extinguish', 'douse', 'snuff'], (p, arg) => light(p, arg, false), { cat: 'Hands & inventory', usage: 'EXTINGUISH [light].' });
register(['refill', 'fill'], (p, arg) => refill(p, arg), { cat: 'Hands & inventory', usage: 'REFILL <lamp> — with oil you carry. FILL <gourd> — with water, at a well, stream or tank.' });
register(['empty'], (p, arg) => empty(p, arg), { cat: 'Hands & inventory', usage: 'EMPTY <container> [INTO <container>].' });
register(['purse', 'coins', 'money', 'wealth'], p => {
  p.send('inventory', `Your purse holds ${money(p.coins)}.${p.bank ? ` You have ${money(p.bank)} on deposit.` : ''}`);
}, { cat: 'Hands & inventory', usage: 'PURSE — count your money.', free: true });

export { handsText, inventoryText, matchesWords };
