import fs from 'fs';
import path from 'path';
import type { ContentPack, Dir, ExitDef, Id, RoomDef } from '../engine/types';
import { BACKGROUNDS, basics } from './core/basics';
import { crafting } from './core/crafting';
import { creatures } from './core/creatures';
import { gathering } from './core/gathering';
import { arms } from './core/items_arms';
import { provisions } from './core/items_food';
import { gear } from './core/items_gear';
import { goods } from './core/items_goods';
import { tools } from './core/items_tools';
import { living } from './core/living';

/**
 * The world, assembled.
 *
 *   core/      what every region shares: skills, factions, the item catalogue, the bestiary,
 *              gathering and fishing tables, the recipe book, crops, riddles, events, help
 *   regions/   one file per region, each exporting `pack`. Files here are found automatically.
 *   travel.ts  the roads, ferries and sea passages that join the regions together
 *
 * To work on a region by itself, name the regions wanted in CONTENT_PACKS
 * (for example CONTENT_PACKS=colombo npm run validate). Core is always loaded;
 * links and passages to regions that are not loaded are left out.
 */

/** A road between two rooms in different regions. The way back is added automatically. */
export interface Link {
  from: Id;
  dir: Dir;
  to: Id;
  /** Direction of the way back (defaults to the opposite); null for a one-way link. */
  back?: Dir | null;
  /** Extra exit data for the way there / the way back (messages, conditions, skill checks). */
  exit?: Partial<ExitDef>;
  backExit?: Partial<ExitDef>;
}

const OPPOSITE: Record<Dir, Dir> = {
  north: 'south', south: 'north', east: 'west', west: 'east',
  northeast: 'southwest', southwest: 'northeast', northwest: 'southeast', southeast: 'northwest',
  up: 'down', down: 'up', in: 'out', out: 'in',
};

const core: ContentPack[] = [
  basics,
  { items: [...arms, ...gear, ...tools, ...provisions, ...goods] },
  { creatures },
  gathering,
  crafting,
  living,
];

const wanted = (process.env.CONTENT_PACKS ?? '').split(',').map(s => s.trim()).filter(s => s && s !== 'core');
/** True when only some of the regions are loaded (authoring one region in isolation). */
export const PARTIAL = wanted.length > 0;

/* eslint-disable @typescript-eslint/no-var-requires */
/** Every file in regions/ that exports a pack; when regions are named, only those files are even opened. */
function loadRegionFiles(): [string, ContentPack][] {
  const dir = path.join(__dirname, 'regions');
  const out: [string, ContentPack][] = [];
  if (!fs.existsSync(dir)) return out;
  const found = new Set<string>();
  for (const file of fs.readdirSync(dir).sort()) {
    const m = /^([a-z0-9_]+)\.(ts|js)$/.exec(file);
    if (!m || file.endsWith('.d.ts') || found.has(m[1])) continue;
    if (PARTIAL && !wanted.includes(m[1])) continue;
    found.add(m[1]);
    const mod = require(path.join(dir, file)) as { pack?: ContentPack; default?: ContentPack };
    const pack = mod.pack ?? mod.default;
    if (pack) out.push([m[1], pack]);
  }
  for (const name of wanted) if (!found.has(name)) console.warn(`[content] CONTENT_PACKS names an unknown region "${name}"`);
  return out;
}

function loadTravel(): { links: Link[]; pack?: ContentPack } {
  const file = ['travel.ts', 'travel.js'].map(f => path.join(__dirname, f)).find(f => fs.existsSync(f));
  if (!file) return { links: [] };
  return require(file) as { links: Link[]; pack?: ContentPack };
}
/* eslint-enable @typescript-eslint/no-var-requires */

const regionPacks = loadRegionFiles();

const travel = loadTravel();
export const packs: ContentPack[] = [...core, ...regionPacks.map(([, pack]) => pack), ...(travel.pack ? [travel.pack] : [])];

const rooms = new Map<Id, RoomDef>();
for (const pack of packs) for (const room of pack.rooms ?? []) rooms.set(room.id, room);

// Join the regions. A link to a region that is not loaded is simply left out.
for (const link of travel.links) {
  const from = rooms.get(link.from);
  const to = rooms.get(link.to);
  if (!from || !to) {
    if (!PARTIAL) console.warn(`[content] travel link ${link.from} -> ${link.to} names a room that does not exist`);
    continue;
  }
  (from.exits ??= {})[link.dir] = link.exit ? { to: to.id, ...link.exit } : to.id;
  if (link.back === null) continue;
  const back = link.back ?? OPPOSITE[link.dir];
  (to.exits ??= {})[back] = link.backExit ? { to: from.id, ...link.backExit } : from.id;
}

// When only some regions are loaded, drop people who live elsewhere and passages that lead elsewhere.
if (PARTIAL) {
  for (const pack of packs) {
    if (!pack.npcs) continue;
    pack.npcs = pack.npcs.filter(n => rooms.has(n.room));
    for (const npc of pack.npcs) {
      const t = npc.services?.transport;
      if (t) npc.services = { ...npc.services, transport: t.filter(x => rooms.has(x.to)) };
    }
  }
}

/** Where new characters come ashore. */
export const START_ROOM: Id = rooms.has('colombo_wharf') ? 'colombo_wharf' : regionPacks[0]?.[1].rooms?.[0]?.id ?? 'colombo_wharf';
export { BACKGROUNDS };
