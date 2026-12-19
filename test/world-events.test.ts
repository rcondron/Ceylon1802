import './env';
import assert from 'node:assert/strict';
import test from 'node:test';
import { mobsInRoom } from '../server/engine/state';
import type { EventDef, ItemDef, NpcDef, RoomDef } from '../server/engine/types';
import { boot, engineErrors, events, freezeClock, seedRandom, spawn, world } from './harness';
import { flat, HOLE, report, standIn, strip } from './sweep';

/**
 * Every festival, fair, hunt and competition on the calendar, and every surprise the director
 * keeps up its sleeve: begun, looked up, scored in, and ended with its prizes given out. And for
 * each competition, whether the country it is held in gives anybody the means to win it.
 */

freezeClock();
seedRandom(1802);
boot();

const errorsBefore = engineErrors.length;
const score = (def: EventDef) => def.score as NonNullable<EventDef['score']>;
const counts = (target: string | undefined, id: string, tags: string[] | undefined): boolean =>
  !target || (target.startsWith('tag:') ? (tags ?? []).includes(target.slice(4)) : target === id);
const tagsOf = (id: string): string[] | undefined => world.items.get(id)?.tags;
/** Where a competition's deeds count: its own region, or anywhere. */
const ground = (def: EventDef): RoomDef[] => (def.score?.region ? world.roomsByRegion.get(def.score.region) ?? [] : [...world.rooms.values()]);
/** A trader buys by type, by tag, or everything: the engine's own rule. */
const buys = (npc: NpcDef, item: ItemDef): boolean => {
  const list = npc.shop?.buys;
  if (!list?.length || item.bound || item.nosell || item.fixed) return false;
  const tags = item.tags ?? [];
  if (tags.includes('contraband') && !list.includes('contraband')) return false;
  return list.includes('all') || list.includes(item.type) || list.some(b => tags.includes(b));
};

/** The benches, forges and wheels a room offers: its own, and those of the furniture that stands in it. */
function stationsOf(room: RoomDef): Set<string> {
  const out = new Set<string>(room.stations ?? []);
  for (const f of room.fixtures ?? []) for (const st of world.items.get(f.item)?.stations ?? []) out.add(st);
  return out;
}

/** Is there, anywhere in what the world defines, an effect that scores points for this event? */
function scoredSomewhere(eventId: string): boolean {
  const seen = new Set<unknown>();
  const walk = (v: unknown): boolean => {
    if (!v || typeof v !== 'object' || seen.has(v)) return false;
    seen.add(v);
    if (Array.isArray(v)) return v.some(walk);
    const o = v as Record<string, unknown>;
    if (Array.isArray(o.score) && o.score[0] === eventId) return true;
    return Object.values(o).some(walk);
  };
  return [world.rooms, world.npcs, world.items, world.quests, world.creatures, world.nodes].some(m => [...m.values()].some(walk));
}

/** Why nobody could win this competition, or '' if somebody could. */
function unwinnable(def: EventDef): string {
  const s = score(def);
  const rooms = ground(def);
  const where = s.region ? `in ${world.regions.get(s.region)?.name ?? s.region}` : 'anywhere';
  switch (s.type) {
    case 'catch': {
      const fish = rooms.flatMap(r => (r.fish ? world.fishTables.get(r.fish)?.entries ?? [] : [])).filter(e => !e.legendary && counts(s.target, e.item, tagsOf(e.item)));
      if (!fish.length) return `nothing that counts can be caught ${where}`;
      const heaviest = Math.max(...fish.map(e => e.lb[1]));
      if (s.mode === 'max' && s.min && heaviest < s.min) return `the mark is ${s.min} lb and the heaviest fish ${where} runs to ${heaviest} lb`;
      return '';
    }
    case 'kill': {
      const met = new Set<string>();
      for (const r of rooms) for (const sp of r.spawns ?? []) met.add(sp.creature);
      for (const sp of def.spawns ?? []) met.add(sp.creature);
      const quarry = [...met].map(id => world.creatures.get(id)).filter(c => c && !c.protected && counts(s.target, c.id, c.tags));
      return quarry.length ? '' : `nothing that counts is to be met with ${where}`;
    }
    case 'gather': {
      const fromNode = rooms.some(r => (r.nodes ?? []).some(ref => {
        const node = world.nodes.get(typeof ref === 'string' ? ref : ref.node);
        return !!node?.yields.some(y => counts(s.target, y.item, tagsOf(y.item)));
      }));
      const fromField = rooms.some(r => r.plots) && [...world.crops.values()].some(c => counts(s.target, c.produce, tagsOf(c.produce)));
      return fromNode || fromField ? '' : `nothing that counts can be gathered ${where}`;
    }
    case 'craft': {
      // A fire can be lit wherever there is ground to light it on; a bench, a forge or a wheel has to be there already.
      const has = (station: string | undefined): boolean => !station || station === 'fire' || rooms.some(r => stationsOf(r).has(station));
      const byRecipe = [...world.recipes.values()].filter(r => counts(s.target, r.output, tagsOf(r.output)));
      // A cut stone is made at the lapidary's wheel, by CUT: it is in no recipe book.
      const byWheel = [...world.items.values()].filter(i => i.gem?.cutInto && counts(s.target, i.gem.cutInto, tagsOf(i.gem.cutInto)));
      if (!byRecipe.length && !byWheel.length) return 'nothing that counts can be made';
      return byRecipe.some(r => has(r.station)) || (byWheel.length > 0 && has('lapidary_wheel')) ? '' : `no room ${where} has the bench, forge or wheel that such work needs`;
    }
    case 'sell': {
      const goods = [...world.items.values()].filter(i => counts(s.target, i.id, i.tags));
      if (!goods.length) return 'no goods of the kind exist';
      const here = new Set(rooms.map(r => r.id));
      const buyer = [...world.npcs.values()].some(n => n.shop && here.has(n.room ?? '') && goods.some(g => buys(n, g)));
      return buyer ? '' : `no trader ${where} buys such goods`;
    }
    case 'win': {
      if (s.target === 'duel') return '';
      if (s.target === 'pvp') return rooms.some(r => (r.flags ?? []).some(f => f === 'pvp' || f === 'arena')) ? '' : `there is no ground ${where} on which players may fight each other`;
      const here = new Set(rooms.map(r => r.id));
      return [...world.npcs.values()].some(n => n.services?.game === s.target && here.has(n.room ?? '')) ? '' : `nobody ${where} plays ${s.target}`;
    }
    case 'points':
      return scoredSomewhere(def.id) ? '' : 'nothing in the world scores a point for it';
    default:
      return `an unknown way of scoring: ${String(s.type)}`;
  }
}

test('every competition can be won with what its country offers', () => {
  const fails: string[] = [];
  let n = 0;
  for (const def of world.events.values()) {
    if (!def.score) continue;
    n++;
    const why = unwinnable(def);
    if (why) fails.push(`${def.id}: ${why}`);
    const s = score(def);
    if (s.min !== undefined && !(s.min > 0)) fails.push(`${def.id}: a mark of ${s.min} is no mark`);
    if ((def.prizes ?? []).length && !def.prizes?.some(p => p.rank === 1)) fails.push(`${def.id}: prizes, but none for coming first`);
    for (const prize of [...(def.prizes ?? []), ...(def.participation ? [def.participation] : [])]) {
      for (const [id, qty] of prize.items ?? []) {
        if (!world.items.has(id)) fails.push(`${def.id}: a prize that does not exist (${id})`);
        else if (!(qty > 0)) fails.push(`${def.id}: ${qty} of ${id} as a prize`);
      }
    }
  }
  assert.equal(report(fails), '');
  assert.ok(n >= 25, `only ${n} competitions were found`);
});

test('the check itself knows a competition that nobody could win', () => {
  const held = (rule: NonNullable<EventDef['score']>): string => unwinnable({ id: 'x', name: 'X', kind: 'competition', desc: '', start: '', end: '', score: rule });
  assert.match(held({ type: 'catch', target: 'tag:fish', mode: 'max', label: 'lb', min: 5000 }), /heaviest fish anywhere runs to/);
  assert.match(held({ type: 'kill', target: 'no_such_beast', mode: 'sum', label: 'x' }), /nothing that counts is to be met with/);
  assert.match(held({ type: 'gather', target: 'pearl_oyster', mode: 'sum', label: 'x', region: 'kandy' }), /nothing that counts can be gathered in /);
  assert.match(held({ type: 'craft', target: 'tag:no_such_tag', mode: 'sum', label: 'x' }), /nothing that counts can be made/);
  assert.match(held({ type: 'sell', target: 'tag:no_such_tag', mode: 'sum', label: 'x' }), /no goods of the kind/);
  assert.match(held({ type: 'win', target: 'chess', mode: 'sum', label: 'x' }), /nobody anywhere plays chess/);
  assert.match(held({ type: 'points', mode: 'sum', label: 'x' }), /nothing in the world scores a point/);
});

test('every event can be begun, looked up, scored in and ended, and says what it should each time', () => {
  const fails: string[] = [];
  let n = 0;
  let prizes = 0;
  for (const def of world.events.values()) {
    const t = spawn(standIn('Herald', n++), { level: 20 });
    const s = def.score;
    // Event news now stays on its own ground: the herald must stand in the event's region to hear it.
    const where = def.region ?? s?.region;
    if (where && world.roomsByRegion.has(where)) t.goto((world.roomsByRegion.get(where) ?? [])[0]?.id ?? t.p.roomId);
    t.clear();

    const ev = events.startEvent(def.id, 12);
    if (!ev) { fails.push(`${def.id}: would not begin`); t.leave(); continue; }
    const opening = strip(t.all());
    if (!opening.includes(strip(def.name)) || !opening.includes(strip(def.start).slice(0, 40))) fails.push(`${def.id}: its beginning was not announced → ${flat(opening)}`);
    if (HOLE.test(opening)) fails.push(`${def.id}: a hole in the announcement → ${flat(opening)}`);
    const listed = t.cmd('events');
    if (!strip(listed).includes(strip(def.name)) || HOLE.test(listed)) fails.push(`${def.id}: EVENTS while it runs → ${flat(listed, 260)}`);
    for (const line of def.gossip ?? []) if (!line.trim() || HOLE.test(line)) fails.push(`${def.id}: gossip with a hole in it → ${flat(line)}`);
    for (const [key, value] of Object.entries(def.mods ?? {})) if (!(value > 0) || !Number.isFinite(value)) fails.push(`${def.id}: ${key} is multiplied by ${value}`);

    for (const sp of def.spawns ?? []) {
      const room = world.rooms.get(sp.room);
      if (!room) { fails.push(`${def.id}: spawns in a room that does not exist (${sp.room})`); continue; }
      if ((room.flags ?? []).includes('safe')) fails.push(`${def.id}: brings ${sp.creature} to ${sp.room}, where nobody may fight`);
      const come = mobsInRoom(sp.room).filter(m => m.eventId === ev.row.id && m.def.id === sp.creature).length;
      if (come !== sp.max) fails.push(`${def.id}: ${come} of ${sp.max} ${sp.creature} came to ${sp.room}`);
    }

    if (s) {
      // One deed that reaches the mark, done where it counts.
      const amount = Math.max(s.min ?? 1, 1);
      const tag = s.target?.startsWith('tag:') ? s.target.slice(4) : undefined;
      t.clear();
      if (s.type === 'points') events.addScore(t.p, def.id, amount, 'sum');
      else events.scoreEvent(t.p, s.type, tag ? 'something' : s.target ?? 'something', amount, tag ? [tag] : undefined, s.type === 'catch' ? `${amount} lb something` : undefined);
      const credited = strip(t.all());
      if (!credited.includes(strip(def.name)) || !credited.includes(s.label) || HOLE.test(credited)) fails.push(`${def.id}: a deed that counts was credited so → ${flat(credited)}`);
      const board = strip(t.cmd('scores'));
      if (!board.includes(t.p.name) || HOLE.test(board)) fails.push(`${def.id}: SCORES → ${flat(board, 260)}`);
    }

    const coinsBefore = t.p.coins;
    t.clear();
    events.endEvent(ev);
    const closing = strip(t.all());
    if (!closing.includes(strip(def.end).slice(0, 40))) fails.push(`${def.id}: its ending was not announced → ${flat(closing)}`);
    if (HOLE.test(closing)) fails.push(`${def.id}: a hole in the ending → ${flat(closing, 300)}`);
    if (events.isEventActive(def.id)) fails.push(`${def.id}: still running after it was ended`);
    for (const sp of def.spawns ?? []) {
      if (mobsInRoom(sp.room).some(m => m.eventId === ev.row.id)) fails.push(`${def.id}: its ${sp.creature} stayed behind in ${sp.room}`);
    }
    if (s) {
      const first = (def.prizes ?? []).find(p => p.rank === 1);
      if (!closing.includes(`First: ${t.p.name}`)) fails.push(`${def.id}: the winner was not named → ${flat(closing, 300)}`);
      // "1 bouts won" would be a slip of the pen: one of anything is singular.
      const one = /\(1 ([a-z]+)s\b/.exec(closing);
      if (one) fails.push(`${def.id}: “1 ${one[1]}s” in the result → ${flat(closing, 300)}`);
      if (first) {
        prizes++;
        if (!closing.includes('you placed first')) fails.push(`${def.id}: the winner was not told → ${flat(closing, 300)}`);
        if (first.coins && t.p.coins !== coinsBefore + first.coins) fails.push(`${def.id}: a purse of ${first.coins}, and the winner is ${t.p.coins - coinsBefore} the richer`);
        if (first.title && !(t.p.data.titles ?? []).includes(first.title)) fails.push(`${def.id}: the title “${first.title}” was not given`);
        for (const [id] of first.items ?? []) if (!t.count(id)) fails.push(`${def.id}: the prize ${id} did not reach the winner → ${flat(closing, 300)}`);
      }
    }
    t.leave();
  }
  assert.equal(report(fails), '');
  assert.ok(n >= 45, `only ${n} events were found`);
  assert.ok(prizes >= 25, `only ${prizes} first prizes were given`);
  assert.deepEqual(engineErrors.slice(errorsBefore), []);
});

test('event news stays on its own ground: a regional event is not heard across the island', () => {
  const def = [...world.events.values()].find(d => (d.region ?? d.score?.region) && (d.region ?? d.score?.region) !== 'colombo');
  assert.ok(def, 'some event belongs to a region other than Colombo');
  const where = (def.region ?? def.score?.region) as string;
  const far = spawn(standIn('Bystander', 90), { level: 5 }); // at the Colombo wharf
  const near = spawn(standIn('Witness', 91), { level: 5 });
  near.goto((world.roomsByRegion.get(where) ?? [])[0].id);
  far.clear(); near.clear();
  const ev = events.startEvent(def.id, 6);
  assert.ok(ev);
  assert.match(near.all(), new RegExp(def.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), 'heard where it happens');
  assert.doesNotMatch(far.all(), /./s, 'silence a district away');
  events.endEvent(ev);
  far.leave(); near.leave();
});
