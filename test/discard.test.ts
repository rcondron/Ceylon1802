import './env';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import db from '../server/db';
import * as items from '../server/engine/items';
import { boot, spawn } from './harness';

/**
 * DISCARD destroys a carried thing for good, but the deed is logged so a keeper can bring it
 * back; and what a player sets down stays where it was put — rooms are never swept.
 */

boot();

test('DISCARD destroys the item and logs it for the keepers', () => {
  const t = spawn('Yolande');
  t.give('torch');
  assert.ok(t.count('torch') >= 1);
  const out = t.cmd('discard torch');
  assert.match(out, /You cast away a torch, and it is gone for good\./);
  assert.equal(t.count('torch'), 0);
  const row = db.prepare('SELECT * FROM discard_log WHERE character_id = ? ORDER BY id DESC').get(t.p.id) as Record<string, unknown>;
  assert.ok(row, 'the discard is logged');
  assert.equal(row.def_id, 'torch');
  assert.equal(row.character_name, 'Yolande');

  // A keeper's restore lands in the character's bank strongbox.
  const vault = items.vaultOf(t.p.id);
  items.createItem(row.def_id as string, Number(row.qty) || 1, { container: vault.id });
  assert.ok(items.contentsOf(vault).some(i => i.defId === 'torch'), 'restored to the strongbox');
});

test('what is set down stays: only things that spoil by nature decay', () => {
  const t = spawn('Zacharias');
  const sword = items.createItem('iron_cutlass', 1, { room: t.p.roomId });
  assert.equal(sword.decayAt, null, 'a dropped cutlass lies where it fell, forever');
  const meat = items.createItem('venison', 1, { room: t.p.roomId });
  assert.ok(meat.decayAt && meat.decayAt > Date.now(), 'meat still spoils');
});
