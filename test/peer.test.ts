import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import './env'; // before any server import, so the database opens in memory
import { boot, everyoneLeaves, spawn } from './harness';
import { setFlag } from '../server/engine/character';

before(() => boot());

test('peering shows what lies a way off, or why nothing can be seen', () => {
  const t = spawn('Peerwick');
  t.goto('colombo_wharf');

  // A plain direction: the room beyond, described in full.
  const east = t.run('peer east');
  assert.match(east, /You peer east and see: \*\*The Customs House\*\*/);
  assert.match(east, /red tiles/);

  // A named way works too.
  const byName = t.run('peer customs house');
  assert.match(byName, /You peer into The Customs House and see:/);

  // No way that direction.
  assert.match(t.run('peer up'), /You see no way to peer there\./);

  // A mine swallows the view.
  t.goto('kelani_labugama');
  assert.match(t.run('peer south'), /and see: nothing — it is too dark within!/);

  // A hidden way stays hidden until it is found.
  t.goto('bintenne_ford');
  assert.match(t.run('peer north'), /You see no way to peer there\./);
  setFlag((t as any).p, 'bintenne_cave_found');
  assert.match(t.run('peer north'), /and see: nothing — it is too dark within!/);
  everyoneLeaves();
});
