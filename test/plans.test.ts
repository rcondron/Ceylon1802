import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { before, test } from 'node:test';
import { boot, world } from './harness';

/** Every room has its surveyor's plan on file (npm run plans draws them). */

before(() => boot());

test('a plan is on file for every room', () => {
  const dir = path.join(process.cwd(), 'client', 'public', 'plans');
  const missing: string[] = [];
  for (const r of world.rooms.values()) {
    const f = path.join(dir, `${r.id}.svg`);
    if (!fs.existsSync(f)) { missing.push(r.id); continue; }
    const svg = fs.readFileSync(f, 'utf8');
    if (!svg.includes('viewBox="0 0 460 420"') || !svg.includes('you stand here')) missing.push(`${r.id} (malformed)`);
  }
  assert.equal(missing.join(', '), '', 'rooms without a plan — run: npm run plans');
});
