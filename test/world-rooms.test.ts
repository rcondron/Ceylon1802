import './env';
import assert from 'node:assert/strict';
import test from 'node:test';
import { boot, engineErrors, freezeClock, seedRandom, setHour, spawn, world } from './harness';
import { flat, HOLE, report } from './sweep';

freezeClock();
seedRandom(1802);
boot();

test('every room shows itself by day and by night, and every detail and feature in it answers to LOOK', () => {
  const fails: string[] = [];
  let details = 0;
  let features = 0;
  const t = spawn('Walker', { level: 50, coins: 100000 });
  for (const hour of [12, 23]) {
    setHour(hour);
    for (const r of world.rooms.values()) {
      t.clear();
      t.goto(r.id);
      t.ready();
      const out = t.cmd('look');
      const dark = !out.includes(r.title);
      if (dark && !/dark|cannot see|pitch/i.test(out)) fails.push(`${r.id} at ${hour}h: LOOK does not show the place → ${flat(out, 90)}`);
      if (HOLE.test(out)) fails.push(`${r.id} at ${hour}h: LOOK has a hole in it: ${(out.match(HOLE) ?? [''])[0]}`);
      if (hour !== 12 || dark) continue;
      for (const [key, desc] of Object.entries(r.details ?? {})) {
        for (const k of key.split('|')) {
          details++;
          const o = t.cmd(`look ${k}`);
          if (!o.includes(desc.slice(0, 30))) fails.push(`${r.id}: LOOK ${k} does not show its detail → ${flat(o, 90)}`);
        }
      }
      for (const f of r.features ?? []) {
        if (f.hidden || f.if) continue;
        features++;
        const o = t.cmd(`look ${f.name}`);
        if (!o.toLowerCase().includes(f.name.toLowerCase())) fails.push(`${r.id}: LOOK ${f.name} does not show the feature → ${flat(o, 90)}`);
        if (HOLE.test(o)) fails.push(`${r.id}: the ${f.name} has a hole in its text`);
      }
    }
  }
  t.leave();
  assert.equal(report(fails), '');
  // The walk really happened: a world this size has hundreds of each.
  assert.ok(world.rooms.size >= 250 && details >= 500 && features >= 100, `rooms ${world.rooms.size}, details ${details}, features ${features}`);
  assert.deepEqual(engineErrors, []);
});
