import { ATTRS, DIRS, type PackKind } from './types';

/**
 * Structural checks for definitions that did not come through the TypeScript compiler:
 * edits made on the admin page and anything written by the AI director. The engine trusts
 * the shape of every definition it loads, so a malformed one is refused here instead.
 * (Whether the ids it refers to exist is checked afterwards by validateWorld.)
 */

type Check = (v: unknown) => boolean;

const str: Check = v => typeof v === 'string' && v.length > 0;
const num: Check = v => typeof v === 'number' && Number.isFinite(v);
const bool: Check = v => typeof v === 'boolean';
const obj: Check = v => typeof v === 'object' && v !== null && !Array.isArray(v);
const range: Check = v => Array.isArray(v) && v.length === 2 && num(v[0]) && num(v[1]) && (v[0] as number) <= (v[1] as number);
const oneOf = (list: readonly string[]): Check => v => typeof v === 'string' && list.includes(v);
const listOf = (c: Check): Check => v => Array.isArray(v) && v.every(c);
const text: Check = v => str(v) || (Array.isArray(v) && v.length > 0 && v.every(x => obj(x) && str((x as { text?: unknown }).text)));
const numOrRange: Check = v => num(v) || range(v);
const pair = (a: Check, b: Check): Check => v => Array.isArray(v) && v.length >= 2 && a(v[0]) && b(v[1]);

const TERRAINS = ['town', 'building', 'road', 'village', 'field', 'plain', 'jungle', 'forest', 'swamp', 'beach', 'sea', 'river',
  'lake', 'mountain', 'cave', 'mine', 'ruin', 'underwater'];
const ROOM_FLAGS = ['safe', 'indoors', 'dark', 'sacred', 'pvp', 'bank', 'inn', 'market', 'farmland', 'campable', 'nocamp', 'water',
  'deep', 'arena', 'underwater'];
const ITEM_TYPES = ['weapon', 'armor', 'clothing', 'container', 'tool', 'food', 'drink', 'medicine', 'material', 'gem', 'jewelry',
  'ammo', 'key', 'light', 'book', 'treasure', 'seed', 'bait', 'trophy', 'structure', 'fixture', 'misc'];
const DAMAGE = ['slash', 'pierce', 'crush', 'bite', 'claw', 'shot', 'fire', 'venom'];
const BEHAVIORS = ['passive', 'skittish', 'territorial', 'aggressive', 'pack', 'boss'];
const OBJECTIVES = ['kill', 'have', 'deliver', 'talk', 'visit', 'craft', 'catch', 'gather', 'flag', 'use', 'discover', 'win', 'sell', 'skill'];
const NODE_VERBS = ['mine', 'chop', 'harvest', 'pick', 'peel', 'dig', 'tap', 'gather', 'cut', 'dive', 'pan', 'climb'];

interface Spec { req?: Record<string, Check>; opt?: Record<string, Check> }

const loot: Check = v => obj(v) && str((v as { item?: unknown }).item)
  && ((v as { qty?: unknown }).qty === undefined || numOrRange((v as { qty?: unknown }).qty));

const effects: Check = listOf(obj);

const exitValue: Check = v => str(v) || (obj(v) && str((v as { to?: unknown }).to));

const SPECS: Record<PackKind, Spec> = {
  regions: {
    req: { name: str, desc: str, level: range, climate: oneOf(['wet', 'dry', 'hill', 'coast']) },
    opt: { ambient: listOf(str), faction: str, infirmary: str },
  },
  rooms: {
    req: { region: str, title: str, desc: str, terrain: oneOf(TERRAINS) },
    opt: {
      descNight: text, flags: listOf(oneOf(ROOM_FLAGS)), ambient: listOf(str), stations: listOf(str), fish: str, forage: str, plots: num,
      exits: v => obj(v) && Object.entries(v as object).every(([d, e]) => (DIRS as readonly string[]).includes(d) && exitValue(e)),
      gates: listOf(v => obj(v) && str((v as { key?: unknown }).key) && str((v as { to?: unknown }).to)),
      details: v => obj(v) && Object.values(v as object).every(str),
      features: listOf(v => {
        if (!obj(v)) return false;
        const f = v as { id?: unknown; name?: unknown; desc?: unknown; actions?: unknown; keywords?: unknown };
        return str(f.id) && str(f.name) && text(f.desc) && (f.keywords === undefined || listOf(str)(f.keywords))
          && (f.actions === undefined || listOf(a => obj(a) && listOf(str)((a as { verbs?: unknown }).verbs) && effects((a as { do?: unknown }).do))(f.actions));
      }),
      fixtures: listOf(v => obj(v) && str((v as { id?: unknown }).id) && str((v as { item?: unknown }).item)
        && ((v as { contents?: unknown }).contents === undefined || listOf(loot)((v as { contents?: unknown }).contents))),
      spawns: listOf(v => obj(v) && str((v as { creature?: unknown }).creature) && num((v as { max?: unknown }).max) && num((v as { respawn?: unknown }).respawn)),
      nodes: listOf(v => str(v) || (obj(v) && str((v as { node?: unknown }).node))),
      items: listOf(v => obj(v) && str((v as { item?: unknown }).item)),
      onEnter: listOf(v => obj(v) && effects((v as { do?: unknown }).do)),
      discover: pair(str, num),
    },
  },
  items: {
    req: { name: str, desc: str, type: oneOf(ITEM_TYPES), weight: num, value: num },
    opt: {
      keywords: listOf(str), tags: listOf(str), tool: listOf(str), stations: listOf(str), stack: num, lot: num, bulk: num, tier: num, level: num,
      slot: str, plural: str, read: str, seed: str, fill: str, fixed: bool, bound: bool, unique: bool, quality: bool, nosell: bool, decay: num,
      hands: v => v === 1 || v === 2,
      weapon: v => {
        if (!obj(v)) return false;
        const w = v as { skill?: unknown; dmg?: unknown; type?: unknown; speed?: unknown; ranged?: unknown };
        return str(w.skill) && range(w.dmg) && oneOf(DAMAGE)(w.type) && num(w.speed) && (w.speed as number) > 0
          && (w.ranged === undefined || (obj(w.ranged) && str((w.ranged as { ammo?: unknown }).ammo)));
      },
      armor: v => obj(v) && num((v as { defense?: unknown }).defense),
      container: v => obj(v) && num((v as { capacity?: unknown }).capacity),
      light: v => obj(v) && num((v as { minutes?: unknown }).minutes),
      consume: obj, bonus: obj, skillBonus: obj, req: obj,
      use: v => obj(v) && effects((v as { do?: unknown }).do),
      ammo: v => obj(v) && str((v as { type?: unknown }).type),
      bait: v => obj(v) && num((v as { power?: unknown }).power),
      gem: v => obj(v) && str((v as { family?: unknown }).family) && num((v as { hardness?: unknown }).hardness),
      shelter: v => obj(v) && ['capacity', 'storage', 'hours', 'rest'].every(k => num((v as Record<string, unknown>)[k])),
    },
  },
  npcs: {
    req: {
      name: str, desc: str, room: str, greeting: text,
      topics: listOf(v => obj(v) && listOf(str)((v as { keys?: unknown }).keys) && ((v as { keys: unknown[] }).keys.length > 0) && text((v as { text?: unknown }).text)
        && ((v as { do?: unknown }).do === undefined || effects((v as { do?: unknown }).do))),
    },
    opt: {
      short: str, doing: text, faction: str, persona: str, pronoun: oneOf(['he', 'she', 'they']), keywords: listOf(str), fallback: listOf(str), knowledge: listOf(str), secrets: listOf(str),
      barks: listOf(v => str(v) || (obj(v) && str((v as { text?: unknown }).text))),
      schedule: listOf(v => obj(v) && num((v as { from?: unknown }).from) && num((v as { to?: unknown }).to) && typeof (v as { room?: unknown }).room === 'string'),
      gifts: v => obj(v) && Object.values(v as object).every(g => obj(g) && str((g as { text?: unknown }).text) && num((g as { affinity?: unknown }).affinity)),
      react: obj,
      serve: v => obj(v) && obj((v as { if?: unknown }).if) && str((v as { else?: unknown }).else),
      shop: v => {
        const entries = listOf(s => str(s) || (obj(s) && str((s as { item?: unknown }).item)));
        if (!obj(v) || !entries((v as { sells?: unknown }).sells)) return false;
        const back = (v as { backroom?: unknown }).backroom;
        return back === undefined || (obj(back) && entries((back as { sells?: unknown }).sells));
      },
      services: v => {
        if (!obj(v)) return false;
        const s = v as { train?: unknown; transport?: unknown; recipes?: unknown; heal?: unknown; inn?: unknown; stake?: unknown; pawn?: unknown };
        if (s.pawn !== undefined && !obj(s.pawn)) return false;
        return (s.train === undefined || (obj(s.train) && listOf(str)((s.train as { skills?: unknown }).skills) && num((s.train as { max?: unknown }).max) && num((s.train as { cost?: unknown }).cost)))
          && (s.transport === undefined || listOf(t => obj(t) && str((t as { to?: unknown }).to) && str((t as { label?: unknown }).label) && num((t as { cost?: unknown }).cost))(s.transport))
          && (s.recipes === undefined || listOf(r => obj(r) && str((r as { recipe?: unknown }).recipe) && num((r as { cost?: unknown }).cost))(s.recipes))
          && (s.heal === undefined || (obj(s.heal) && num((s.heal as { cost?: unknown }).cost)))
          && (s.inn === undefined || (obj(s.inn) && num((s.inn as { cost?: unknown }).cost)))
          && (s.stake === undefined || range(s.stake));
      },
    },
  },
  creatures: {
    req: { name: str, desc: str, level: num, hp: num, attack: range, behavior: oneOf(BEHAVIORS), xp: num },
    opt: {
      keywords: listOf(str), tags: listOf(str), loot: listOf(loot), skin: listOf(loot), coins: range, protected: str,
      attacks: listOf(v => obj(v) && str((v as { name?: unknown }).name) && range((v as { dmg?: unknown }).dmg)),
      rep: listOf(pair(str, num)), resist: obj, speed: num, flee: num, defense: num, accuracy: num, armor: num,
    },
  },
  quests: {
    req: {
      name: str, level: num, desc: str, offer: str, complete: text,
      category: oneOf(['main', 'side', 'vocation', 'daily', 'tribe', 'event', 'bounty']),
      objectives: v => Array.isArray(v) && v.length > 0 && v.every(o => obj(o) && str((o as { id?: unknown }).id)
        && oneOf(OBJECTIVES)((o as { type?: unknown }).type) && str((o as { target?: unknown }).target) && str((o as { text?: unknown }).text)
        && ((o as { qty?: unknown }).qty === undefined || num((o as { qty?: unknown }).qty))),
      rewards: v => {
        if (!obj(v)) return false;
        const r = v as { items?: unknown; rep?: unknown; skillXp?: unknown; recipes?: unknown; choice?: unknown; xp?: unknown; coins?: unknown };
        return (r.items === undefined || listOf(pair(str, num))(r.items)) && (r.rep === undefined || listOf(pair(str, num))(r.rep))
          && (r.skillXp === undefined || listOf(pair(str, num))(r.skillXp)) && (r.recipes === undefined || listOf(str)(r.recipes))
          && (r.choice === undefined || listOf(str)(r.choice)) && (r.xp === undefined || num(r.xp)) && (r.coins === undefined || num(r.coins));
      },
    },
    opt: { giver: str, turnIn: str, next: str, progress: str, repeat: num, if: obj, grant: listOf(pair(str, num)) },
  },
  recipes: {
    req: { name: str, skill: str, rank: num, category: str, inputs: listOf(pair(str, num)), output: str, xp: num },
    opt: { station: str, tools: listOf(str), qty: num, time: num, difficulty: num, learned: bool, desc: str },
  },
  nodes: {
    req: { name: str, desc: str, verb: oneOf(NODE_VERBS), skill: str, yields: listOf(loot), stamina: num, charges: range, respawn: num, xp: num, difficulty: num },
    opt: { keywords: listOf(str), tool: str, rank: num, time: num, begin: str, success: str, fail: str, blocked: str, hazard: v => obj(v) && num((v as { chance?: unknown }).chance) && effects((v as { do?: unknown }).do) },
  },
  lootTables: { req: { entries: listOf(loot) }, opt: { pick: numOrRange, coins: range } },
  fishTables: {
    req: {
      name: str,
      entries: listOf(v => obj(v) && str((v as { item?: unknown }).item) && num((v as { weight?: unknown }).weight)
        && range((v as { lb?: unknown }).lb) && num((v as { difficulty?: unknown }).difficulty)),
    },
    opt: { junk: listOf(loot) },
  },
  skills: { req: { name: str, desc: str, category: oneOf(['combat', 'survival', 'craft', 'social']), attr: oneOf(ATTRS) } },
  factions: { req: { name: str, desc: str }, opt: { rivals: listOf(pair(str, num)) } },
  crops: {
    req: { name: str, seed: str, produce: str, yield: range, minutes: num, xp: num, stages: v => Array.isArray(v) && v.length === 4 && v.every(str) },
    opt: { rank: num, seasons: listOf(oneOf(['yala', 'maha', 'inter1', 'inter2'])) },
  },
  projects: {
    req: {
      name: str, room: str, desc: str, labor: num, flag: str, complete: str, site: str, done: str,
      needs: listOf(v => obj(v) && str((v as { item?: unknown }).item) && num((v as { qty?: unknown }).qty)),
      rewards: v => obj(v) && num((v as { xp?: unknown }).xp) && ((v as { rep?: unknown }).rep === undefined || listOf(pair(str, num))((v as { rep?: unknown }).rep)),
    },
  },
  riddles: { req: { text: str, answers: v => Array.isArray(v) && v.length > 0 && v.every(str) }, opt: { hint: str } },
  events: {
    req: { name: str, desc: str, start: str, end: str, kind: oneOf(['competition', 'festival', 'world', 'hunt', 'market']) },
    opt: {
      director: bool, region: str, gossip: listOf(str), mods: obj,
      schedule: v => obj(v) && num((v as { hour?: unknown }).hour) && num((v as { hours?: unknown }).hours),
      score: v => obj(v) && oneOf(['catch', 'kill', 'gather', 'craft', 'win', 'points', 'sell'])((v as { type?: unknown }).type)
        && oneOf(['sum', 'max'])((v as { mode?: unknown }).mode) && str((v as { label?: unknown }).label)
        && ((v as { min?: unknown }).min === undefined || num((v as { min?: unknown }).min)),
      prizes: listOf(v => obj(v) && num((v as { rank?: unknown }).rank)
        && ((v as { items?: unknown }).items === undefined || listOf(pair(str, num))((v as { items?: unknown }).items))),
      participation: obj,
      spawns: listOf(v => obj(v) && str((v as { room?: unknown }).room) && str((v as { creature?: unknown }).creature) && num((v as { max?: unknown }).max)),
    },
  },
  help: { req: { title: str, text: str }, opt: { keywords: listOf(str) } },
};

/** Problems with the shape of one definition (empty when it is well formed). */
export function shapeProblems(kind: PackKind, def: unknown): string[] {
  if (!obj(def)) return ['is not an object'];
  const d = def as Record<string, unknown>;
  const spec = SPECS[kind];
  const out: string[] = [];
  for (const [key, ok] of Object.entries(spec.req ?? {})) {
    if (d[key] === undefined || d[key] === null) out.push(`"${key}" is required`);
    else if (!ok(d[key])) out.push(`"${key}" has the wrong form`);
  }
  for (const [key, ok] of Object.entries(spec.opt ?? {})) {
    if (d[key] !== undefined && !ok(d[key])) out.push(`"${key}" has the wrong form`);
  }
  return out;
}
