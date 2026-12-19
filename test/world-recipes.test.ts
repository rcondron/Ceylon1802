import './env';
import assert from 'node:assert/strict';
import test from 'node:test';
import { mobsInRoom, removeMob } from '../server/engine/state';
import { boot, ch, engineErrors, freezeClock, items, seedRandom, setHour, spawn, voc, wait, world, type Tester } from './harness';
import { flat, HOLE, report, standIn } from './sweep';

freezeClock();
seedRandom(1802);
boot();

/** Where each kind of station is to be found; a safe room for choice. */
const stationRoom = new Map<string, string>();
const safe = (roomId: string): boolean => (world.rooms.get(roomId)?.flags ?? []).includes('safe');
for (const r of world.rooms.values()) {
  for (const s of voc.stationsHere(r.id)) {
    const known = stationRoom.get(s);
    if (!known || (safe(r.id) && !safe(known))) stationRoom.set(s, r.id);
  }
}

const serving = (tool: string) => [...world.items.values()].filter(i => (i.tool ?? []).includes(tool) && !i.fixed).sort((a, b) => a.value - b.value)[0];
/** The cheapest thing that answers to an ingredient: an item id, or "tag:fish". */
const answering = (ref: string) => (ref.startsWith('tag:')
  ? [...world.items.values()].filter(i => !i.fixed && ((i.tags ?? []).includes(ref.slice(4)) || i.type === ref.slice(4))).sort((a, b) => a.value - b.value)[0]
  : world.items.get(ref));
const lying = (roomId: string, pred: (i: items.Inst) => boolean): number => items.looseInRoom(roomId).filter(pred).reduce((sum, i) => sum + i.qty, 0);

/** Put every ingredient in the maker's pack or hands (or at their feet, if it takes both arms). */
function supply(t: Tester, recipeId: string, inputs: [string, number][], fails: string[]): boolean {
  for (const [ref, qty] of inputs) {
    const def = answering(ref);
    if (!def) { fails.push(`${recipeId}: nothing in the world answers to the ingredient ${ref}`); return false; }
    const have = (): number => items.countCarried(t.p.id, ref) + lying(t.p.roomId, i => i.def.hands === 2 && items.matchesRef(i, ref));
    if (have() < qty) t.give(def.id, qty - have());
    if (have() < qty) { fails.push(`${recipeId}: could not carry ${qty} × ${def.name}`); return false; }
  }
  return true;
}

test('every recipe can be made by a master with the makings, the tools and the right bench', () => {
  const fails: string[] = [];
  let made = 0;
  let n = 0;
  setHour(12);
  for (const r of world.recipes.values()) {
    const out = world.items.get(r.output);
    if (!out) { fails.push(`${r.id}: makes ${r.output}, which does not exist`); continue; }
    const room = r.station ? stationRoom.get(r.station) : 'colombo_wharf';
    if (!room) { fails.push(`${r.id}: no room in the world has a ${r.station}`); continue; }
    const t = spawn(standIn('Maker', n++), { level: 60 });
    for (const sk of world.skills.keys()) t.setSkill(sk, ch.MAX_SKILL);
    for (const x of world.recipes.values()) if (x.learned) ch.learnRecipe(t.p, x.id);
    t.goto(room);
    for (const m of [...mobsInRoom(room)]) removeMob(m);
    items.destroyAllOwnedBy(t.p.id);
    t.give('explorers_pack');
    t.ready(); t.cmd('wear explorers pack');
    t.ready(); t.cmd('open explorers pack');
    t.ready();
    // The makings first (pack, hands or feet); then the hands are cleared for the tools.
    if (!supply(t, r.id, r.inputs, fails)) { t.leave(); continue; }
    for (const h of ['right', 'left'] as const) {
      const held = t.hand(h);
      if (!held) continue;
      t.ready();
      t.cmd(world.items.get(held)?.hands === 2 ? `drop ${h}` : `stow ${h}`);
    }
    const tools: string[] = [];
    let ok = true;
    for (const tool of r.tools ?? []) {
      if (tools.some(id => (world.items.get(id)?.tool ?? []).includes(tool))) continue;
      const pick = serving(tool);
      if (!pick) { fails.push(`${r.id}: nothing in the world serves as the tool "${tool}"`); ok = false; break; }
      tools.push(pick.id);
    }
    if (ok && tools.length > 2) { fails.push(`${r.id}: needs ${tools.length} different tools in two hands: ${tools.join(', ')}`); ok = false; }
    if (!ok) { t.leave(); continue; }
    for (const id of tools) {
      t.give(id);
      t.ready();
      if (t.hand('right') !== id && t.hand('left') !== id) t.cmd(`hold ${world.items.get(id)?.name}`);
      if (t.hand('right') !== id && t.hand('left') !== id) { fails.push(`${r.id}: could not take the ${world.items.get(id)?.name} in hand`); ok = false; }
    }
    if (!ok) { t.leave(); continue; }
    const count = (): number => items.countCarried(t.p.id, r.output) + lying(room, i => i.def.id === r.output);
    const before = count();
    let got = false;
    let last = '';
    // Even a master spoils a piece now and then: five tries, with the makings made good each time.
    for (let attempt = 0; attempt < 5 && !got; attempt++) {
      if (!supply(t, r.id, r.inputs, fails)) break;
      t.ready();
      t.p.sp = ch.maxSp(t.p);
      t.p.fp = ch.maxFp(t.p);
      const from = t.mark;
      t.cmd(`make ${r.name}`);
      wait((r.time ?? 3) + 1);
      last = t.since(from);
      if (HOLE.test(last) || !last.trim()) { fails.push(`${r.id}: MAKE ${r.name} → ${flat(last, 220)}`); break; }
      if (!last.includes(out.name) && /You set to work making/.test(last)) { fails.push(`${r.id}: MAKE ${r.name} set about making something else → ${flat(last, 220)}`); break; }
      if (count() > before) got = true;
      else if (!/goes wrong under your hands/.test(last)) break;
    }
    if (got) made++;
    else fails.push(`${r.id}: MAKE ${r.name} (${r.station ?? 'no station'}, at ${room}) → ${flat(last, 220)}`);
    for (const loose of items.looseInRoom(room)) items.destroyItem(loose);
    t.leave();
  }
  assert.equal(report(fails), '');
  assert.ok(made >= 300 && made === world.recipes.size, `recipes ${world.recipes.size}, made ${made}`);
  assert.deepEqual(engineErrors, []);
});
