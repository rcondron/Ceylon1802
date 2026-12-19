import './env';
import assert from 'node:assert/strict';
import test from 'node:test';
import { apply, check } from '../server/engine/cond';
import { mobsInRoom, removeMob } from '../server/engine/state';
import { boot, ch, engineErrors, freezeClock, seedRandom, setHour, spawn, wait, world } from './harness';
import { flat, HOLE, report, standIn } from './sweep';

freezeClock();
seedRandom(1802);
boot();

/** The cheapest thing in the world that serves as a given tool. */
const cheapest = (tool: string) => [...world.items.values()].filter(i => (i.tool ?? []).includes(tool) && !i.fixed).sort((a, b) => a.value - b.value)[0];

test('every place where something can be gathered, cut, dug or mined pays out to a skilled hand with the right tool', () => {
  const fails: string[] = [];
  const worked = new Set<string>();
  const hazards = new Set<string>();
  let placements = 0;
  let paid = 0;
  let closed = 0;
  let n = 0;
  for (const room of world.rooms.values()) {
    for (const ref of room.nodes ?? []) {
      const id = typeof ref === 'string' ? ref : ref.node;
      const def = world.nodes.get(id);
      if (!def) { fails.push(`${room.id}: no such node as ${id}`); continue; }
      placements++;
      setHour(12);
      const t = spawn(standIn('Worker', n++), { level: 60 });
      for (const sk of world.skills.keys()) t.setSkill(sk, ch.MAX_SKILL);
      t.goto(room.id);
      for (const m of [...mobsInRoom(room.id)]) removeMob(m);
      if ((room.flags ?? []).includes('dark')) {
        t.give('torch'); t.give('tinderbox');
        t.ready(); t.cmd('light torch');
        t.ready(); t.cmd('stow tinderbox');
        t.ready(); t.cmd('drop torch');
        t.ready();
      }
      if (def.tool) {
        const tool = cheapest(def.tool);
        if (!tool) { fails.push(`${def.id}: nothing in the world serves as the tool "${def.tool}"`); t.leave(); continue; }
        t.give(tool.id);
        t.ready();
        if (t.hand('right') !== tool.id && t.hand('left') !== tool.id) t.cmd(`hold ${tool.name}`);
        if (t.hand('right') !== tool.id && t.hand('left') !== tool.id) { fails.push(`${def.id}: could not take the ${tool.name} in hand`); t.leave(); continue; }
      }
      t.ready();
      t.clear();
      // A place that shows itself only in a season, or once a quest has opened it, is not there to be worked today.
      if (!check(typeof ref === 'string' ? undefined : ref.if, { p: t.p })) { closed++; worked.add(def.id); t.leave(); continue; }
      const seen = t.cmd('look');
      if (!seen.includes(`(${def.verb.toUpperCase()})`)) fails.push(`${room.id}/${def.id}: the place does not show that it can be worked → ${flat(seen.slice(-200))}`);
      let got = false;
      let shut = false;
      let last = '';
      for (let attempt = 0; attempt < 5 && !got; attempt++) {
        t.ready();
        t.p.sp = ch.maxSp(t.p);
        const from = t.mark;
        t.cmd(`${def.verb} ${def.name}`);
        wait((def.time ?? 3) + 1);
        last = t.since(from);
        if (HOLE.test(last) || !last.trim()) { fails.push(`${room.id}/${def.id}: ${def.verb.toUpperCase()} → ${flat(last)}`); shut = true; break; }
        if (/You get /.test(last)) got = true;
        else if ((def.blocked && last.includes(def.blocked.slice(0, 20))) || /cannot do that just now/.test(last)) { shut = true; closed++; break; }
      }
      if (got) paid++;
      else if (!shut) fails.push(`${room.id}/${def.id}: ${def.verb.toUpperCase()} ${def.name} never paid out → ${flat(last)}`);
      if (def.hazard && !hazards.has(def.id)) {
        hazards.add(def.id);
        const from = t.mark;
        apply(def.hazard.do, { p: t.p });
        const hurt = t.since(from);
        if (HOLE.test(hurt)) fails.push(`${def.id}: its hazard has a hole in its text → ${flat(hurt)}`);
      }
      worked.add(def.id);
      for (const m of [...mobsInRoom(room.id)]) removeMob(m);
      t.leave();
    }
  }
  for (const def of world.nodes.values()) if (!worked.has(def.id)) fails.push(`${def.id}: placed in no room`);
  assert.equal(report(fails), '');
  assert.ok(placements >= 500 && paid >= placements - 10, `placements ${placements}, paid out ${paid}, closed ${closed}`);
  assert.deepEqual(engineErrors, []);
});
