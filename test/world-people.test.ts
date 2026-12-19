import './env';
import assert from 'node:assert/strict';
import test from 'node:test';
import { check, resolveText } from '../server/engine/cond';
import { boot, engineErrors, freezeClock, npcs, seedRandom, setHour, spawn, world } from './harness';
import { flat, HOLE, report } from './sweep';

freezeClock();
seedRandom(1802);
boot();

test('every person can be found, greeted and asked about everything they know; every service they offer answers', () => {
  const fails: string[] = [];
  const t = spawn('Asker', { level: 50, coins: 500000 });
  const met = new Set<string>();
  let topics = 0;
  // People keep hours: between them these five find everybody at their post.
  for (const hour of [10, 16, 21, 2, 6]) {
    setHour(hour);
    for (const npc of world.npcs.values()) {
      if (met.has(npc.id)) continue;
      const at = npcs.npcLocation(npc.id);
      if (!at) continue;
      met.add(npc.id);
      t.goto(at);
      t.ready();
      t.clear();
      const ctx = { p: t.p, npcId: npc.id };
      const hello = t.cmd(`talk ${npc.name}`);
      if (!hello.includes(`**${npc.name}**`)) fails.push(`${npc.id}: TALK ${npc.name} → ${flat(hello, 120)}`);
      if (HOLE.test(hello)) fails.push(`${npc.id}: the greeting has a hole in it: ${(hello.match(HOLE) ?? [''])[0]}`);
      for (const topic of npc.topics) {
        if (!check(topic.if, ctx)) continue;
        // A later variant under the same key waits its turn behind an earlier one whose condition holds now.
        const before = npc.topics.slice(0, npc.topics.indexOf(topic));
        if (before.some(b => b.if && check(b.if, ctx) && b.keys.some(k => topic.keys.includes(k)))) continue;
        const want = resolveText(topic.text, ctx);
        const head = want.split('{')[0].slice(0, 28);
        if (head.length < 8) continue;
        topics++;
        let reached = false;
        let last = '';
        for (const key of topic.keys) {
          t.ready();
          last = t.cmd(`ask ${npc.name} about ${key}`);
          if (HOLE.test(last)) fails.push(`${npc.id}: the answer about "${key}" has a hole in it: ${(last.match(HOLE) ?? [''])[0]}`);
          // Reached; or asking changed something, and the topic is no longer on offer.
          if (last.includes(head) || !check(topic.if, ctx)) { reached = true; break; }
        }
        if (!reached) fails.push(`${npc.id}: nothing typed reaches the topic "${topic.keys.join('|')}" → ${flat(last, 110)}`);
      }
      t.ready();
      const services: string[] = [];
      if (npc.shop) services.push(`list ${npc.name}`);
      if (npc.services?.train) services.push('train');
      if (npc.services?.recipes) services.push('learn');
      if (npc.services?.transport) services.push('travel');
      for (const c of services) {
        const o = t.cmd(c);
        if (HOLE.test(o) || !o.trim()) fails.push(`${npc.id}: ${c.toUpperCase()} → ${flat(o, 140)}`);
      }
      // Something nobody has written an answer for still gets a civil one, with every blank filled.
      t.ready();
      const blank = t.cmd(`ask ${npc.name} about the price of snow in Lapland`);
      if (HOLE.test(blank) || !blank.trim()) fails.push(`${npc.id}: asked about nothing they know → ${flat(blank, 140)}`);
    }
  }
  for (const npc of world.npcs.values()) if (!met.has(npc.id)) fails.push(`${npc.id}: never to be found at any hour (home ${npc.room})`);
  t.leave();
  assert.equal(report(fails), '');
  assert.ok(met.size >= 250 && topics >= 2000, `people ${met.size}, topics ${topics}`);
  assert.deepEqual(engineErrors, []);
});
