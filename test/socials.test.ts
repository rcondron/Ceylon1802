import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { boot, engineErrors, everyoneLeaves, spawn, type Tester } from './harness';

/** The gestures: bare forms, directed forms, prepositions, and things as targets. */

let a: Tester;
let b: Tester;

before(() => {
  boot();
  a = spawn('Gesturewright', { background: 'deckhand' });
  b = spawn('Watchwright', { background: 'deckhand' });
  b.goto(a.room);
});

test('a bare gesture paints the room', () => {
  assert.match(a.cmd('lean'), /You lean from side to side\./);
  assert.match(b.during(() => a.ready().cmd('jump')), /Gesturewright jumps up and down\./);
  assert.match(b.during(() => a.ready().cmd('hop')), /Gesturewright lightly hops up and down\./);
});

test('a gesture can be directed at a player', () => {
  assert.match(a.ready().cmd('smile watchwright'), /You smile at Watchwright\./);
  assert.match(b.during(() => a.ready().cmd('nod at watchwright')), /Gesturewright nods to you\./);
});

test('prepositions pick their own form', () => {
  // The Landing Wharf keeps a mooring post and a notice board among its features.
  assert.match(a.ready().cmd('lean on mooring post'), /You lean on the mooring post\./);
  assert.match(a.ready().cmd('lean against mooring post'), /You lean against the mooring post\./);
  assert.match(a.ready().cmd('jump over notice board'), /You jump over the notice board\./);
  assert.match(b.during(() => a.ready().cmd('jump away from notice board')), /Gesturewright jumps away from the notice board\./);
});

test('an exact gesture name beats a command abbreviation', () => {
  // PAT abbreviates PATTERNS in the registry; the gesture must win.
  assert.match(a.ready().cmd('pat watchwright'), /You pat Watchwright on the shoulder\./);
});

test('a gesture at nothing visible says so', () => {
  assert.match(a.ready().cmd('smile at the man in the moon'), /You do not see that here\./);
});

test('no engine errors', () => {
  everyoneLeaves();
  assert.deepEqual(engineErrors, []);
});
