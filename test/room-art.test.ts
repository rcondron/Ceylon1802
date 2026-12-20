import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { before, test } from 'node:test';
import './env'; // before any server import, so the database opens in memory
import { boot, world } from './harness';

before(() => boot());

test('every room has its painted map', () => {
  const dir = path.join(process.cwd(), 'client', 'public', 'art', 'rooms');
  const missing: string[] = [];
  for (const r of world.rooms.values()) {
    if (!fs.existsSync(path.join(dir, `${r.id}.webp`))) missing.push(r.id);
  }
  assert.deepEqual(missing, [], `rooms without a painted map: ${missing.join(', ')}`);
  // And no stray painting for a room that does not exist.
  for (const f of fs.readdirSync(dir)) {
    const id = f.replace(/\.webp$/, '');
    assert.ok(world.rooms.has(id), `painting ${f} matches no room`);
  }
});
