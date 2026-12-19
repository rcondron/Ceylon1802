/**
 * Draws an 1802 surveyor's plan of every room: ink on parchment, in the idiom of the
 * hand-drawn plan of the Landing Wharf (client/public/plans/colombo_wharf.svg), which
 * this script leaves untouched. Each plan is composed from the room's own facts —
 * terrain, ways on, features, stations, water — with a little seeded hand-wobble so
 * no two sheets come out alike. Deterministic: run it twice, get the same files.
 *
 *   npm run plans
 */
process.env.DB_PATH = process.env.DB_PATH || ':memory:';
process.env.NODE_ENV = process.env.NODE_ENV || 'test';

import fs from 'node:fs';
import path from 'node:path';

const OUT = path.join(process.cwd(), 'client', 'public', 'plans');
const HAND_DRAWN = new Set(['colombo_wharf']);

// ─────────────────────────────── Small tools ───────────────────────────────

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r1 = (n: number): number => Math.round(n * 10) / 10;

/** "The Old Dutch Godowns" → "OLD DUTCH GODOWNS", trimmed to fit a pointer label. */
function shortName(title: string, max = 20): string {
  let t = title.replace(/^(the|a|an)\s+/i, '').toUpperCase();
  if (t.length > max) {
    const cut = t.slice(0, max + 1);
    t = (cut.includes(' ') ? cut.slice(0, cut.lastIndexOf(' ')) : cut.slice(0, max)).trim();
    t = t.replace(/[ ,;:·]+$/, '').replace(/\s+(THE|OF|A|AN|AT|ON|AND|IN)$/, '') + '…';
  }
  return t;
}

// ─────────────────────────────── The sheet ───────────────────────────────

const INK = '#4a3826', RULE = '#5a4729', WAY = '#7a5c2e', RED = '#a83a22';
const SAND = '#b09a66', WATER = '#dfe3cd', WATERLINE = '#7e8a74', PAPER = '#f2e5c2', GROUND = '#eedfba';
const SERIF = 'Georgia, serif';

const DEFS = `  <defs>
    <pattern id="stone" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="8" height="8" fill="#e6d4ac"/>
      <line x1="0" y1="0" x2="0" y2="8" stroke="#8a744e" stroke-width="1"/>
    </pattern>
    <pattern id="roof" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
      <rect width="7" height="7" fill="#eedfba"/>
      <line x1="0" y1="0" x2="0" y2="7" stroke="#a08354" stroke-width="0.8"/>
    </pattern>
    <pattern id="grass" width="12" height="9" patternUnits="userSpaceOnUse">
      <rect width="12" height="9" fill="#ecdfb6"/>
      <path d="M2 7 l2 -3 l2 3 M8 5 l1.6 -2.6 l1.6 2.6" fill="none" stroke="#9a8a58" stroke-width="0.7"/>
    </pattern>
    <pattern id="furrow" width="14" height="10" patternUnits="userSpaceOnUse">
      <rect width="14" height="10" fill="#ecdfb6"/>
      <line x1="0" y1="5" x2="14" y2="5" stroke="#b19c62" stroke-width="1"/>
    </pattern>
  </defs>`;

interface Pt { x: number; y: number }
const CENTER: Pt = { x: 230, y: 208 };

/** Where each way's dashed pointer runs to, and where its label sits. */
const WAYS: Record<string, { to: Pt; label: Pt; anchor?: string; head: string }> = {
  north: { to: { x: 230, y: 92 }, label: { x: 230, y: 84 }, anchor: 'middle', head: 'l-4 9 h8 z' },
  south: { to: { x: 230, y: 326 }, label: { x: 230, y: 340 }, anchor: 'middle', head: 'l-4 -9 h8 z' },
  east: { to: { x: 356, y: 208 }, label: { x: 440, y: 228 }, anchor: 'end', head: 'l-9 -4 v8 z' },
  west: { to: { x: 104, y: 208 }, label: { x: 20, y: 228 }, anchor: 'start', head: 'l9 -4 v8 z' },
  northeast: { to: { x: 348, y: 108 }, label: { x: 352, y: 100 }, anchor: 'end', head: 'l-9 1 l5 7 z' },
  northwest: { to: { x: 112, y: 108 }, label: { x: 108, y: 100 }, anchor: 'start', head: 'l9 1 l-5 7 z' },
  southeast: { to: { x: 348, y: 308 }, label: { x: 352, y: 322 }, anchor: 'end', head: 'l-9 -1 l5 -7 z' },
  southwest: { to: { x: 112, y: 308 }, label: { x: 108, y: 322 }, anchor: 'start', head: 'l9 -1 l-5 -7 z' },
};
const SIDE_OF: Record<string, 'n' | 's' | 'e' | 'w'> = {
  north: 'n', south: 's', east: 'e', west: 'w',
  northeast: 'n', northwest: 'n', southeast: 's', southwest: 's',
};
const LETTER: Record<string, string> = {
  north: 'N', south: 'S', east: 'E', west: 'W', northeast: 'NE', northwest: 'NW',
  southeast: 'SE', southwest: 'SW', up: 'UP', down: 'DOWN', in: 'IN', out: 'OUT',
};

function text(x: number, y: number, s: string, opts: { size?: number; italic?: boolean; fill?: string; anchor?: string; ls?: number } = {}): string {
  const { size = 9, italic = false, fill = INK, anchor, ls } = opts;
  return `<text x="${r1(x)}" y="${r1(y)}" font-family="${SERIF}" font-size="${size}"${italic ? ' font-style="italic"' : ''}${anchor ? ` text-anchor="${anchor}"` : ''}${ls ? ` letter-spacing="${ls}"` : ''} fill="${fill}">${esc(s)}</text>`;
}

// ─────────────────────────────── Glyphs ───────────────────────────────

function palm(x: number, y: number, s = 1): string {
  return `<g stroke="${INK}" fill="none" stroke-width="${r1(1.1 * s)}" transform="translate(${r1(x)},${r1(y)}) scale(${s})">
    <path d="M0 0 q2 -8 1 -14"/>
    <path d="M1 -14 q-7 -4 -13 -1 M1 -14 q7 -4 13 -1 M1 -14 q-4 -6 -10 -7 M1 -14 q4 -6 10 -7 M1 -14 q0 -6 -2 -9"/>
  </g>`;
}
function tree(x: number, y: number, s = 1): string {
  return `<g stroke="${INK}" fill="none" stroke-width="${r1(1.1 * s)}" transform="translate(${r1(x)},${r1(y)}) scale(${s})">
    <path d="M0 0 v-7"/>
    <path d="M0 -7 q-9 1 -8 -6 q1 -6 8 -5 q2 -6 8 -3 q6 2 2 8 q4 6 -10 6" fill="#e9dcb2"/>
  </g>`;
}
function reeds(x: number, y: number): string {
  return `<path d="M${r1(x)} ${r1(y)} l1.5 -8 M${r1(x + 4)} ${r1(y)} l0 -9 M${r1(x + 8)} ${r1(y)} l-1.5 -7" stroke="${INK}" stroke-width="0.9" fill="none"/>`;
}
function hut(x: number, y: number, w: number, h: number): string {
  return `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="url(#roof)" stroke="${INK}" stroke-width="1.6"/>`;
}
function ripples(x: number, y: number, n: number): string {
  let d = `M${r1(x)} ${r1(y)}`;
  for (let i = 0; i < n; i++) d += ' q10 -3 20 0 t20 0'.slice(i ? 8 : 0);
  return `<path d="M${r1(x)} ${r1(y)} q10 -3 20 0${' t20 0'.repeat(Math.max(0, n - 1))}" stroke="${WATERLINE}" stroke-width="0.8" fill="none" opacity="0.8"/>`;
}
function peak(x: number, y: number, s = 1): string {
  return `<g stroke="${INK}" fill="none" stroke-width="1.1" transform="translate(${r1(x)},${r1(y)}) scale(${s})">
    <path d="M-16 8 L0 -12 L16 8" />
    <path d="M-5 -5 l5 5 l4 -5" stroke-width="0.9"/>
  </g>`;
}
function hachure(x: number, y: number, w: number, rot: number): string {
  const ticks: string[] = [];
  for (let i = 0; i <= w; i += 5) ticks.push(`M${i} 0 l0 ${6 - 2.5 * Math.sin((i / w) * Math.PI)}`);
  return `<g transform="translate(${r1(x)},${r1(y)}) rotate(${rot})"><path d="${ticks.join(' ')}" stroke="#8a744e" stroke-width="0.8" fill="none"/></g>`;
}
function ruinWall(x: number, y: number, w: number, h: number): string {
  return `<g stroke="${INK}" stroke-width="1.6" fill="none">
    <path d="M${r1(x)} ${r1(y)} h${r1(w * 0.55)} M${r1(x + w * 0.7)} ${r1(y)} h${r1(w * 0.3)}"/>
    <path d="M${r1(x)} ${r1(y)} v${r1(h * 0.6)} M${r1(x + w)} ${r1(y)} v${r1(h * 0.35)}"/>
    <circle cx="${r1(x + w * 0.3)}" cy="${r1(y + h * 0.75)}" r="3" fill="#dccfa4"/>
    <circle cx="${r1(x + w * 0.62)}" cy="${r1(y + h * 0.6)}" r="2.3" fill="#dccfa4"/>
  </g>`;
}

/** A small drawn mark for a named thing in the room, by what its name suggests. */
function featureGlyph(x: number, y: number, name: string): string {
  const n = name.toLowerCase();
  if (/well|cistern/.test(n)) return `<g stroke="${INK}" fill="none"><circle cx="${x}" cy="${y}" r="6" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="2.6" stroke-width="1"/></g>`;
  if (/shrine|devale|dagoba|stupa|altar|temple|chapel|church|kovil/.test(n)) return `<g stroke="${INK}" fill="#eedfba" stroke-width="1.3"><path d="M${x - 7} ${y + 5} h14 v-7 l-7 -6 l-7 6 z"/><line x1="${x}" y1="${y - 8}" x2="${x}" y2="${y - 13}"/></g>`;
  if (/board|notice|sign/.test(n)) return `<g stroke="${INK}" stroke-width="1.2"><rect x="${x - 6}" y="${y - 8}" width="12" height="9" fill="#eedfba"/><line x1="${x}" y1="${y + 1}" x2="${x}" y2="${y + 7}"/></g>`;
  if (/banyan|bo[- ]tree|bo tree|tree|tamarind|mango/.test(n)) return tree(x, y + 6, 1.4);
  if (/palm|coco|areca/.test(n)) return palm(x, y + 6, 1.3);
  if (/rock|stone|boulder|crag/.test(n)) return `<path d="M${x - 8} ${y + 4} q-2 -8 6 -9 q8 -3 10 4 q2 6 -6 6 z" fill="#dccfa4" stroke="${INK}" stroke-width="1.2"/>`;
  if (/bell/.test(n)) return `<g stroke="${INK}" fill="#eedfba" stroke-width="1.2"><path d="M${x - 5} ${y + 3} q0 -9 5 -9 q5 0 5 9 z"/><circle cx="${x}" cy="${y + 5}" r="1.3" fill="${INK}"/></g>`;
  if (/cannon|gun|battery/.test(n)) return `<g stroke="${INK}" fill="#dccfa4" stroke-width="1.2"><rect x="${x - 9}" y="${y - 2}" width="16" height="4" rx="2"/><circle cx="${x + 3}" cy="${y + 5}" r="3" fill="none"/></g>`;
  if (/grave|tomb|cairn|memorial/.test(n)) return `<g stroke="${INK}" fill="#eedfba" stroke-width="1.2"><path d="M${x - 4} ${y + 5} v-8 a4 4 0 0 1 8 0 v8 z"/></g>`;
  if (/fire|hearth|kiln|oven|forge/.test(n)) return `<path d="M${x - 4} ${y + 4} q-2 -6 3 -9 q0 4 3 5 q2 -3 1 -6 q5 4 2 10 z" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
  if (/pool|spring|basin|font/.test(n)) return `<ellipse cx="${x}" cy="${y}" rx="8" ry="5" fill="${WATER}" stroke="${WATERLINE}" stroke-width="1"/>`;
  if (/statue|carving|image|figure|pillar|column/.test(n)) return `<g stroke="${INK}" fill="#eedfba" stroke-width="1.2"><rect x="${x - 4}" y="${y + 1}" width="8" height="4"/><line x1="${x}" y1="${y + 1}" x2="${x}" y2="${y - 9}" stroke-width="2"/></g>`;
  if (/gate|arch|door/.test(n)) return `<path d="M${x - 6} ${y + 5} v-7 a6 5 0 0 1 12 0 v7" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
  if (/bridge|ford/.test(n)) return `<path d="M${x - 9} ${y} q9 -7 18 0 M${x - 9} ${y + 3} q9 -7 18 0" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
  if (/boat|canoe|skiff|outrigger/.test(n)) return `<g stroke="${INK}" fill="#efe6c8" stroke-width="1.1"><path d="M${x - 9} ${y} q9 5 18 0 l-3 4 h-12 z"/></g>`;
  if (/counter|table|bench|desk|stall/.test(n)) return `<rect x="${x - 8}" y="${y - 3}" width="16" height="6" fill="#e6d4ac" stroke="${INK}" stroke-width="1.2"/>`;
  return `<rect x="${x - 3.5}" y="${y - 3.5}" width="7" height="7" fill="#e6d4ac" stroke="${INK}" stroke-width="1.2" transform="rotate(45 ${x} ${y})"/>`;
}

// ─────────────────────────────── The plan of one room ───────────────────────────────

// Loaded lazily after the world boots (types only here).
type RoomT = import('../server/engine/types').RoomDef;
type WorldT = typeof import('../server/engine/world').world;

function planOf(room: RoomT, world: WorldT): string {
  const rnd = mulberry(hash(room.id));
  const pick = <T>(arr: T[]): T => arr[Math.floor(rnd() * arr.length)];
  const between = (a: number, b: number): number => a + rnd() * (b - a);
  const parts: string[] = [];
  const terrain = room.terrain;
  const indoors = (room.flags ?? []).includes('indoors') || ['building', 'cave', 'mine'].includes(terrain);

  // The ways on, by direction.
  const ways: { dir: string; to: RoomT }[] = [];
  for (const [dir, e] of Object.entries(room.exits ?? {})) {
    const to = world.rooms.get(typeof e === 'string' ? e : (e as { to: string }).to);
    if (to) ways.push({ dir, to });
  }
  const planar = ways.filter(w => WAYS[w.dir]);
  const odd = ways.filter(w => !WAYS[w.dir]); // up, down, in, out
  const sidesUsed = new Set(planar.map(w => SIDE_OF[w.dir]));

  // ── Ground ──
  parts.push(`<rect width="460" height="420" fill="${PAPER}"/>`);

  const frame = `<rect x="6" y="6" width="448" height="408" fill="none" stroke="${RULE}" stroke-width="2.4"/>
  <rect x="11" y="11" width="438" height="398" fill="none" stroke="${RULE}" stroke-width="0.8"/>`;

  const freeSides = (['w', 'e', 's', 'n'] as const).filter(s => !sidesUsed.has(s));
  const waterSide = freeSides.length ? freeSides[Math.floor(rnd() * freeSides.length)] : 'w';

  const soundings = (x0: number, y0: number, x1: number, y1: number): string => {
    const out: string[] = [];
    for (let i = 0; i < 4; i++) {
      out.push(text(between(x0, x1), between(y0, y1), pick(['2 fm', '3 fm', '4', '4½', '5 fm', '6', '3½']), { size: 8, italic: true, fill: '#6c7a63' }));
    }
    return out.join('');
  };
  const waterBand = (side: 'n' | 's' | 'e' | 'w', depth: number): string => {
    const b: string[] = [];
    if (side === 'w' || side === 'e') {
      const x = side === 'w' ? 11 : 449 - depth;
      b.push(`<rect x="${x}" y="11" width="${depth}" height="398" fill="${WATER}"/>`);
      for (let y = 40; y < 390; y += between(38, 55)) b.push(ripples(x + 7, y, 3 + Math.floor(rnd() * 2)));
      b.push(soundings(x + 10, 40, x + depth - 20, 380));
      const shoreX = side === 'w' ? 11 + depth : 449 - depth;
      b.push(`<path d="M${shoreX} 11 l0 398" stroke="${INK}" stroke-width="2"/>`);
      for (let y = 30; y < 400; y += between(28, 44)) b.push(`<circle cx="${r1(shoreX + (side === 'w' ? between(3, 9) : -between(3, 9)))}" cy="${r1(y)}" r="0.9" fill="${SAND}"/>`);
    } else {
      const y = side === 'n' ? 11 : 409 - depth;
      b.push(`<rect x="11" y="${y}" width="438" height="${depth}" fill="${WATER}"/>`);
      for (let yy = y + 18; yy < y + depth - 8; yy += between(24, 34)) b.push(ripples(30, yy, 5));
      b.push(soundings(30, y + 14, 380, y + depth - 10));
      const shoreY = side === 'n' ? 11 + depth : 409 - depth;
      b.push(`<path d="M11 ${shoreY} l438 0" stroke="${INK}" stroke-width="2"/>`);
      for (let x = 30; x < 440; x += between(28, 44)) b.push(`<circle cx="${r1(x)}" cy="${r1(shoreY + (side === 'n' ? between(3, 9) : -between(3, 9)))}" r="0.9" fill="${SAND}"/>`);
    }
    return b.join('\n  ');
  };
  const scatter = (glyph: (x: number, y: number, s: number) => string, n: number, scaleLo = 0.8, scaleHi = 1.3): string => {
    const out: string[] = [];
    for (let i = 0; i < n; i++) {
      const x = between(40, 420), y = between(44, 360);
      if (Math.abs(x - CENTER.x) < 52 && Math.abs(y - CENTER.y) < 44) continue; // keep the standing ground clear
      out.push(glyph(x, y, between(scaleLo, scaleHi)));
    }
    return out.join('\n  ');
  };

  if (terrain === 'sea' || terrain === 'underwater') {
    parts.push(`<rect x="11" y="11" width="438" height="398" fill="${WATER}"/>`);
    for (let y = 40; y < 400; y += 34) parts.push(ripples(between(16, 40), y, 5 + Math.floor(rnd() * 2)));
    parts.push(soundings(40, 40, 400, 380));
    parts.push(`<g stroke="${INK}" fill="none" stroke-width="1.2">
      <path d="M${r1(CENTER.x - 60)} 96 h26 l-5 7 h-17 z" fill="#efe6c8"/>
      <line x1="${r1(CENTER.x - 47)}" y1="96" x2="${r1(CENTER.x - 47)}" y2="76"/><path d="M${r1(CENTER.x - 47)} 78 l10 6 l-10 4 z" fill="#efe6c8"/>
    </g>`);
  } else if (terrain === 'building' || terrain === 'cave' || terrain === 'mine' || indoors) {
    // A measured interior: thick walls, door gaps where the ways lead.
    const W = { x: 86, y: 72, w: 288, h: 252 };
    if (terrain === 'cave' || terrain === 'mine') {
      const pts: string[] = [];
      const n = 14;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const rx = 142 + between(-18, 10), ry = 102 + between(-14, 8);
        pts.push(`${r1(CENTER.x + Math.cos(a) * rx)} ${r1(CENTER.y - 6 + Math.sin(a) * ry)}`);
      }
      parts.push(`<path d="M${pts.join(' L')} Z" fill="${GROUND}" stroke="${INK}" stroke-width="3"/>`);
      parts.push(`<path d="M${pts.join(' L')} Z" fill="none" stroke="#8a744e" stroke-width="7" opacity="0.35"/>`);
      if (terrain === 'mine') {
        for (let i = 0; i < 3; i++) {
          const x = between(150, 300), y = between(120, 280);
          parts.push(`<g stroke="${INK}" stroke-width="1.6"><line x1="${r1(x)}" y1="${r1(y)}" x2="${r1(x)}" y2="${r1(y - 16)}"/><line x1="${r1(x + 10)}" y1="${r1(y)}" x2="${r1(x + 10)}" y2="${r1(y - 16)}"/><line x1="${r1(x - 2)}" y1="${r1(y - 16)}" x2="${r1(x + 12)}" y2="${r1(y - 16)}"/></g>`);
        }
        parts.push(text(CENTER.x, 330, 'timbered workings', { size: 8.5, italic: true, anchor: 'middle' }));
      }
      if ((room.flags ?? []).includes('dark')) parts.push(text(CENTER.x, 104, 'no light but what is carried', { size: 8, italic: true, anchor: 'middle', fill: '#6b5736' }));
    } else {
      parts.push(`<rect x="${W.x - 8}" y="${W.y - 8}" width="${W.w + 16}" height="${W.h + 16}" fill="url(#stone)" stroke="${INK}" stroke-width="1.6"/>`);
      parts.push(`<rect x="${W.x}" y="${W.y}" width="${W.w}" height="${W.h}" fill="${GROUND}" stroke="${INK}" stroke-width="1.8"/>`);
      // Door gaps where the ways on lead.
      const gaps: Record<'n' | 's' | 'e' | 'w', string> = {
        n: `<rect x="${CENTER.x - 12}" y="${W.y - 9}" width="24" height="10" fill="${GROUND}"/>`,
        s: `<rect x="${CENTER.x - 12}" y="${W.y + W.h - 1}" width="24" height="10" fill="${GROUND}"/>`,
        e: `<rect x="${W.x + W.w - 1}" y="${CENTER.y - 12}" width="10" height="24" fill="${GROUND}"/>`,
        w: `<rect x="${W.x - 9}" y="${CENTER.y - 12}" width="10" height="24" fill="${GROUND}"/>`,
      };
      const doorSides = new Set<string>(planar.map(w => SIDE_OF[w.dir]));
      for (const o of odd) if (o.dir === 'out' || o.dir === 'in') doorSides.add('s');
      for (const sgap of doorSides) parts.push(gaps[sgap as 'n']);
      // Floor boards or tiles.
      for (let y = W.y + 24; y < W.y + W.h; y += 24) parts.push(`<line x1="${W.x + 4}" y1="${r1(y)}" x2="${W.x + W.w - 4}" y2="${r1(y)}" stroke="#d8c898" stroke-width="0.7"/>`);
    }
  } else {
    // Open country: a grass base, then what the ground calls for.
    parts.push(`<rect x="11" y="11" width="438" height="398" fill="url(#grass)" opacity="0.5"/>`);
    parts.push(`<rect x="139" y="130" width="200" height="160" fill="${GROUND}" opacity="0.8" rx="60"/>`);

    if (terrain === 'beach') {
      parts.push(waterBand(waterSide, 110));
      parts.push(scatter((x, y, s) => palm(x, y, s), 7));
      for (let i = 0; i < 26; i++) parts.push(`<circle cx="${r1(between(130, 440))}" cy="${r1(between(20, 400))}" r="0.8" fill="${SAND}"/>`);
    } else if (terrain === 'river') {
      const vert = rnd() < 0.5;
      if (vert) {
        const x = between(180, 250);
        parts.push(`<path d="M${r1(x)} 11 q${r1(between(-30, 30))} 100 0 199 q${r1(between(-30, 30))} 100 0 199" fill="none" stroke="${WATER}" stroke-width="56"/>`);
        parts.push(`<path d="M${r1(x)} 11 q${r1(between(-30, 30))} 100 0 199 q${r1(between(-30, 30))} 100 0 199" fill="none" stroke="${WATERLINE}" stroke-width="1" opacity="0.7"/>`);
      } else {
        const y = between(150, 260);
        parts.push(`<path d="M11 ${r1(y)} q100 ${r1(between(-30, 30))} 219 0 q100 ${r1(between(-30, 30))} 219 0" fill="none" stroke="${WATER}" stroke-width="56"/>`);
        parts.push(`<path d="M11 ${r1(y)} q100 ${r1(between(-30, 30))} 219 0 q100 ${r1(between(-30, 30))} 219 0" fill="none" stroke="${WATERLINE}" stroke-width="1" opacity="0.7"/>`);
      }
      parts.push(scatter((x, y, s) => (rnd() < 0.5 ? reeds(x, y) : tree(x, y, s)), 6));
      parts.push(text(vert ? CENTER.x + 50 : 60, vert ? 60 : between(150, 260) - 36, 'the river', { size: 9, italic: true, fill: '#6c7a63' }));
    } else if (terrain === 'lake') {
      const lcy = between(104, 122);
      parts.push(`<ellipse cx="${r1(between(200, 260))}" cy="${r1(lcy)}" rx="138" ry="68" fill="${WATER}" stroke="${WATERLINE}" stroke-width="1.2"/>`);
      for (let i = 0; i < 4; i++) parts.push(ripples(between(140, 240), lcy + between(-34, 34), 3));
      for (let i = 0; i < 5; i++) parts.push(reeds(between(100, 360), lcy + between(78, 92)));
      parts.push(text(230, lcy, 'the water', { size: 9, italic: true, fill: '#6c7a63', anchor: 'middle' }));
    } else if (terrain === 'swamp') {
      for (let i = 0; i < 6; i++) {
        parts.push(`<ellipse cx="${r1(between(60, 400))}" cy="${r1(between(60, 360))}" rx="${r1(between(18, 40))}" ry="${r1(between(9, 16))}" fill="${WATER}" stroke="${WATERLINE}" stroke-width="0.8" opacity="0.9"/>`);
      }
      parts.push(scatter((x, y) => reeds(x, y), 10));
      parts.push(scatter((x, y, s) => tree(x, y, s), 3));
    } else if (terrain === 'jungle' || terrain === 'forest') {
      parts.push(scatter((x, y, s) => (terrain === 'jungle' && rnd() < 0.45 ? palm(x, y, s) : tree(x, y, s)), terrain === 'jungle' ? 15 : 11));
    } else if (terrain === 'field') {
      parts.push(`<rect x="40" y="56" width="170" height="110" fill="url(#furrow)" stroke="${INK}" stroke-width="1.2" transform="rotate(${r1(between(-4, 4))} 125 111)"/>`);
      parts.push(`<rect x="250" y="250" width="160" height="100" fill="url(#furrow)" stroke="${INK}" stroke-width="1.2" transform="rotate(${r1(between(-4, 4))} 330 300)"/>`);
      parts.push(text(50, 50, 'cultivated grounds', { size: 8.5, italic: true }));
      parts.push(scatter((x, y, s) => palm(x, y, s), 3));
    } else if (terrain === 'plain') {
      parts.push(scatter((x, y, s) => (rnd() < 0.3 ? tree(x, y, s) : `<path d="M${r1(x)} ${r1(y)} l2 -3 l2 3" stroke="#9a8a58" stroke-width="0.8" fill="none"/>`), 14));
    } else if (terrain === 'mountain') {
      for (let i = 0; i < 5; i++) parts.push(hachure(between(30, 330), between(40, 370), between(60, 120), between(-30, 30)));
      parts.push(peak(between(90, 150), between(80, 130), between(0.9, 1.3)));
      parts.push(peak(between(300, 380), between(90, 160), between(0.7, 1.1)));
      parts.push(scatter((x, y, s) => tree(x, y, s * 0.8), 3));
    } else if (terrain === 'ruin') {
      parts.push(ruinWall(between(60, 120), between(70, 120), between(70, 110), between(40, 70)));
      parts.push(ruinWall(between(280, 330), between(240, 290), between(60, 100), between(40, 60)));
      parts.push(scatter((x, y, s) => (rnd() < 0.5 ? tree(x, y, s) : `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(2 + rnd() * 2)}" fill="#dccfa4" stroke="${INK}" stroke-width="0.9"/>`), 6));
      parts.push(text(CENTER.x, 120, 'old works, much decayed', { size: 8.5, italic: true, anchor: 'middle', fill: '#6b5736' }));
    } else if (terrain === 'road') {
      // The road joins the two most opposite of the ways on.
      let best: [Pt, Pt] = [{ x: 230, y: 30 }, { x: 230, y: 390 }];
      let bestDist = -1;
      for (let i = 0; i < planar.length; i++) for (let j = i + 1; j < planar.length; j++) {
        const pA = WAYS[planar[i].dir].to, pB = WAYS[planar[j].dir].to;
        const dist = Math.hypot(pA.x - pB.x, pA.y - pB.y);
        if (dist > bestDist) { bestDist = dist; best = [pA, pB]; }
      }
      if (planar.length === 1) best = [WAYS[planar[0].dir].to, { x: 460 - WAYS[planar[0].dir].to.x, y: 418 - WAYS[planar[0].dir].to.y }];
      const [a, b] = best;
      const mid = { x: (a.x + b.x) / 2 + between(-24, 24), y: (a.y + b.y) / 2 + between(-18, 18) };
      for (const off of [-9, 9]) {
        parts.push(`<path d="M${r1(a.x + off)} ${r1(a.y)} Q${r1(mid.x + off)} ${r1(mid.y)} ${r1(b.x + off)} ${r1(b.y)}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="${off < 0 ? '' : ''}"/>`);
      }
      parts.push(`<path d="M${r1(a.x)} ${r1(a.y)} Q${r1(mid.x)} ${r1(mid.y)} ${r1(b.x)} ${r1(b.y)}" fill="none" stroke="#e0d2a6" stroke-width="16"/>`);
      parts.push(`<path d="M${r1(a.x - 9)} ${r1(a.y)} Q${r1(mid.x - 9)} ${r1(mid.y)} ${r1(b.x - 9)} ${r1(b.y)} M${r1(a.x + 9)} ${r1(a.y)} Q${r1(mid.x + 9)} ${r1(mid.y)} ${r1(b.x + 9)} ${r1(b.y)}" fill="none" stroke="${INK}" stroke-width="1.3"/>`);
      parts.push(scatter((x, y, s) => (rnd() < 0.4 ? palm(x, y, s) : tree(x, y, s)), 6));
      parts.push(`<g stroke="${INK}" stroke-width="1.2"><rect x="${r1(CENTER.x + 40)}" y="${r1(CENTER.y + 30)}" width="5" height="12" fill="#e6d4ac"/></g>`);
      parts.push(text(CENTER.x + 50, CENTER.y + 40, 'milestone', { size: 8, italic: true }));
    } else if (terrain === 'town' || terrain === 'village') {
      const nB = terrain === 'town' ? 4 + Math.floor(rnd() * 2) : 2 + Math.floor(rnd() * 2);
      const spots: Pt[] = [
        { x: between(40, 120), y: between(40, 90) }, { x: between(260, 360), y: between(34, 80) },
        { x: between(36, 90), y: between(250, 320) }, { x: between(330, 390), y: between(250, 310) },
        { x: between(150, 230), y: between(34, 70) }, { x: between(330, 390), y: between(140, 190) },
      ];
      for (let i = 0; i < nB; i++) {
        const sp = spots[i];
        parts.push(hut(sp.x, sp.y, between(36, 62), between(26, 40)));
      }
      if (terrain === 'village') {
        parts.push(scatter((x, y, s) => palm(x, y, s), 5));
        // A fence line of dots.
        for (let x = 60; x < 400; x += 12) parts.push(`<circle cx="${r1(x + between(-2, 2))}" cy="${r1(352 + between(-2, 2))}" r="1" fill="${SAND}"/>`);
      } else {
        for (let i = 0; i < 2; i++) parts.push(palm(between(120, 360), between(260, 330), between(0.9, 1.2)));
      }
      if ((room.flags ?? []).includes('market')) {
        for (let i = 0; i < 3; i++) parts.push(`<rect x="${r1(CENTER.x - 70 + i * 34)}" y="${r1(CENTER.y + 56)}" width="22" height="10" fill="#e6d4ac" stroke="${INK}" stroke-width="1.1"/>`);
        parts.push(text(CENTER.x - 70, CENTER.y + 80, 'market stalls', { size: 8.5, italic: true }));
      }
    }
    if (room.fish && !['river', 'lake', 'beach', 'sea'].includes(terrain)) parts.push(waterBand(waterSide, 86));
  }

  // ── Named things in the room ──
  const feats = (room.features ?? []).filter(f => !f.hidden).slice(0, 4);
  const ANGLES = [220, 320, 40, 140]; // down-left, down-right, up-right, up-left of the standing point
  feats.forEach((f, i) => {
    const a = ((ANGLES[i] + between(-16, 16)) * Math.PI) / 180;
    const d = between(74, 108);
    const x = CENTER.x + Math.cos(a) * d, y = CENTER.y - Math.sin(a) * d * 0.72;
    parts.push(featureGlyph(r1(x), r1(y), `${f.name} ${(f.keywords ?? []).join(' ')}`));
    parts.push(text(x + 11, y + 11, f.name.length > 24 ? `${f.name.slice(0, 23)}…` : f.name, { size: 8.5, italic: true }));
  });
  // Crafting stations are part of the furniture.
  (room.stations ?? []).slice(0, 2).forEach((st, i) => {
    const x = CENTER.x - 118 + i * 236, y = CENTER.y + 92;
    parts.push(featureGlyph(r1(x), r1(y), st));
    parts.push(text(x + 10, y + 12, `the ${st}`, { size: 8.5, italic: true }));
  });

  // ── Where the traveller stands ──
  parts.push(`<g>
    <circle cx="${CENTER.x}" cy="${CENTER.y}" r="5" fill="none" stroke="${RED}" stroke-width="2"/>
    <circle cx="${CENTER.x}" cy="${CENTER.y}" r="1.8" fill="${RED}"/>
    ${text(CENTER.x + 10, CENTER.y - 14, 'you stand here', { size: 9, italic: true, fill: RED })}
  </g>`);

  // ── The ways on: dashed pointers ──
  const wayLines: string[] = [];
  const wayLabels: string[] = [];
  for (const w of planar) {
    const g = WAYS[w.dir];
    const dx = g.to.x - CENTER.x, dy = g.to.y - CENTER.y;
    const len = Math.hypot(dx, dy);
    const sx = CENTER.x + (dx / len) * 22, sy = CENTER.y + (dy / len) * 22;
    wayLines.push(`<path d="M${r1(sx)} ${r1(sy)} L ${g.to.x} ${g.to.y}"/>`);
    wayLabels.push(`<path d="M${g.to.x} ${g.to.y} ${g.head}" stroke="none"/>`);
    wayLabels.push(text(g.label.x, g.label.y, `${LETTER[w.dir]} · ${shortName(w.to.title)}`, { size: 9, fill: WAY, anchor: g.anchor, ls: 0.8 }));
  }
  odd.forEach((w, i) => {
    const y = 300 - i * 16;
    wayLabels.push(text(32, y, `${LETTER[w.dir]} · ${shortName(w.to.title)}`, { size: 9, fill: WAY, ls: 0.8 }));
    if (w.dir === 'up' || w.dir === 'down') wayLabels.push(`<path d="M22 ${y - 8} h4 v3 h4 v3 h-4 v-3 h-4 z" fill="${WAY}" stroke="none" opacity="0.9"/>`);
  });
  for (const g of room.gates ?? []) {
    const to = world.rooms.get(g.to);
    if (!to) continue;
    const y = 300 - odd.length * 16 - (room.gates ?? []).indexOf(g) * 16;
    wayLabels.push(text(32, y, `BY ${(g.label ?? 'THE GATE').toUpperCase()} · ${shortName(to.title, 14)}`, { size: 8.5, fill: WAY, ls: 0.6 }));
  }
  parts.push(`<g stroke="${WAY}" stroke-width="1.4" fill="none" stroke-dasharray="5 4">\n    ${wayLines.join('\n    ')}\n  </g>`);
  parts.push(`<g fill="${WAY}">\n    ${wayLabels.join('\n    ')}\n  </g>`);

  // ── Cartouche, compass, scale ──
  const region = world.regions.get(room.region);
  const regionShort = (region?.name ?? room.region).split(',')[0].replace(/^the\s+/i, '');
  const byline = indoors
    ? pick([`measured within · 1802`, `taken by lamplight · 1802`, `from the Surveyor-General's books · 1802`])
    : pick([`surveyed for the Collector of ${regionShort} · 1802`, `taken by chain and compass · 1802`, `sketched for the Survey of Ceylon · 1802`, `from the Surveyor-General's books · 1802`]);
  const title = room.title.toUpperCase();
  const tSize = title.length > 30 ? 8 : title.length > 24 ? 9 : 10.5;
  parts.push(`<g>
    <rect x="150" y="376" width="200" height="26" fill="${PAPER}" stroke="${RULE}" stroke-width="1.2"/>
    ${text(160, 388, title, { size: tSize, ls: title.length > 24 ? 0.5 : 1.4, fill: '#3f311c' })}
    ${text(160, 398, byline, { size: 8, italic: true, fill: '#6b5736' })}
  </g>`);
  parts.push(`<g transform="translate(422,52)">
    <circle r="16" fill="none" stroke="${INK}" stroke-width="1"/>
    <path d="M0 -15 L4 0 L0 15 L-4 0 Z" fill="${INK}"/>
    <path d="M-15 0 L0 4 L15 0 L0 -4 Z" fill="${SAND}"/>
    <text y="-20" text-anchor="middle" font-family="${SERIF}" font-size="10" fill="${INK}">N</text>
  </g>`);
  const scaleText = indoors ? '0 — 20 — 40 feet' : '0 — 25 — 50 yards';
  parts.push(`<g transform="translate(366,392)">
    <line x1="0" y1="0" x2="72" y2="0" stroke="${INK}" stroke-width="1.4"/>
    <line x1="0" y1="-3" x2="0" y2="3" stroke="${INK}" stroke-width="1.4"/>
    <line x1="36" y1="-3" x2="36" y2="3" stroke="${INK}" stroke-width="1"/>
    <line x1="72" y1="-3" x2="72" y2="3" stroke="${INK}" stroke-width="1.4"/>
    <text x="36" y="-6" text-anchor="middle" font-family="${SERIF}" font-size="7.5" fill="${INK}">${scaleText}</text>
  </g>`);
  parts.push(frame);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 420" role="img" aria-label="A surveyor's plan of ${esc(room.title)}">
${DEFS}
  ${parts.join('\n  ')}
</svg>
`;
}

// ─────────────────────────────── Run ───────────────────────────────

async function main(): Promise<void> {
  const { initDatabase } = await import('../server/db');
  initDatabase();
  const { loadWorld, world } = await import('../server/engine/world');
  const report = loadWorld();
  if (report.errors.length) { console.error(report.errors.join('\n')); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  let n = 0;
  for (const room of world.rooms.values()) {
    if (HAND_DRAWN.has(room.id)) continue;
    fs.writeFileSync(path.join(OUT, `${room.id}.svg`), planOf(room, world));
    n++;
  }
  console.log(`[plans] ${n} plans drawn (and ${HAND_DRAWN.size} hand-drawn kept) in client/public/plans/`);
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
