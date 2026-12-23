import './env';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as ch from '../server/engine/character';
import * as items from '../server/engine/items';
import { boot, makeAccount, spawn, withRandom } from './harness';
import { world } from '../server/engine/world';

/**
 * Skinning: a knife or any blade takes the pelt; bare hands only ruin the carcass.
 * Common pelts trade by the tied bundle of ten; rare skins by the piece.
 */

boot();
void makeAccount;

function aCarcass(roomId: string): items.Inst {
  return items.createItem('carcass', 1, { room: roomId }, {
    creature: 'jackal', name: 'dead jackal',
    desc: 'The remains of a jackal.', loot: [],
  });
}

test('bare hands fail to skin, and the carcass is lost', () => {
  const t = spawn('Walther');
  const carcass = aCarcass(t.p.roomId);
  const out = t.cmd('skin jackal');
  assert.match(out, /You fail to skin the jackal/);
  assert.match(out, /sinks into the earth/);
  assert.equal(items.getItem(carcass.id), undefined, 'the spoiled carcass is gone');
});

test('any blade will skin; the pelt comes away whole on a good cut', () => {
  const t = spawn('Ximena');
  t.give('worn_cutlass');
  const carcass = aCarcass(t.p.roomId);
  t.ready();
  const out = withRandom(0.01, () => t.cmd('skin jackal'));
  assert.match(out, /set to work on the jackal with your/);
  assert.match(out, /jackal pelt/);
  assert.equal(items.getItem(carcass.id), undefined, 'the carcass is used up');
  const havePelt = t.count('jackal_pelt') >= 1 || items.inRoom(t.p.roomId).some(i => i.defId === 'jackal_pelt');
  assert.ok(havePelt, 'the pelt is in hand or at your feet');
});

test('common pelts trade only by the tied ten; rare skins by the piece', () => {
  for (const id of ['jackal_pelt', 'snake_skin', 'monitor_skin', 'boar_hide', 'deer_hide']) {
    assert.equal(world.items.get(id)?.lot, 10, `${id} sells by the bundle of ten`);
  }
  for (const id of ['python_skin', 'crocodile_skin', 'leopard_pelt', 'bear_pelt']) {
    assert.equal(world.items.get(id)?.lot, undefined, `${id} sells by the piece`);
    assert.ok((world.items.get(id)?.value ?? 0) >= 100, `${id} pays well`);
  }
  // Jackals now carry their pelt.
  assert.ok(world.creatures.get('jackal')?.skin?.some(s => s.item === 'jackal_pelt'));
  // The hunter's skill check: ch is imported for the record that skinning trains hunting.
  void ch;
});
