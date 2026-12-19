import type { Player } from './state';
import { DIRS, type Dir, type Id, type RoomDef } from './types';
import { exitOf, world } from './world';

/**
 * The player's chart: the rooms they have walked, drawn as boxes joined by lines,
 * one chart per "ground" — a district's open country is one ground, and every
 * building, cave or mine interior is a small ground of its own, so no chart
 * grows beyond reading.
 */

interface Zone {
  id: string;
  name: string;
  /** Grid position of every room on this ground, laid out once at load. */
  pos: Map<Id, [number, number]>;
}

const zoneByRoom = new Map<Id, Zone>();
let built = false;

/** Indoors by the same lights as the weather. */
function indoors(r: RoomDef): boolean {
  return (r.flags ?? []).includes('indoors') || ['building', 'cave', 'mine', 'underwater'].includes(r.terrain);
}

/** Which way each exit pulls a box on the grid. UP/DOWN/IN/OUT have no compass, so they borrow one. */
const VEC: Record<Dir, [number, number]> = {
  north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0],
  northeast: [1, -1], northwest: [-1, -1], southeast: [1, 1], southwest: [-1, 1],
  up: [0, -1], down: [0, 1], in: [1, 0], out: [-1, 0],
};

/** Lay one ground out: breadth-first from its oldest room, each way claiming the nearest free cell. */
function layout(rooms: RoomDef[], inZone: (id: Id) => boolean): Map<Id, [number, number]> {
  const pos = new Map<Id, [number, number]>();
  const taken = new Set<string>();
  const sorted = [...rooms].sort((a, b) => a.id.localeCompare(b.id));
  const claim = (id: Id, x: number, y: number): void => { pos.set(id, [x, y]); taken.add(`${x},${y}`); };
  let offset = 0;
  for (const root of sorted) {
    if (pos.has(root.id)) continue;
    claim(root.id, offset, 0);
    const queue: RoomDef[] = [root];
    while (queue.length) {
      const r = queue.shift() as RoomDef;
      const [x, y] = pos.get(r.id) as [number, number];
      for (const d of DIRS) {
        const ex = exitOf(r, d);
        const to = ex ? world.rooms.get(ex.to) : undefined;
        if (!to || pos.has(to.id) || !inZone(to.id)) continue;
        const [dx, dy] = VEC[d];
        let placed = false;
        for (let k = 1; k <= 6 && !placed; k++) {
          const nx = x + dx * k, ny = y + dy * k;
          if (!taken.has(`${nx},${ny}`)) { claim(to.id, nx, ny); placed = true; }
        }
        if (!placed) {
          // The straight line is full: take the nearest free cell in a widening square.
          outer: for (let ring = 1; ring <= 8; ring++) {
            for (let ox = -ring; ox <= ring; ox++) for (let oy = -ring; oy <= ring; oy++) {
              if (Math.max(Math.abs(ox), Math.abs(oy)) !== ring) continue;
              const nx = x + dx + ox, ny = y + dy + oy;
              if (!taken.has(`${nx},${ny}`)) { claim(to.id, nx, ny); placed = true; break outer; }
            }
          }
        }
        if (placed) queue.push(to);
      }
    }
    // A second, unconnected knot of rooms on the same ground starts well to the east.
    offset = Math.max(...[...pos.values()].map(([x]) => x)) + 3;
  }
  return pos;
}

/** Group every room into its ground and lay each ground out. Runs once, after the world loads. */
function build(): void {
  built = true;
  zoneByRoom.clear();
  // Interiors join into components: a two-storey house is one ground.
  const compOf = new Map<Id, Id>(); // room -> component root (oldest room id in it)
  const roomList = [...world.rooms.values()].sort((a, b) => a.id.localeCompare(b.id));
  // Adjacency both ways, so a one-way stair does not split a building in two.
  const adj = new Map<Id, Set<Id>>();
  const link = (a: Id, b: Id): void => {
    (adj.get(a) ?? adj.set(a, new Set()).get(a) as Set<Id>).add(b);
    (adj.get(b) ?? adj.set(b, new Set()).get(b) as Set<Id>).add(a);
  };
  for (const r of roomList) for (const d of DIRS) {
    const ex = exitOf(r, d);
    if (ex && world.rooms.has(ex.to)) link(r.id, ex.to);
  }
  for (const r of roomList) {
    if (!indoors(r) || compOf.has(r.id)) continue;
    const queue = [r.id];
    compOf.set(r.id, r.id);
    while (queue.length) {
      const id = queue.shift() as Id;
      for (const n of adj.get(id) ?? []) {
        const nr = world.rooms.get(n);
        if (nr && indoors(nr) && !compOf.has(n)) { compOf.set(n, r.id); queue.push(n); }
      }
    }
  }
  // One zone per district (its open country) and one per interior component.
  const groups = new Map<string, RoomDef[]>();
  for (const r of roomList) {
    const key = indoors(r) ? `int:${compOf.get(r.id)}` : r.region;
    (groups.get(key) ?? groups.set(key, []).get(key) as RoomDef[]).push(r);
  }
  for (const [key, rooms] of groups) {
    const ids = new Set(rooms.map(r => r.id));
    const name = key.startsWith('int:')
      ? world.rooms.get(key.slice(4))?.title ?? 'Inside'
      : world.regions.get(key)?.name ?? key;
    const zone: Zone = { id: key, name, pos: layout(rooms, id => ids.has(id)) };
    for (const r of rooms) zoneByRoom.set(r.id, zone);
  }
}

export function zoneOf(roomId: Id): Zone | undefined {
  if (!built) build();
  return zoneByRoom.get(roomId);
}

/** For tests and reloads. */
export function rebuildCharts(): void {
  built = false;
}

export interface ChartData {
  zone: string;
  name: string;
  /** Boxes: grid x, grid y, room title, standing here, holds a door they have been through. */
  rooms: { x: number; y: number; title: string; here?: boolean; int?: boolean }[];
  /** Solid lines between walked rooms: [x1, y1, x2, y2]. */
  links: [number, number, number, number][];
  /** Dotted hints of ways not yet walked: [x, y, dx, dy]. */
  stubs: [number, number, number, number][];
}

/** The chart of the ground the player stands on: only what they have walked. */
export function chartFor(p: Player, room: RoomDef): ChartData | null {
  const zone = zoneOf(room.id);
  if (!zone) return null;
  const seen = new Set<string>(p.data.seen ?? []);
  seen.add(room.id);
  const rooms: ChartData['rooms'] = [];
  const links: ChartData['links'] = [];
  const stubs: ChartData['stubs'] = [];
  const linked = new Set<string>();
  for (const [id, [x, y]] of zone.pos) {
    if (!seen.has(id)) continue;
    const r = world.rooms.get(id);
    if (!r) continue;
    let int = false;
    for (const d of DIRS) {
      const ex = exitOf(r, d);
      const to = ex ? world.rooms.get(ex.to) : undefined;
      if (!to) continue;
      const toZone = zoneOf(to.id);
      if (toZone?.id === zone.id) {
        if (seen.has(to.id)) {
          const key = [id, to.id].sort().join('|');
          if (!linked.has(key)) {
            linked.add(key);
            const [tx, ty] = zone.pos.get(to.id) as [number, number];
            links.push([x, y, tx, ty]);
          }
        } else {
          const [dx, dy] = VEC[d];
          stubs.push([x, y, dx, dy]);
        }
      } else if (seen.has(to.id)) {
        int = true; // a door they have been through: a shop, a cellar, the open air
      } else {
        const [dx, dy] = VEC[d];
        stubs.push([x, y, dx, dy]);
      }
    }
    rooms.push({ x, y, title: r.title, ...(id === room.id ? { here: true } : {}), ...(int ? { int: true } : {}) });
  }
  return { zone: zone.id, name: zone.name, rooms, links, stubs };
}
