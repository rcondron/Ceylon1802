import db from '../db';
import { shapeProblems } from './shape';
import { isStatus } from './statuses';
import {
  ATTRS, DIRS, PACK_KINDS, WEAR_SLOTS,
  type ContentPack, type CreatureDef, type CropDef, type EventDef, type ExitDef, type FactionDef, type FishTableDef,
  type HelpDef, type Id, type ItemDef, type LootTableDef, type NodeDef, type NpcDef, type PackKind, type ProjectDef,
  type QuestDef, type RecipeDef, type RegionDef, type RiddleDef, type RoomDef, type SkillDef,
} from './types';

/**
 * The static world: every definition, indexed by id.
 * Built from the content packs in `server/content`, then overlaid with any
 * admin/AI overrides stored in the `world_overrides` table.
 */
export interface World {
  regions: Map<Id, RegionDef>;
  rooms: Map<Id, RoomDef>;
  items: Map<Id, ItemDef>;
  npcs: Map<Id, NpcDef>;
  creatures: Map<Id, CreatureDef>;
  quests: Map<Id, QuestDef>;
  recipes: Map<Id, RecipeDef>;
  nodes: Map<Id, NodeDef>;
  lootTables: Map<Id, LootTableDef>;
  fishTables: Map<Id, FishTableDef>;
  skills: Map<Id, SkillDef>;
  factions: Map<Id, FactionDef>;
  crops: Map<Id, CropDef>;
  projects: Map<Id, ProjectDef>;
  riddles: Map<Id, RiddleDef>;
  events: Map<Id, EventDef>;
  help: Map<Id, HelpDef>;
  startRoom: Id;
  /** Derived indexes. */
  roomsByRegion: Map<Id, RoomDef[]>;
  questsByGiver: Map<Id, QuestDef[]>;
  questsByTurnIn: Map<Id, QuestDef[]>;
  projectsByRoom: Map<Id, ProjectDef[]>;
  itemsByTag: Map<string, ItemDef[]>;
}

function emptyWorld(): World {
  return {
    regions: new Map(), rooms: new Map(), items: new Map(), npcs: new Map(), creatures: new Map(),
    quests: new Map(), recipes: new Map(), nodes: new Map(), lootTables: new Map(), fishTables: new Map(),
    skills: new Map(), factions: new Map(), crops: new Map(), projects: new Map(), riddles: new Map(),
    events: new Map(), help: new Map(), startRoom: '',
    roomsByRegion: new Map(), questsByGiver: new Map(), questsByTurnIn: new Map(), projectsByRoom: new Map(),
    itemsByTag: new Map(),
  };
}

export const world: World = emptyWorld();

export interface WorldReport {
  errors: string[];
  warnings: string[];
  counts: Record<string, number>;
}

type AnyDef = { id: string };

function push<K, V>(map: Map<K, V[]>, key: K, value: V): void {
  const list = map.get(key);
  if (list) list.push(value); else map.set(key, [value]);
}

function buildIndexes(w: World): void {
  w.roomsByRegion.clear(); w.questsByGiver.clear(); w.questsByTurnIn.clear(); w.projectsByRoom.clear(); w.itemsByTag.clear();
  for (const r of w.rooms.values()) push(w.roomsByRegion, r.region, r);
  for (const q of w.quests.values()) {
    if (q.giver) push(w.questsByGiver, q.giver, q);
    const turnIn = q.turnIn ?? q.giver;
    if (turnIn) push(w.questsByTurnIn, turnIn, q);
  }
  for (const p of w.projects.values()) push(w.projectsByRoom, p.room, p);
  for (const i of w.items.values()) {
    // The level of a weapon, a shield or a piece of armour is also the level needed to use it,
    // unless the definition says otherwise (req.level: 1 leaves it open to anybody).
    if ((i.weapon || i.armor) && (i.level ?? 0) > 1 && i.req?.level === undefined) i.req = { ...i.req, level: i.level };
    for (const t of i.tags ?? []) push(w.itemsByTag, t, i);
  }
}

/** Build a world from packs (no database access). Duplicate ids are reported as errors. */
export function buildWorld(packs: ContentPack[], startRoom: Id, target: World = emptyWorld()): { world: World; errors: string[] } {
  const errors: string[] = [];
  for (const kind of PACK_KINDS) (target[kind] as Map<Id, AnyDef>).clear();
  for (const pack of packs) {
    for (const kind of PACK_KINDS) {
      const defs = pack[kind] as AnyDef[] | undefined;
      if (!defs) continue;
      const map = target[kind] as Map<Id, AnyDef>;
      for (const def of defs) {
        if (!def || typeof def.id !== 'string' || !/^[a-z0-9_]+$/.test(def.id)) {
          errors.push(`${kind}: invalid id ${JSON.stringify(def && def.id)} (use lower_snake_case)`);
          continue;
        }
        if (map.has(def.id)) errors.push(`${kind}: duplicate id "${def.id}"`);
        map.set(def.id, def);
      }
    }
  }
  target.startRoom = startRoom;
  buildIndexes(target);
  return { world: target, errors };
}

/**
 * Apply admin/AI overrides stored in the database on top of the built-in content.
 * A malformed override is left out (and reported) rather than loaded: the engine trusts the shape of every definition.
 */
export function applyOverrides(w: World): { applied: number; rejected: string[] } {
  const rows = db.prepare('SELECT kind, id, data, deleted FROM world_overrides').all() as
    { kind: string; id: string; data: string; deleted: number }[];
  let applied = 0;
  const rejected: string[] = [];
  for (const row of rows) {
    if (!(PACK_KINDS as readonly string[]).includes(row.kind)) continue;
    const kind = row.kind as PackKind;
    const map = w[kind] as Map<Id, AnyDef>;
    if (row.deleted) {
      map.delete(row.id);
      applied++;
      continue;
    }
    let def: AnyDef;
    try { def = JSON.parse(row.data) as AnyDef; } catch { rejected.push(`override ${kind}/${row.id}: is not readable JSON`); continue; }
    const problems = /^[a-z0-9_]+$/.test(row.id) ? shapeProblems(kind, def) : ['its id must be lower_snake_case'];
    if (problems.length) { rejected.push(`override ${kind}/${row.id}: ${problems.join('; ')}`); continue; }
    def.id = row.id;
    map.set(row.id, def);
    applied++;
  }
  buildIndexes(w);
  return { applied, rejected };
}

/** Load the live world: built-in content plus overrides. */
export function loadWorld(): WorldReport {
  // Required lazily so that tools can import this module without pulling in all content.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const content = require('../content') as { packs: ContentPack[]; START_ROOM: Id };
  const built = buildWorld(content.packs, content.START_ROOM, world);
  const overrides = applyOverrides(world);
  const report = validateWorld(world);
  report.errors.unshift(...built.errors, ...overrides.rejected);
  return report;
}

export function itemRefExists(w: World, ref: string): boolean {
  if (ref.startsWith('tag:')) return (w.itemsByTag.get(ref.slice(4)) ?? []).length > 0;
  return w.items.has(ref);
}

/** Does an item def satisfy a reference of the form "item_id" or "tag:some_tag"? */
export function itemMatchesRef(def: ItemDef, ref: string): boolean {
  if (ref.startsWith('tag:')) return (def.tags ?? []).includes(ref.slice(4));
  return def.id === ref;
}

export function exitOf(room: RoomDef, dir: string): ExitDef | undefined {
  const e = room.exits?.[dir as keyof typeof room.exits];
  if (!e) return undefined;
  return typeof e === 'string' ? { to: e } : e;
}

// ─────────────────────────────── Validation ───────────────────────────────

const STATIONS_KNOWN = new Set<string>();

export function validateWorld(w: World): WorldReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`);
  const warn = (where: string, msg: string) => warnings.push(`${where}: ${msg}`);

  const toolTags = new Set<string>();
  const stations = new Set<string>();
  for (const i of w.items.values()) {
    for (const t of i.tool ?? []) toolTags.add(t);
    for (const s of i.stations ?? []) stations.add(s);
  }
  for (const r of w.rooms.values()) for (const s of r.stations ?? []) stations.add(s);
  STATIONS_KNOWN.clear();
  for (const s of stations) STATIONS_KNOWN.add(s);

  const needItem = (where: string, ref: unknown): void => {
    const id = Array.isArray(ref) ? ref[0] : ref;
    if (typeof id !== 'string') err(where, `bad item reference ${JSON.stringify(ref)}`);
    else if (!itemRefExists(w, id)) err(where, `unknown item "${id}"`);
  };
  const need = (where: string, map: Map<Id, unknown>, id: unknown, what: string) => {
    if (typeof id !== 'string' || !map.has(id)) err(where, `unknown ${what} "${String(id)}"`);
  };

  /** Walk any value, checking condition and effect vocabulary wherever it appears. */
  const walk = (where: string, v: unknown, kind: string): void => {
    if (Array.isArray(v)) { v.forEach(x => walk(where, x, kind)); return; }
    if (!v || typeof v !== 'object') return;
    const o = v as Record<string, unknown>;
    for (const [k, val] of Object.entries(o)) {
      switch (k) {
        case 'giveItem': case 'takeItem': case 'hasItem': case 'lacksItem': case 'holding': case 'wearing':
          needItem(`${where}.${k}`, val); break;
        case 'startQuest': case 'questActive': case 'questDone': case 'questNotDone': case 'questNone': case 'questReady':
          need(`${where}.${k}`, w.quests, val, 'quest'); break;
        case 'questProgress': case 'objectiveOpen': case 'objectiveDone': {
          const [qid, oid] = val as [string, string];
          const q = w.quests.get(qid);
          if (!q) err(`${where}.${k}`, `unknown quest "${qid}"`);
          else if (!q.objectives.some(ob => ob.id === oid)) err(`${where}.${k}`, `quest "${qid}" has no objective "${oid}"`);
          break;
        }
        case 'teleport': need(`${where}.teleport`, w.rooms, val, 'room'); break;
        case 'spawn': need(`${where}.spawn`, w.creatures, Array.isArray(val) ? val[0] : val, 'creature'); break;
        case 'skillXp': need(`${where}.skillXp`, w.skills, (val as unknown[])[0], 'skill'); break;
        case 'event': if (typeof val === 'string') need(`${where}.event`, w.events, val, 'event'); break;
        case 'score': need(`${where}.score`, w.events, (val as unknown[])[0], 'event'); break;
        case 'recipe': if (typeof val === 'string') need(`${where}.recipe`, w.recipes, val, 'recipe'); break;
        case 'cure': for (const s of Array.isArray(val) ? val : [val]) if (!isStatus(String(s))) err(`${where}.cure`, `unknown status "${String(s)}"`); break;
        case 'cures': for (const s of val as string[]) if (!isStatus(s)) err(`${where}.cures`, `unknown status "${s}"`); break;
        case 'status':
          if (Array.isArray(val) && typeof val[0] === 'string' && !isStatus(val[0])) err(`${where}.status`, `unknown status "${val[0]}"`);
          break;
        case 'rep': case 'repBelow':
          if (Array.isArray(val)) {
            const pairs = Array.isArray(val[0]) ? (val as unknown[][]) : [val as unknown[]];
            for (const p of pairs) need(`${where}.${k}`, w.factions, p[0], 'faction');
          }
          break;
        case 'skill':
          if (Array.isArray(val)) need(`${where}.skill`, w.skills, val[0], 'skill');
          else if (typeof val === 'string') need(`${where}.skill`, w.skills, val, 'skill');
          break;
        case 'tool':
          if (typeof val === 'string' && !toolTags.has(val)) err(`${where}.tool`, `no item provides tool "${val}"`);
          break;
        case 'attr':
          if (Array.isArray(val) && !(ATTRS as readonly string[]).includes(String(val[0]))) err(`${where}.attr`, `unknown attribute "${String(val[0])}"`);
          break;
        default: break;
      }
      if (val && typeof val === 'object') walk(`${where}.${k}`, val, kind);
    }
  };

  // Regions
  for (const r of w.regions.values()) {
    if (r.infirmary) need(`region ${r.id}.infirmary`, w.rooms, r.infirmary, 'room');
    if (r.faction) need(`region ${r.id}.faction`, w.factions, r.faction, 'faction');
    if (!(w.roomsByRegion.get(r.id) ?? []).length) warn(`region ${r.id}`, 'has no rooms');
  }

  // Rooms
  if (!w.rooms.has(w.startRoom)) err('world', `start room "${w.startRoom}" does not exist`);
  for (const r of w.rooms.values()) {
    const where = `room ${r.id}`;
    need(where, w.regions, r.region, 'region');
    if (!r.title || !r.desc) err(where, 'needs a title and description');
    for (const [dir, e] of Object.entries(r.exits ?? {})) {
      if (!(DIRS as readonly string[]).includes(dir)) err(where, `unknown direction "${dir}"`);
      const to = typeof e === 'string' ? e : (e as ExitDef).to;
      if (!w.rooms.has(to)) err(where, `exit ${dir} leads to unknown room "${to}"`);
      else if (to === r.id) warn(where, `exit ${dir} leads back to itself`);
    }
    const gateKeys = new Set<string>();
    for (const g of r.gates ?? []) {
      if (!w.rooms.has(g.to)) err(where, `gate "${g.key}" leads to unknown room "${g.to}"`);
      if (gateKeys.has(g.key)) err(where, `duplicate gate key "${g.key}"`);
      gateKeys.add(g.key);
    }
    for (const s of r.spawns ?? []) need(`${where}.spawns`, w.creatures, s.creature, 'creature');
    for (const n of r.nodes ?? []) need(`${where}.nodes`, w.nodes, typeof n === 'string' ? n : n.node, 'node');
    const fixtureIds = new Set<string>();
    for (const f of r.fixtures ?? []) {
      const def = w.items.get(f.item);
      if (!def) err(`${where}.fixtures`, `unknown item "${f.item}"`);
      else if (!def.fixed) warn(`${where}.fixtures`, `item "${f.item}" is not marked fixed`);
      if (fixtureIds.has(f.id)) err(`${where}.fixtures`, `duplicate fixture id "${f.id}"`);
      fixtureIds.add(f.id);
      if (f.key) needItem(`${where}.fixtures.${f.id}.key`, f.key);
      for (const c of f.contents ?? []) needItem(`${where}.fixtures.${f.id}.contents`, c.item);
      if (f.contents && def && !def.container) err(`${where}.fixtures.${f.id}`, `item "${f.item}" is not a container but has contents`);
    }
    for (const it of r.items ?? []) needItem(`${where}.items`, it.item);
    if (r.fish) need(`${where}.fish`, w.fishTables, r.fish, 'fish table');
    if (r.forage) need(`${where}.forage`, w.lootTables, r.forage, 'loot table');
    const featureIds = new Set<string>();
    for (const f of r.features ?? []) {
      if (featureIds.has(f.id)) err(`${where}.features`, `duplicate feature id "${f.id}"`);
      featureIds.add(f.id);
      for (const a of f.actions ?? []) {
        if (a.item) needItem(`${where}.features.${f.id}.item`, a.item);
        if (a.check) need(`${where}.features.${f.id}.check`, w.skills, a.check.skill, 'skill');
      }
    }
    if (r.plots && !(r.flags ?? []).includes('farmland')) warn(where, 'has plots but is not flagged farmland');
    walk(where, { exits: r.exits, gates: r.gates, features: r.features, onEnter: r.onEnter, spawns: r.spawns, nodes: r.nodes, fixtures: r.fixtures }, 'rooms');
  }

  // Items
  for (const i of w.items.values()) {
    const where = `item ${i.id}`;
    if (!i.name || !i.desc) err(where, 'needs a name and description');
    if (i.slot && !(WEAR_SLOTS as readonly string[]).includes(i.slot)) err(where, `unknown wear slot "${i.slot}"`);
    if (i.weapon) {
      need(`${where}.weapon`, w.skills, i.weapon.skill, 'skill');
      if (i.weapon.ranged && !(w.itemsByTag.get(i.weapon.ranged.ammo) ?? []).length) err(where, `no ammunition carries tag "${i.weapon.ranged.ammo}"`);
    }
    if (i.lot !== undefined) {
      if (![10, 20, 30].includes(i.lot)) err(where, `lot must be 10, 20 or 30, not ${i.lot}`);
      else if ((i.stack ?? 1) < i.lot) err(where, `sells in lots of ${i.lot} but stacks only to ${i.stack ?? 1}`);
      if (i.bound || i.nosell || i.unique) err(where, 'a thing that cannot be sold, or is one of a kind, cannot be sold by the lot');
    }
    if (i.consume?.leaves) needItem(`${where}.consume.leaves`, i.consume.leaves);
    if (i.fill) needItem(`${where}.fill`, i.fill);
    if (i.light?.fuel) needItem(`${where}.light.fuel`, i.light.fuel);
    if (i.seed) need(`${where}.seed`, w.crops, i.seed, 'crop');
    if (i.gem?.cutInto) needItem(`${where}.gem.cutInto`, i.gem.cutInto);
    if (i.gem?.heatInto) needItem(`${where}.gem.heatInto`, i.gem.heatInto);
    if (i.req?.skill) need(`${where}.req`, w.skills, i.req.skill[0], 'skill');
    for (const s of Object.keys(i.skillBonus ?? {})) need(`${where}.skillBonus`, w.skills, s, 'skill');
    if (i.weight < 0 || i.value < 0) err(where, 'weight and value must not be negative');
    if (i.fixed && i.slot) err(where, 'a fixed item cannot be wearable');
    walk(where, { use: i.use, consume: i.consume }, 'items');
  }

  // NPCs
  for (const n of w.npcs.values()) {
    const where = `npc ${n.id}`;
    need(where, w.rooms, n.room, 'room');
    if (n.faction) need(`${where}.faction`, w.factions, n.faction, 'faction');
    for (const s of n.schedule ?? []) if (s.room !== '') need(`${where}.schedule`, w.rooms, s.room, 'room');
    for (const s of n.shop?.sells ?? []) needItem(`${where}.shop`, typeof s === 'string' ? s : s.item);
    for (const s of n.shop?.backroom?.sells ?? []) needItem(`${where}.shop.backroom`, typeof s === 'string' ? s : s.item);
    if (n.shop?.backroom && !n.shop.backroom.sells.length) err(where, 'a back room with nothing in it');
    for (const s of n.services?.train?.skills ?? []) need(`${where}.train`, w.skills, s, 'skill');
    for (const t of n.services?.transport ?? []) need(`${where}.transport`, w.rooms, t.to, 'room');
    for (const r of n.services?.recipes ?? []) need(`${where}.recipes`, w.recipes, r.recipe, 'recipe');
    for (const g of Object.keys(n.gifts ?? {})) needItem(`${where}.gifts`, g);
    if (!n.topics?.length) warn(where, 'has no conversation topics');
    const keys = new Set<string>();
    for (const t of n.topics ?? []) {
      if (!t.keys?.length) err(where, 'a topic has no keys');
      for (const k of t.keys ?? []) {
        if (!t.if && keys.has(k)) warn(where, `topic key "${k}" appears twice without conditions`);
        if (!t.if) keys.add(k);
      }
    }
    walk(where, { greeting: n.greeting, topics: n.topics, barks: n.barks, gifts: n.gifts, shop: n.shop, services: n.services, serve: n.serve }, 'npcs');
  }

  // Creatures
  for (const c of w.creatures.values()) {
    const where = `creature ${c.id}`;
    for (const l of c.loot ?? []) needItem(`${where}.loot`, l.item);
    for (const l of c.skin ?? []) needItem(`${where}.skin`, l.item);
    for (const a of c.attacks ?? []) if (a.status && !isStatus(a.status[0])) err(where, `unknown status "${a.status[0]}"`);
    for (const r of c.rep ?? []) need(`${where}.rep`, w.factions, r[0], 'faction');
    if (c.hp <= 0 || c.level <= 0) err(where, 'hp and level must be positive');
  }

  // Quests
  for (const q of w.quests.values()) {
    const where = `quest ${q.id}`;
    if (q.giver) need(`${where}.giver`, w.npcs, q.giver, 'npc');
    if (q.turnIn) need(`${where}.turnIn`, w.npcs, q.turnIn, 'npc');
    if (q.next) need(`${where}.next`, w.quests, q.next, 'quest');
    if (!q.objectives.length) err(where, 'has no objectives');
    const ids = new Set<string>();
    for (const o of q.objectives) {
      const ow = `${where}.${o.id}`;
      if (ids.has(o.id)) err(ow, 'duplicate objective id');
      ids.add(o.id);
      if (o.after && !q.objectives.some(x => x.id === o.after)) err(ow, `"after" names unknown objective "${o.after}"`);
      switch (o.type) {
        case 'kill':
          if (o.target.startsWith('tag:')) {
            const tag = o.target.slice(4);
            if (![...w.creatures.values()].some(c => (c.tags ?? []).includes(tag))) err(ow, `no creature has tag "${tag}"`);
          } else {
            need(ow, w.creatures, o.target, 'creature');
            // Nobody may draw a weapon in a safe or a holy room: a quarry that lives nowhere else cannot be fought at all.
            const homes = [...w.rooms.values()].filter(r => (r.spawns ?? []).some(sp => sp.creature === o.target));
            const eventHomes = [...w.events.values()].flatMap(e => e.spawns ?? []).filter(sp => sp.creature === o.target);
            const open = homes.filter(r => !(r.flags ?? []).some(f => f === 'safe' || f === 'sacred'));
            if (homes.length && !open.length && !eventHomes.length) err(ow, `"${o.target}" is found only where fighting is forbidden (${homes.map(r => r.id).join(', ')})`);
          }
          break;
        case 'have': case 'deliver': case 'craft': case 'catch': case 'gather': case 'sell': case 'use':
          needItem(ow, o.target);
          if (o.type === 'deliver') need(`${ow}.to`, w.npcs, o.to, 'npc');
          break;
        case 'talk': need(ow, w.npcs, o.target, 'npc'); break;
        case 'visit': need(ow, w.rooms, o.target, 'room'); break;
        case 'skill': need(ow, w.skills, o.target, 'skill'); break;
        default: break;
      }
    }
    for (const [item] of q.grant ?? []) needItem(`${where}.grant`, item);
    for (const [item] of q.rewards.items ?? []) needItem(`${where}.rewards`, item);
    for (const item of q.rewards.choice ?? []) needItem(`${where}.rewards.choice`, item);
    for (const [f] of q.rewards.rep ?? []) need(`${where}.rewards.rep`, w.factions, f, 'faction');
    for (const [s] of q.rewards.skillXp ?? []) need(`${where}.rewards.skillXp`, w.skills, s, 'skill');
    for (const r of q.rewards.recipes ?? []) need(`${where}.rewards.recipes`, w.recipes, r, 'recipe');
    walk(where, { if: q.if }, 'quests');
  }

  // Recipes
  for (const r of w.recipes.values()) {
    const where = `recipe ${r.id}`;
    need(where, w.skills, r.skill, 'skill');
    needItem(`${where}.output`, r.output);
    for (const [ref] of r.inputs) needItem(`${where}.inputs`, ref);
    for (const t of r.tools ?? []) if (!toolTags.has(t)) err(where, `no item provides tool "${t}"`);
    if (r.station && !stations.has(r.station)) err(where, `no room or item provides station "${r.station}"`);
  }

  // Nodes, tables, crops, projects, events
  for (const n of w.nodes.values()) {
    const where = `node ${n.id}`;
    need(where, w.skills, n.skill, 'skill');
    if (n.tool && !toolTags.has(n.tool)) err(where, `no item provides tool "${n.tool}"`);
    for (const y of n.yields) needItem(`${where}.yields`, y.item);
    walk(where, { if: n.if, hazard: n.hazard }, 'nodes');
  }
  for (const t of w.lootTables.values()) for (const e of t.entries) needItem(`loot table ${t.id}`, e.item);
  for (const t of w.fishTables.values()) {
    for (const e of t.entries) needItem(`fish table ${t.id}`, e.item);
    for (const e of t.junk ?? []) needItem(`fish table ${t.id}.junk`, e.item);
    walk(`fish table ${t.id}`, t.entries, 'fishTables');
  }
  for (const c of w.crops.values()) {
    needItem(`crop ${c.id}.seed`, c.seed);
    needItem(`crop ${c.id}.produce`, c.produce);
    if (w.items.get(c.seed)?.seed !== c.id) err(`crop ${c.id}`, `seed item "${c.seed}" does not name this crop in its "seed" field`);
  }
  for (const p of w.projects.values()) {
    need(`project ${p.id}`, w.rooms, p.room, 'room');
    for (const n of p.needs) needItem(`project ${p.id}.needs`, n.item);
    for (const [f] of p.rewards.rep ?? []) need(`project ${p.id}.rewards`, w.factions, f, 'faction');
    walk(`project ${p.id}`, { if: p.if }, 'projects');
  }
  for (const e of w.events.values()) {
    const where = `event ${e.id}`;
    if (e.region) need(where, w.regions, e.region, 'region');
    if (!e.schedule && !e.director) warn(where, 'has neither a schedule nor director: true, so it will never run');
    for (const s of e.spawns ?? []) { need(`${where}.spawns`, w.rooms, s.room, 'room'); need(`${where}.spawns`, w.creatures, s.creature, 'creature'); }
    for (const p of e.prizes ?? []) for (const [item] of p.items ?? []) needItem(`${where}.prizes`, item);
    for (const [item] of e.participation?.items ?? []) needItem(`${where}.participation`, item);
    if (e.score?.target && e.score.type !== 'kill' && e.score.type !== 'win' && e.score.type !== 'points') needItem(`${where}.score`, e.score.target);
  }
  for (const f of w.factions.values()) for (const [r] of f.rivals ?? []) need(`faction ${f.id}.rivals`, w.factions, r, 'faction');

  // Names tell things apart. A player types a name: it must mean one thing.
  const sameName = (s: string) => s.toLowerCase().replace(/['’‘`]/g, '');
  const itemNames = new Map<string, Id>();
  for (const i of w.items.values()) {
    const other = itemNames.get(sameName(i.name));
    if (other) err(`item ${i.id}`, `has the same name as item ${other} ("${i.name}"): give one of them a name of its own, or make them one item`);
    else itemNames.set(sameName(i.name), i.id);
  }
  // Two ways of making the same thing may share its name (the maker's rank and bench decide between them); two different things may not.
  const madeUnder = new Map<string, Id>();
  for (const r of w.recipes.values()) {
    const out = w.items.get(r.output);
    for (const n of new Set([sameName(r.name), ...(out ? [sameName(out.name)] : [])])) {
      const other = madeUnder.get(n);
      if (other && other !== r.output) err(`recipe ${r.id}`, `MAKE ${n.toUpperCase()} could mean ${other} or ${r.output}: rename the recipe`);
      else madeUnder.set(n, r.output);
    }
  }
  // A detail is reached by its exact word; a feature that goes by the same word would always answer first.
  for (const r of w.rooms.values()) {
    for (const key of Object.keys(r.details ?? {})) {
      for (const k of key.split('|')) {
        const f = (r.features ?? []).find(x => !x.hidden && !x.if && [x.name, ...(x.keywords ?? [])].some(n => sameName(n) === sameName(k)));
        if (f) err(`room ${r.id}.details`, `"${k}" is also what the feature "${f.name}" answers to: fold the detail into the feature, or give it another word`);
      }
    }
  }

  // Reachability from the start room (exits, gates, transport, teleports).
  const links = new Map<Id, Set<Id>>();
  const link = (a: Id, b: Id) => { if (!links.has(a)) links.set(a, new Set()); links.get(a)!.add(b); };
  const collectTeleports = (from: Id, v: unknown): void => {
    if (Array.isArray(v)) { v.forEach(x => collectTeleports(from, x)); return; }
    if (!v || typeof v !== 'object') return;
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      if (k === 'teleport' && typeof val === 'string') link(from, val);
      else if (val && typeof val === 'object') collectTeleports(from, val);
    }
  };
  for (const r of w.rooms.values()) {
    for (const e of Object.values(r.exits ?? {})) link(r.id, typeof e === 'string' ? e : (e as ExitDef).to);
    for (const g of r.gates ?? []) link(r.id, g.to);
    collectTeleports(r.id, [r.features, r.onEnter]);
  }
  for (const n of w.npcs.values()) {
    const rooms = [n.room, ...(n.schedule ?? []).map(s => s.room).filter(Boolean)];
    for (const from of rooms) {
      for (const t of n.services?.transport ?? []) link(from, t.to);
      collectTeleports(from, [n.topics, n.gifts]);
    }
  }
  const seen = new Set<Id>([w.startRoom]);
  const queue = [w.startRoom];
  while (queue.length) {
    const cur = queue.pop() as Id;
    for (const next of links.get(cur) ?? []) if (!seen.has(next) && w.rooms.has(next)) { seen.add(next); queue.push(next); }
  }
  for (const r of w.rooms.values()) if (!seen.has(r.id)) warn(`room ${r.id}`, 'cannot be reached from the start room');

  // One-way exits are usually mistakes.
  const opposite: Record<string, string> = {
    north: 'south', south: 'north', east: 'west', west: 'east', northeast: 'southwest', southwest: 'northeast',
    northwest: 'southeast', southeast: 'northwest', up: 'down', down: 'up', in: 'out', out: 'in',
  };
  for (const r of w.rooms.values()) {
    for (const [dir, e] of Object.entries(r.exits ?? {})) {
      const to = typeof e === 'string' ? e : (e as ExitDef).to;
      const dest = w.rooms.get(to);
      if (!dest) continue;
      const back = exitOf(dest, opposite[dir]);
      if (!back) warn(`room ${r.id}`, `exit ${dir} → ${to} has no way back (${opposite[dir]})`);
      else if (back.to !== r.id) warn(`room ${r.id}`, `exit ${dir} → ${to}, but ${to} ${opposite[dir]} → ${back.to}`);
    }
  }

  const counts: Record<string, number> = {};
  for (const kind of PACK_KINDS) counts[kind] = (w[kind] as Map<Id, unknown>).size;
  return { errors, warnings, counts };
}

/** Is `station` a station name that exists somewhere in the world? */
export function knownStation(station: string): boolean {
  return STATIONS_KNOWN.has(station);
}

// ── Admin overrides ──

export function saveOverride(kind: PackKind, id: Id, def: unknown, source: string): void {
  db.prepare(`INSERT INTO world_overrides (kind, id, data, source, deleted, updated_at) VALUES (?, ?, ?, ?, 0, ?)
              ON CONFLICT(kind, id) DO UPDATE SET data = excluded.data, source = excluded.source, deleted = 0, updated_at = excluded.updated_at`)
    .run(kind, id, JSON.stringify(def), source, Date.now());
}
export function deleteDef(kind: PackKind, id: Id, source: string): void {
  db.prepare(`INSERT INTO world_overrides (kind, id, data, source, deleted, updated_at) VALUES (?, ?, '{}', ?, 1, ?)
              ON CONFLICT(kind, id) DO UPDATE SET deleted = 1, source = excluded.source, updated_at = excluded.updated_at`)
    .run(kind, id, source, Date.now());
}
export function revertOverride(kind: PackKind, id: Id): void {
  db.prepare('DELETE FROM world_overrides WHERE kind = ? AND id = ?').run(kind, id);
}
export function listOverrides(): { kind: string; id: string; source: string; deleted: number; updated_at: number }[] {
  return db.prepare('SELECT kind, id, source, deleted, updated_at FROM world_overrides ORDER BY updated_at DESC').all() as
    { kind: string; id: string; source: string; deleted: number; updated_at: number }[];
}

let builtin: Map<string, AnyDef> | null = null;

/** The definition as it ships in the content packs, ignoring overrides (undefined if it only exists as an override). */
export function builtinDef(kind: PackKind, id: Id): unknown {
  if (!builtin) {
    builtin = new Map();
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const content = require('../content') as { packs: ContentPack[] };
    for (const pack of content.packs) {
      for (const k of PACK_KINDS) for (const def of (pack[k] as AnyDef[] | undefined) ?? []) builtin.set(`${k}/${def.id}`, def);
    }
  }
  return builtin.get(`${kind}/${id}`);
}
