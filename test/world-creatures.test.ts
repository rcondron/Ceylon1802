import './env';
import assert from 'node:assert/strict';
import test from 'node:test';
import { mobsInRoom, removeMob } from '../server/engine/state';
import { boot, BUILDS, combat, engineErrors, fightOut, freezeClock, items, outfit, seedRandom, setHour, spawn, wait, world } from './harness';
import { flat, HOLE, report, standIn, strip } from './sweep';

freezeClock();
seedRandom(1802);
boot();

const ROOM = 'colombo_godowns';

test('every creature can be looked at, sized up and fought to a finish, and what can be skinned is', () => {
  const fails: string[] = [];
  let fought = 0;
  let skinned = 0;
  let n = 0;
  for (const def of world.creatures.values()) {
    setHour(def.active === 'night' ? 23 : 12);
    const t = spawn(standIn('Slayer', n++), { level: 60 });
    t.goto(ROOM);
    outfit(t, BUILDS.master, 60);
    t.give('skinning_knife');
    for (const m of [...mobsInRoom(ROOM)]) removeMob(m);
    for (const loose of items.looseInRoom(ROOM)) items.destroyItem(loose);
    t.ready();
    t.clear();
    for (const a of def.attacks ?? []) {
      const line = combat.attackLine(a.msg ?? '', combat.mobName(def));
      if (HOLE.test(line)) fails.push(`${def.id}: an attack line has a hole in it → ${flat(line, 120)}`);
    }
    const mob = combat.spawnMob(def.id, ROOM);
    if (!mob) { fails.push(`${def.id}: would not appear`); t.leave(); continue; }
    const look = t.cmd(`look ${def.name}`);
    if (!strip(look).includes(strip(def.desc).slice(0, 30))) fails.push(`${def.id}: LOOK ${def.name} → ${flat(look)}`);
    const sized = t.cmd(`consider ${def.name}`);
    if (HOLE.test(sized) || !sized.trim()) fails.push(`${def.id}: CONSIDER → ${flat(sized)}`);
    if (def.protected) {
      // Elephants, lorises, turtles: the law and custom of the country stand between them and a hunter.
      const o = t.cmd(`kill ${def.name}`);
      if (HOLE.test(o) || !o.trim()) fails.push(`${def.id}: protected, and KILL says → ${flat(o)}`);
      if (mobsInRoom(ROOM).some(m => m.targetId === t.p.id)) fails.push(`${def.id}: protected, yet a fight began`);
      removeMob(mob);
      t.leave();
      continue;
    }
    const fight = `${t.cmd(`kill ${def.name}`)}\n${fightOut(t, 600)}`;
    if (HOLE.test(fight)) fails.push(`${def.id}: the fight has a hole in its text: ${(fight.match(HOLE) ?? [''])[0]} … ${flat(fight.slice(Math.max(0, fight.search(HOLE) - 60)))}`);
    if (t.p.isDown) { fails.push(`${def.id}: a level-60 master fell to it`); t.leave(); continue; }
    if (mobsInRoom(ROOM).some(m => m.def.id === def.id)) { fails.push(`${def.id}: still standing when the fight was over → ${flat(fight.slice(-200))}`); t.leave(); continue; }
    fought++;
    const carcass = items.inRoom(ROOM).find(i => i.state.creature === def.id);
    if (carcass && def.skin?.length) {
      t.ready(); t.cmd('stow left');
      t.ready(); t.cmd('hold skinning knife');
      t.ready();
      const from = t.mark;
      t.cmd(`skin ${def.name}`);
      wait(6);
      const out = t.since(from);
      if (HOLE.test(out) || !out.trim()) fails.push(`${def.id}: SKIN → ${flat(out)}`);
      else if (/clean job|ragged job|knife slips/i.test(out)) skinned++;
      else fails.push(`${def.id}: SKIN ${def.name} → ${flat(out)}`);
    }
    t.leave();
  }
  assert.equal(report(fails), '');
  assert.ok(fought >= 80 && skinned >= 30, `fought ${fought}, skinned ${skinned}`);
  assert.deepEqual(engineErrors, []);
});
