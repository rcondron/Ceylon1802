import './env';
import assert from 'node:assert/strict';
import test from 'node:test';
import { boot, ch, engineErrors, freezeClock, items, seedRandom, spawn, world } from './harness';
import { flat, HOLE, report, strip } from './sweep';

freezeClock();
seedRandom(1802);
boot();

test('every thing can be had, looked at and used for what it is: read, opened, worn, wielded, eaten', () => {
  const fails: string[] = [];
  const t = spawn('Holder', { level: 60, coins: 500000 });
  t.goto('colombo_wharf');
  let tried = 0;
  for (const def of world.items.values()) {
    if (def.fixed) continue;
    items.destroyAllOwnedBy(t.p.id);
    for (const loose of items.looseInRoom(t.p.roomId)) items.destroyItem(loose);
    t.ready();
    t.clear();
    t.p.hp = ch.maxHp(t.p);
    t.give(def.id);
    const mine = items.ownedBy(t.p.id);
    if (!mine.length && !items.looseInRoom(t.p.roomId).length) { fails.push(`${def.id}: given, but nowhere to be found`); continue; }
    tried++;
    const look = t.cmd(`look ${def.name}`);
    if (!strip(look).includes(strip(def.desc).slice(0, 30))) fails.push(`${def.id}: LOOK ${def.name} → ${flat(look)}`);
    if (HOLE.test(look)) fails.push(`${def.id}: LOOK has a hole in it: ${(look.match(HOLE) ?? [''])[0]}`);
    const inv = t.cmd('inventory');
    if (HOLE.test(inv)) fails.push(`${def.id}: INVENTORY has a hole in it → ${flat(inv)}`);
    const verbs: string[] = [];
    if (def.read) verbs.push('read');
    if (def.container) verbs.push('open', 'look in', 'close');
    if (def.slot && mine.length) verbs.push('wear', 'remove');
    if (def.weapon && mine.length) verbs.push('wield');
    if (def.consume) verbs.push(def.consume.verb ?? 'eat');
    for (const v of verbs) {
      t.ready();
      const o = t.cmd(`${v} ${def.name}`);
      if (HOLE.test(o) || !o.trim()) fails.push(`${def.id}: ${v.toUpperCase()} → ${flat(o)}`);
      if (/You (see|have|are not|aren.t|don.t see|do not see) no|nothing like that|You are not (holding|carrying|wearing)/i.test(o)) fails.push(`${def.id}: ${v.toUpperCase()} ${def.name} does not find it → ${flat(o)}`);
    }
  }
  t.leave();
  assert.equal(report(fails), '');
  assert.ok(tried >= 600, `things tried ${tried}`);
  assert.deepEqual(engineErrors, []);
});
