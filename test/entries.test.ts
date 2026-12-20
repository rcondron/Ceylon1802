import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import './env'; // before any server import, so the database opens in memory
import { boot, everyoneLeaves, spawn } from './harness';

before(() => boot());

test('doorways are named ways, not directions', () => {
  const t = spawn('Entrywick');
  t.goto('colombo_wharf');
  const look = t.run('look');
  assert.match(look, /\*\*Ways on:\*\* north, south, west\./, 'the customs house door is off the compass line');
  assert.match(look, /\*\*Also:\*\* The Customs House\./, 'and named under Also');

  // By name, by kind, by number.
  t.cmd('go customs');
  assert.strictEqual(t.room, 'colombo_customs');
  const inside = t.run('look');
  assert.match(inside, /\*\*Also:\*\* The Landing Wharf\./, 'the way back out is named too');
  t.cmd('go door 1');
  assert.strictEqual(t.room, 'colombo_wharf');
  t.cmd('go building');
  assert.strictEqual(t.room, 'colombo_customs');
  t.cmd('go outside');
  assert.strictEqual(t.room, 'colombo_wharf');

  // LOOK at a named way describes it.
  const at = t.run('look customs house');
  assert.match(at, /GO CUSTOMS HOUSE/);

  // A bare compass direction will not carry a player through a door.
  t.goto('colombo_wharf');
  const refused = t.run('east');
  assert.match(refused, /That way goes through The Customs House\. \(GO CUSTOMS HOUSE to take it\.\)/);
  assert.strictEqual(t.room, 'colombo_wharf');

  // The mouth of a path into another land is taken by name too.
  t.goto('uva_buttala');
  assert.match(t.run('south'), /That way goes through The Buttala Track\./);
  assert.strictEqual(t.room, 'uva_buttala');
  t.cmd('go path');
  assert.strictEqual(t.room, 'ruhuna_buttala_track');

  // A cave mouth answers to "go cave".
  t.goto('bintenne_rock_shelter');
  const out = t.run('look');
  assert.match(out, /\*\*Also:\*\*/);
  t.cmd('go outside');
  assert.notStrictEqual(t.room, 'bintenne_rock_shelter');
  t.cmd('go cave');
  assert.strictEqual(t.room, 'bintenne_rock_shelter');
  everyoneLeaves();
});
