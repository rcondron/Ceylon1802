/**
 * Print what the world contains, one definition to a line, for people writing content:
 *
 *   npm run catalog                       how many of each kind
 *   npm run catalog -- items              every item: id, type, value, weight, tags, tool uses, name
 *   npm run catalog -- items rope         only the lines that mention "rope"
 *   npm run catalog -- creatures nodes    several kinds at once
 *
 * Kinds: regions rooms items npcs creatures quests recipes nodes lootTables fishTables
 *        skills factions crops projects riddles events help
 * CONTENT_PACKS narrows the regions loaded, as it does for the validator.
 */
process.env.DB_PATH = ':memory:';

/* eslint-disable @typescript-eslint/no-var-requires */
const { initDatabase, closeDatabase } = require('../db') as typeof import('../db');
const { loadWorld, world } = require('../engine/world') as typeof import('../engine/world');
const { PACK_KINDS } = require('../engine/types') as typeof import('../engine/types');
/* eslint-enable @typescript-eslint/no-var-requires */
import type { PackKind } from '../engine/types';

type Def = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const list = (v: unknown): string => (Array.isArray(v) && v.length ? v.join(',') : '');

const LINE: Record<PackKind, (d: Def) => (string | number)[]> = {
  regions: d => [d.id, `L${d.level?.join('-')}`, d.climate, d.faction ?? '', d.name],
  rooms: d => [d.id, d.region, d.terrain, `[${list(d.flags)}]`, d.title],
  items: d => [d.id, d.type, `v${d.value}`, `w${d.weight}`, d.minLevel ? `L${d.minLevel}` : '', `[${list(d.tags)}]`, d.tool ? `{${list(d.tool)}}` : '', d.name],
  npcs: d => [d.id, d.room, d.faction ?? '', Object.keys(d.services ?? {}).concat(d.shop ? ['shop'] : []).join(','), d.name],
  creatures: d => [d.id, `L${d.level}`, `hp${d.hp}`, d.behavior, `[${list(d.tags)}]`, d.active ?? '', d.name],
  quests: d => [d.id, `L${d.level}`, d.category, d.giver ?? '', d.name],
  recipes: d => [d.id, `${d.skill}:${d.rank}`, d.station ?? '', d.learned ? 'learned' : '', (d.inputs as [string, number][]).map(([i, q]) => `${q} ${i}`).join(' + '), '->', `${d.qty ?? 1} ${d.output}`],
  nodes: d => [d.id, d.verb, `${d.skill}:${d.rank ?? 0}`, d.tool ? `{${d.tool}}` : '', (d.yields as { item: string }[]).map(y => y.item).join(','), d.name],
  lootTables: d => [d.id, (d.entries as { item: string }[]).map(e => e.item).join(',')],
  fishTables: d => [d.id, (d.entries as { item: string }[]).map(e => e.item).join(','), d.name],
  skills: d => [d.id, d.category, d.attr, d.name],
  factions: d => [d.id, d.name],
  crops: d => [d.id, d.seed, '->', d.produce, `${d.minutes}min`, d.name],
  projects: d => [d.id, d.room, d.name],
  riddles: d => [d.id, list(d.answers)],
  events: d => [d.id, d.kind, d.region ?? '', d.schedule ? 'scheduled' : '', d.director ? 'director' : '', d.name],
  help: d => [d.id, d.title],
};

initDatabase();
loadWorld();

const args = process.argv.slice(2);
const kinds = args.filter(a => (PACK_KINDS as readonly string[]).includes(a)) as PackKind[];
const words = args.filter(a => !(PACK_KINDS as readonly string[]).includes(a)).map(a => a.toLowerCase());

if (!kinds.length) {
  for (const k of PACK_KINDS) console.log(`${String((world[k] as Map<string, unknown>).size).padStart(5)}  ${k}`);
  console.log('\nName one or more kinds to list them, and any words to filter by:  npm run catalog -- items rope');
} else {
  for (const k of kinds) {
    if (kinds.length > 1) console.log(`## ${k}`);
    for (const def of (world[k] as unknown as Map<string, Def>).values()) {
      const line = LINE[k](def).filter(x => x !== '' && x !== '[]').join('  ');
      if (words.every(w => line.toLowerCase().includes(w))) console.log(line);
    }
  }
}

closeDatabase();
