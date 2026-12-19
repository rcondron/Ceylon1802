import './env';
import assert from 'node:assert/strict';
import test from 'node:test';
import { BACKGROUNDS } from '../server/content';
import { fold } from '../server/engine/text';
import { boot, freezeClock, seedRandom, world } from './harness';
import { report } from './sweep';

freezeClock();
seedRandom(1802);
boot();

/**
 * Where everything comes from. The content is walked as data: an item counts as obtainable when
 * something hands it out (an effect, a reward, a quest's grant, a starting kit), sells it, drops it,
 * yields it, grows it, catches it, or makes it.
 */
const sources = new Map<string, Set<string>>();
const appearing = new Set<string>();
const placed = new Set<string>();

function found(item: unknown, how: string): void {
  if (typeof item !== 'string' || !world.items.has(item)) return;
  const set = sources.get(item) ?? new Set<string>();
  set.add(how);
  sources.set(item, set);
}
const first = (v: unknown): unknown => (Array.isArray(v) ? v[0] : v);

/** Keys under which an item id is being handed out. */
const GIVES = new Set(['giveItem', 'output', 'produce', 'leaves', 'fill', 'cutInto', 'heatInto']);
/** Keys under which an item id is being asked for, tested or used up: no source. */
const TAKES = new Set(['inputs', 'needs', 'takeItem', 'hasItem', 'lacksItem', 'holding', 'wearing', 'tool', 'key', 'fuel', 'seed', 'objectives']);
/** Keys whose contents are lists of things to be had. */
const LOOT = new Set(['yields', 'loot', 'skin', 'entries', 'junk', 'contents', 'sells']);

function walk(o: unknown, how: string, lootish: boolean): void {
  if (!o || typeof o !== 'object') return;
  if (Array.isArray(o)) {
    for (const x of o) { if (typeof x === 'string' && lootish) found(x, how); else walk(x, how, lootish); }
    return;
  }
  for (const [k, v] of Object.entries(o)) {
    if (TAKES.has(k)) continue;
    if (GIVES.has(k)) { found(first(v), how); continue; }
    if (k === 'item' && lootish) { found(v, how); continue; }
    if ((k === 'items' || k === 'grant' || k === 'kit') && Array.isArray(v)) {
      for (const x of v) found(Array.isArray(x) ? x[0] : (x as { item?: unknown })?.item ?? x, how);
      continue;
    }
    if ((k === 'choice' || k === 'wear') && Array.isArray(v)) { for (const x of v) found(x, how); continue; }
    if (k === 'spawn') { const c = first(v); if (typeof c === 'string') appearing.add(c); continue; }
    walk(v, how, lootish || LOOT.has(k));
  }
}

for (const r of world.rooms.values()) for (const ref of r.nodes ?? []) placed.add(typeof ref === 'string' ? ref : ref.node);
for (const n of world.nodes.values()) if (placed.has(n.id)) walk(n, `node ${n.id}`, false);
for (const npc of world.npcs.values()) walk(npc, `person ${npc.id}`, false);
for (const r of world.rooms.values()) {
  walk(r, `room ${r.id}`, false);
  for (const s of r.spawns ?? []) appearing.add(s.creature);
}
for (const q of world.quests.values()) walk(q, `quest ${q.id}`, false);
for (const e of world.events.values()) {
  walk(e, `event ${e.id}`, false);
  for (const s of e.spawns ?? []) appearing.add(s.creature);
}
for (const t of world.lootTables.values()) walk(t, `loot table ${t.id}`, false);
for (const f of world.fishTables.values()) walk(f, `fish table ${f.id}`, false);
for (const c of world.crops.values()) walk(c, `crop ${c.id}`, false);
for (const i of world.items.values()) walk({ consume: i.consume, use: i.use, fill: i.fill, gem: i.gem }, `item ${i.id}`, false);
for (const c of world.creatures.values()) walk(c, `creature ${c.id}`, false);
for (const r of world.recipes.values()) found(r.output, `recipe ${r.id}`);
for (const b of Object.values(BACKGROUNDS)) walk(b, `background ${b.id}`, false);

test('everything in the catalogue can be come by: placed, sold, dropped, grown, caught, made or given', () => {
  const fails: string[] = [];
  for (const i of world.items.values()) {
    if (!i.fixed && !sources.has(i.id)) fails.push(`${i.id} (${i.name}): nothing in the world gives, sells, drops, yields or makes it`);
  }
  assert.equal(report(fails), '');
});

test('every recipe can be supplied: each ingredient is something that can be come by', () => {
  const fails: string[] = [];
  const tagged = (tag: string) => [...world.items.values()].filter(i => (i.tags ?? []).includes(tag) || i.type === tag);
  for (const r of world.recipes.values()) {
    for (const [ref] of r.inputs) {
      const ids = ref.startsWith('tag:') ? tagged(ref.slice(4)).map(i => i.id) : [ref];
      if (!ids.length) fails.push(`${r.id}: nothing answers to the ingredient ${ref}`);
      else if (!ids.some(id => sources.has(id))) fails.push(`${r.id}: the ingredient ${ref} cannot be come by`);
    }
  }
  assert.equal(report(fails), '');
});

test('every gathering place is somewhere, and every creature turns up somewhere', () => {
  const fails: string[] = [];
  for (const n of world.nodes.values()) if (!placed.has(n.id)) fails.push(`node ${n.id}: placed in no room`);
  for (const c of world.creatures.values()) if (!appearing.has(c.id)) fails.push(`creature ${c.id}: no room, event, quest or encounter brings it`);
  assert.equal(report(fails), '');
});

test('names tell things apart: no two items share one, and no two recipes unless they make the same thing', () => {
  const fails: string[] = [];
  const itemsByName = new Map<string, string[]>();
  for (const i of world.items.values()) itemsByName.set(fold(i.name), [...(itemsByName.get(fold(i.name)) ?? []), i.id]);
  for (const [name, ids] of itemsByName) if (ids.length > 1) fails.push(`"${name}" is the name of ${ids.join(' and ')}`);
  // MAKE <name> must mean one thing. Two ways of making the same thing may share its name: the maker's rank and bench decide.
  const outputsByName = new Map<string, Set<string>>();
  for (const r of world.recipes.values()) {
    const out = world.items.get(r.output);
    for (const name of new Set([fold(r.name), ...(out ? [fold(out.name)] : [])])) {
      outputsByName.set(name, (outputsByName.get(name) ?? new Set<string>()).add(r.output));
    }
  }
  for (const [name, outs] of outputsByName) if (outs.size > 1) fails.push(`MAKE ${name.toUpperCase()} could mean ${[...outs].join(' or ')}`);
  assert.equal(report(fails), '');
});

test('a detail in a room never hides behind a feature of the same name', () => {
  const fails: string[] = [];
  for (const r of world.rooms.values()) {
    for (const key of Object.keys(r.details ?? {})) {
      for (const k of key.split('|')) {
        for (const f of r.features ?? []) {
          if (f.hidden || f.if) continue;
          if ([f.name, ...(f.keywords ?? [])].some(n => fold(n) === fold(k))) fails.push(`${r.id}: the detail "${k}" and the feature "${f.name}" answer to the same word`);
        }
      }
    }
  }
  assert.equal(report(fails), '');
});
