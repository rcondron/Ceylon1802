import './env';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as ch from '../server/engine/character';
import * as combat from '../server/engine/combat';
import * as items from '../server/engine/items';
import { mobsInRoom, players } from '../server/engine/state';
import { boot, freezeClock, makeAccount, withRandom, type Tester } from './harness';
import { world } from '../server/engine/world';

/**
 * Combat is not automated: every blow is typed (SWING, JAB, PUNCH, KICK, SHOOT), each with its own
 * recovery time; a weapon in the off hand is harder to land; engaging takes a moment; and nobody
 * walks out of a fight without RETREAT or FLEE.
 */

freezeClock();
boot();

const ARENA = 'colombo_godowns';

/** A plain way out of the room, for walking and being stopped from walking. */
function out(roomId: string): string {
  const room = world.rooms.get(roomId);
  const dirs = Object.keys(room?.exits ?? {});
  if (!dirs.length) throw new Error(`no way out of ${roomId}`);
  return dirs[0];
}

function freshFighter(name: string, handed: 'right' | 'left' = 'right'): Tester {
  const made = ch.createCharacter(makeAccount(), name, 'deckhand', handed);
  if (!made.id) throw new Error(made.error);
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { enter } = require('./harness') as typeof import('./harness');
  const t: Tester = enter(made.id);
  t.goto(ARENA);
  return t;
}

function aRat(t: Tester) {
  for (const m of t.mobs()) if (m.targetId === t.p.id) m.targetId = null;
  const mob = t.mobs()[0] ?? combat.spawnMob('wharf_rat', ARENA);
  if (!mob) throw new Error('no rat to fight');
  mob.hp = mob.maxHp;
  return mob;
}

test('attack squares up: no blow lands until the fighter is ready, and the first blow is typed', () => {
  const t = freshFighter('Manuela');
  const rat = aRat(t);
  const hpBefore = rat.hp;

  const out = t.cmd(`attack ${rat.def.name}`);
  assert.match(out, /You attack the wharf rat!/);
  assert.match(out, /ready to strike in about \d+s/i);
  assert.equal(rat.hp, hpBefore, 'squaring up struck no blow');
  assert.ok(t.p.nextAttackAt > Date.now() + 1000, 'engaging takes a few seconds');
  assert.ok(t.p.nextAttackAt <= Date.now() + 10000, 'but no more than ten');

  // Still closing in: a typed blow is refused with the time left.
  assert.match(t.cmd('swing rat'), /still recovering — ready to strike again in \d+s/i);
  assert.equal(rat.hp, hpBefore);

  // Ready: the typed blow lands (every roll high => a hit).
  t.ready();
  const blow = withRandom(0.01, () => t.cmd('swing rat'));
  assert.match(blow, /You (slash|stab|strike|swing at) /);
  assert.ok(rat.hp < hpBefore, 'the typed swing drew blood');
  assert.ok(t.p.nextAttackAt > Date.now(), 'and left a recovery time behind it');
});

test('each manoeuvre has its own recovery; heavier weapons recover slower; never more than 30s', () => {
  const t = freshFighter('Sunil');
  const rat = aRat(t);
  t.cmd(`attack ${rat.def.name}`);

  const cdOf = (line: string): number => {
    t.ready();
    withRandom(0.99, () => t.cmd(line)); // every roll high: misses are fine, the recovery is what is measured
    return t.p.nextAttackAt - Date.now();
  };

  for (const w of items.carriedDeep(t.p.id)) if (w.def.weapon) items.destroyItem(w); // one sword at a time: the pair is tested below
  t.give('iron_cutlass'); t.cmd('hold cutlass');
  const swing = cdOf('swing rat');
  const jab = cdOf('jab rat');
  const punch = cdOf('punch rat');
  const kick = cdOf('kick rat');
  assert.ok(jab < swing, `a jab (${jab}ms) recovers faster than a swing (${swing}ms)`);
  assert.ok(punch < kick, `a punch (${punch}ms) recovers faster than a kick (${kick}ms)`);
  for (const ms of [swing, jab, punch, kick]) {
    assert.ok(ms >= 2500 && ms <= 30000, `recovery ${ms}ms stays between 2.5s and 30s`);
  }

  // The same swing with something heavier takes longer to recover from.
  const heavy = [...items.heldBy(t.p.id), null][0];
  if (heavy) items.destroyItem(heavy);
  t.give('felling_axe'); t.cmd('hold axe');
  const heavySwing = cdOf('swing rat');
  assert.ok(heavySwing > swing, `a felling axe (${heavySwing}ms) is slower to recover than a cutlass (${swing}ms)`);

  // Anything in hand will serve, badly: "swing rat with mallet".
  t.cmd('stow axe');
  t.give('carpenters_mallet'); t.cmd('hold mallet');
  t.ready();
  const makeshift = withRandom(0.01, () => t.cmd('swing rat with mallet'));
  assert.match(makeshift, /mallet/, `the mallet swings as a crude club: ${makeshift}`);
});

test('a weapon in the off hand is harder to land, and WITH chooses the hand', () => {
  const left = freshFighter('Vasco', 'left');
  assert.equal(left.p.handed, 'left');
  assert.match(left.cmd('score'), /You favour your left hand/);

  // Two daggers: the favoured (left) hand is wielded by default.
  left.give('small_knife', 2);
  left.cmd('hold knife'); left.cmd('hold knife');
  assert.equal(left.hand('left'), 'small_knife');
  assert.equal(left.hand('right'), 'small_knife');
  const w = combat.wielded(left.p);
  assert.equal(combat.handOf(left.p, w.inst as items.Inst), 'left', 'a left-hander leads with the left');

  const rat = aRat(left);
  left.cmd(`attack ${rat.def.name}`);
  left.ready();
  // Name no hand: the favoured hand, no off-hand note.
  const fair = withRandom(0.5, () => left.cmd('jab rat'));
  assert.ok(!/off hand/.test(fair), `the favoured hand carries no penalty note: ${fair}`);
  // The right hand of a left-hander is the clumsy one.
  const rightDagger = items.inHand(left.p.id, 'right_hand') as items.Inst;
  left.ready();
  const off = left.during(() => withRandom(0.5, () => combat.strike(left.p, 'jab', rightDagger)));
  assert.match(off, /off hand/, `the off hand is named for its penalty: ${off}`);
});

test('no walking out of a fight: RETREAT disengages after a roll, and then the way is open', () => {
  const t = freshFighter('Ana');
  const rat = aRat(t);
  t.cmd(`attack ${rat.def.name}`);
  rat.targetId = t.p.id; rat.threat.set(t.p.id, 1);

  const dir = out(ARENA);
  assert.match(t.cmd(dir), /in the middle of a fight!.*RETREAT.*FLEE/s);
  assert.equal(t.room, ARENA);

  // A failed roll keeps you in it (once the strike recovery has run).
  t.ready();
  assert.match(withRandom(0.99, () => t.cmd('retreat')), /cannot get clear/);
  assert.ok(t.p.target, 'still engaged after a failed retreat');

  // Too soon after the failed try, every move is still recovering.
  assert.match(t.cmd('retreat'), /still recovering/);

  // A good roll backs you out, and the room then lets you go.
  t.ready();
  assert.match(withRandom(0.01, () => t.cmd('retreat')), /back away, guard up, out of the fight/i);
  assert.equal(t.p.target, null);
  assert.equal(rat.targetId, null, 'the creature lets you go for the moment');
  t.ready();
  const walked = t.cmd(dir);
  assert.doesNotMatch(walked, /middle of a fight/);
  assert.notEqual(t.room, ARENA, 'free to leave after retreating');
});

test('FLEE still runs for it, even when only the creature is pressing the fight', () => {
  const t = freshFighter('Rohan');
  const rat = aRat(t);
  rat.targetId = t.p.id; rat.threat.set(t.p.id, 1);
  assert.equal(t.p.target, null, 'never engaged back');
  assert.match(t.cmd(out(ARENA)), /in the middle of a fight/);
  // FLEE wants a direction; bare FLEE only asks for one.
  assert.match(t.cmd('flee'), /Flee which way\?/);
  assert.equal(t.room, ARENA);
  assert.match(t.cmd('flee nowhere'), /You cannot run that way/);
  const dir = out(ARENA);
  const fled = withRandom(0.01, () => t.cmd(`flee ${dir}`));
  assert.match(fled, /You break away and run for it!/);
  assert.notEqual(t.room, ARENA, 'gone the way they named');
});

test('the game never swings for a player: ready and engaged, time passes, no blow falls', () => {
  const t = freshFighter('Piyal');
  const rat = aRat(t);
  t.cmd(`attack ${rat.def.name}`);
  t.ready();
  rat.nextAttackAt = Date.now() + 600_000; // the rat bides its time; only the player's side is in question
  const hp = rat.hp;
  // The server's own beat, over and over, with the player ready the whole while: the engine must not swing for them.
  const quiet = t.during(() => { for (let i = 0; i < 20; i++) combat.combatTick(); });
  assert.equal(rat.hp, hp, `no automatic blow fell: ${quiet}`);
  assert.ok(players.has(t.p.id));
  assert.ok(mobsInRoom(ARENA).length > 0);
});

test('a blade in each hand strikes with both on one combined recovery; a two-handed weapon wants the other hand empty', () => {
  const t = freshFighter('Dumas');
  const rat = aRat(t);
  t.cmd(`attack ${rat.def.name}`);
  for (const w of items.carriedDeep(t.p.id)) if (w.def.weapon) items.destroyItem(w);

  // One cutlass alone first, for the measure of it.
  t.give('iron_cutlass');
  t.ready();
  withRandom(0.99, () => t.cmd('swing rat'));
  const one = t.p.nextAttackAt - Date.now();

  // The pair: both blades strike in the same breath, and the recovery is the two together.
  t.give('worn_cutlass');
  t.ready();
  const out = withRandom(0.99, () => t.cmd('swing rat'));
  assert.match(out, /\(off hand\)/, 'the off hand strikes too');
  const pair = t.p.nextAttackAt - Date.now();
  assert.ok(pair > one * 1.5, `the pair recovers slower (${pair}ms) than one blade (${one}ms)`);

  // A two-handed weapon refuses while the other hand is full.
  for (const w of items.carriedDeep(t.p.id)) if (w.def.weapon) items.destroyItem(w);
  t.give('felling_axe');
  t.give('torch');
  t.ready();
  const refused = withRandom(0.99, () => t.cmd('swing rat'));
  assert.match(refused, /You need both hands for the felling axe/);
  const torch = items.heldBy(t.p.id).find(i => i.defId === 'torch');
  if (torch) items.destroyItem(torch);
  t.ready();
  const swung = withRandom(0.99, () => t.cmd('swing rat'));
  assert.doesNotMatch(swung, /You need both hands/);
});
