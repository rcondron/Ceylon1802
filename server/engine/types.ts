/**
 * Content and runtime type definitions.
 *
 * Everything in the game world (rooms, items, NPCs, creatures, quests, recipes…)
 * is described by the plain-data "Def" interfaces in this file. Content packs in
 * `server/content` export objects of these shapes; the engine never hard-codes
 * world content. Every def has a stable, human-readable `id` (snake_case) that
 * is used for all cross references and for player save data.
 */

export type Id = string;

export const DIRS = [
  'north', 'south', 'east', 'west',
  'northeast', 'northwest', 'southeast', 'southwest',
  'up', 'down', 'in', 'out',
] as const;
export type Dir = (typeof DIRS)[number];

export const ATTRS = ['strength', 'agility', 'endurance', 'intellect', 'perception', 'presence', 'willpower'] as const;
export type AttrKey = (typeof ATTRS)[number];

export type DamageType = 'slash' | 'pierce' | 'crush' | 'bite' | 'claw' | 'shot' | 'fire' | 'venom';

/** Places on the body where things can be worn. Some slots hold more than one item (see SLOT_CAPACITY). */
export const WEAR_SLOTS = [
  'head', 'neck', 'torso', 'outer', 'back', 'shoulder', 'waist', 'belt',
  'hands', 'wrist', 'finger', 'ears', 'legs', 'feet', 'ankle',
] as const;
export type WearSlot = (typeof WEAR_SLOTS)[number];
export const SLOT_CAPACITY: Record<WearSlot, number> = {
  head: 1, neck: 2, torso: 1, outer: 1, back: 1, shoulder: 2, waist: 1, belt: 3,
  hands: 1, wrist: 2, finger: 2, ears: 1, legs: 1, feet: 1, ankle: 2,
};
export const SLOT_LABEL: Record<WearSlot, string> = {
  head: 'on your head', neck: 'around your neck', torso: 'on your body', outer: 'over your clothes',
  back: 'on your back', shoulder: 'slung from your shoulder', waist: 'around your waist', belt: 'hung from your belt',
  hands: 'on your hands', wrist: 'on your wrist', finger: 'on your finger', ears: 'in your ears',
  legs: 'on your legs', feet: 'on your feet', ankle: 'around your ankle',
};

export type HandSlot = 'right_hand' | 'left_hand';

export type Terrain =
  | 'town' | 'building' | 'road' | 'village' | 'field' | 'plain' | 'jungle' | 'forest' | 'swamp'
  | 'beach' | 'sea' | 'river' | 'lake' | 'mountain' | 'cave' | 'mine' | 'ruin' | 'underwater';

/**
 * Room flags:
 *  safe      – no combat of any kind            indoors  – roofed: no weather
 *  dark      – needs a light source             sacred   – temple precinct: no combat, sheathe weapons
 *  pvp       – open player-vs-player zone       bank     – vault and account access
 *  inn       – beds can be rented here          market   – busy trading place
 *  farmland  – crops may be planted             campable – tents may be pitched (default for wild terrain)
 *  nocamp    – tents forbidden                  water    – wadeable water (fishing possible)
 *  deep      – deep water (boat/diving rooms)   arena    – duelling ground
 *  underwater– breath is consumed here
 */
export type RoomFlag =
  | 'safe' | 'indoors' | 'dark' | 'sacred' | 'pvp' | 'bank' | 'inn' | 'market'
  | 'farmland' | 'campable' | 'nocamp' | 'water' | 'deep' | 'arena' | 'underwater';

export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';
export type Weather = 'clear' | 'cloudy' | 'rain' | 'storm' | 'mist' | 'heat';
export type Season = 'yala' | 'maha' | 'inter1' | 'inter2';
/** Climate zone of a region: drives weather. */
export type Climate = 'wet' | 'dry' | 'hill' | 'coast';

// ─────────────────────────────── Conditions & effects ───────────────────────────────

/**
 * A condition. Every key present must hold (logical AND). Use `any` for OR and `not` to negate.
 * Item references accept `"item_id"` or `"tag:some_tag"`.
 */
export interface Cond {
  all?: Cond[];
  any?: Cond[];
  not?: Cond;
  /** Character flag is set (non-zero / non-empty). */
  flag?: string;
  notFlag?: string;
  /** Character flag numeric value >= n. */
  flagGte?: [string, number];
  flagLt?: [string, number];
  /** World-wide flag is set (community projects, events, shared puzzles). */
  worldFlag?: string;
  notWorldFlag?: string;
  minLevel?: number;
  maxLevel?: number;
  /** Skill rank >= n. */
  skill?: [Id, number];
  attr?: [AttrKey, number];
  questActive?: Id;
  questDone?: Id;
  questNotDone?: Id;
  /** Quest has never been accepted. */
  questNone?: Id;
  /** Quest is active and all objectives are complete. */
  questReady?: Id;
  /** The quest is in hand and this objective is the open one: unlocked and not yet complete. [quest, objective] */
  objectiveOpen?: [Id, string];
  /** The quest is in hand (or finished) and this objective of it is complete. [quest, objective] */
  objectiveDone?: [Id, string];
  /** Has at least qty (default 1) of the item anywhere on their person. */
  hasItem?: string | [string, number];
  lacksItem?: string;
  /** Item (id or tag:) is held in a hand. */
  holding?: string;
  /** Item (id or tag:) is worn. */
  wearing?: string;
  /** Carries a tool with this capability ("knife", "rope", "crowbar"…). */
  tool?: string;
  /** Faction reputation >= n. */
  rep?: [Id, number];
  repBelow?: [Id, number];
  /** Affinity with the NPC being spoken to >= n. */
  affinity?: number;
  time?: TimeOfDay | TimeOfDay[];
  weather?: Weather | Weather[];
  season?: Season | Season[];
  moon?: 'full' | 'new';
  tide?: 'low' | 'high';
  /** Carries at least this many duits. */
  coins?: number;
  /** Named world event is currently running. */
  event?: Id;
  /** A living creature of this kind (id, or tag:) is in the room with the character. */
  mobHere?: string;
  background?: string;
  /** Random chance 0..1. */
  chance?: number;
  /** Player is in a party of at least this many members present in the room. */
  partySize?: number;
}

/** An effect. Several keys may be combined; they are applied in a fixed, sensible order. */
export interface Effect {
  /** Only apply this effect if the condition holds. */
  if?: Cond;
  /** Text shown to the player. Supports {name}. */
  msg?: string;
  /** Text shown to everyone else in the room. Supports {name}. */
  roomMsg?: string;
  setFlag?: string | [string, number | string];
  clearFlag?: string;
  incFlag?: string | [string, number];
  /** [flag] or [flag, value] or [flag, value, ttlSeconds]. */
  setWorldFlag?: string | [string, number | string] | [string, number | string, number];
  clearWorldFlag?: string;
  giveItem?: string | [string, number];
  takeItem?: string | [string, number];
  /** Adds (or removes, if negative) challis. */
  coins?: number;
  xp?: number;
  skillXp?: [Id, number];
  rep?: [Id, number];
  /** Affinity change with the NPC being spoken to. */
  affinity?: number;
  startQuest?: Id;
  /** Mark a quest objective (of type "flag"/custom) as progressed: [questId, objectiveId, amount?]. */
  questProgress?: [Id, string] | [Id, string, number];
  teleport?: Id;
  heal?: number;
  damage?: number;
  stamina?: number;
  focus?: number;
  /** Apply a status effect: [statusId, seconds] or [statusId, seconds, potency]. */
  status?: [string, number] | [string, number, number];
  cure?: string | string[];
  /** Spawn a creature in the room: id or [id, count]. */
  spawn?: Id | [Id, number];
  /** Record a journal discovery (awards XP the first time): [key, title, xp]. */
  discover?: [string, string, number];
  /** Grant a title. */
  title?: string;
  /** Teach a recipe. */
  recipe?: Id;
  /** Add to the score of a running event: [eventId, points]. */
  score?: [Id, number];
  /** Publish a rumor to the world. Supports {name}. */
  rumor?: string;
  /** Bind the player's return point to the current room. */
  bind?: boolean;
}

/** Text with optional conditions; the first matching variant is used. */
export interface Variant { if?: Cond; text: string }
export type Text = string | Variant[];

// ─────────────────────────────── Regions & rooms ───────────────────────────────

export interface RegionDef {
  id: Id;
  name: string;
  desc: string;
  /** Suggested level band [min, max]. */
  level: [number, number];
  climate: Climate;
  /** Faction that holds sway here (affects guards, prices, greetings). */
  faction?: Id;
  /** Room where the unconscious are carried to recover, if the player has no nearer bind point. */
  infirmary?: Id;
  /** Random ambient lines used in outdoor rooms of the region. */
  ambient?: string[];
}

export interface ExitDef {
  to: Id;
  if?: Cond;
  /** Message when the condition fails; variants let different obstacles speak for themselves. */
  blocked?: Text;
  /** Not listed while the condition fails. */
  hidden?: boolean;
  /** Message shown to the traveller as they pass. */
  msg?: string;
  /** Skill check needed to pass (climbing a cliff, swimming a channel). */
  check?: { skill: Id; difficulty: number; fail: string; damage?: number };
  /** Too low to walk through: only someone kneeling can crawl it. */
  crawl?: boolean;
  /** Extra stamina cost. */
  stamina?: number;
}

export interface GateDef extends ExitDef {
  /** Keyword the player types after "go"/"enter": e.g. "forge", "blue door". */
  key: string;
  aliases?: string[];
  /** How it is listed: "the forge door". Defaults to the key. */
  label?: string;
}

export interface SpawnDef {
  creature: Id;
  /** Maximum alive at once in this room. */
  max: number;
  /** Seconds between respawn attempts. */
  respawn: number;
  /** Chance per attempt (default 1). */
  chance?: number;
  if?: Cond;
}

export interface NodeRef {
  node: Id;
  /** Override respawn seconds. */
  respawn?: number;
  if?: Cond;
  /** How this node looks in this particular room, where the node's own general wording would not fit the place. */
  desc?: string;
}

/** A fixed object in a room: chest, crate, table, workbench… created from an item def with `fixed: true`. */
export interface FixtureDef {
  /** Unique within the room. */
  id: string;
  item: Id;
  /** Overrides the item name: "an iron-bound sea chest". */
  name?: string;
  desc?: string;
  open?: boolean;
  locked?: boolean;
  /** Item id of the key that opens it. */
  key?: Id;
  /** Lockpicking difficulty (0–100). Omit for unpickable. */
  pick?: number;
  /** Things inside at (re)stock time. */
  contents?: LootEntry[];
  /** Seconds between restocks of an emptied container. Omit for one-time contents. */
  restock?: number;
  /** Hidden until found with SEARCH (perception difficulty). */
  hidden?: number;
  if?: Cond;
}

/** One thing a player can do to a feature. */
export interface ActionDef {
  /** Verbs that trigger it: ["pull", "push"]. */
  verbs: string[];
  /** Optional extra word(s) the command must contain, e.g. "left" for "turn dial left". */
  arg?: string;
  /** Item (id or tag:) that must be held to do it (e.g. "use key on door"). */
  item?: string;
  /** Consume the held item on success. */
  consume?: boolean;
  if?: Cond;
  /** Message when the condition fails; variants let different obstacles speak for themselves. */
  else?: Text;
  do: Effect[];
  /** Only the first time per player (flag name auto-derived). */
  once?: boolean;
  /** Message when already done (for once actions). */
  done?: string;
  /** Seconds before the same player may repeat it. */
  cooldown?: number;
  /** Skill check: on failure `fail` is shown and effects are skipped. */
  check?: { skill: Id; difficulty: number; fail: string; damage?: number };
}

/** A scenery object or puzzle element players can examine and act on. */
export interface FeatureDef {
  id: string;
  name: string;
  keywords?: string[];
  desc: Text;
  /** Not mentioned in the room until found with SEARCH (perception difficulty). */
  hidden?: number;
  if?: Cond;
  actions?: ActionDef[];
  /** Sequence puzzle: perform `verb` on the listed arguments in order. */
  /** An ordered puzzle. `decoys` are further things that can be worked the same way and are always wrong. */
  sequence?: { verb: string; steps: string[]; decoys?: string[]; progress?: string; fail: string; solved: Effect[]; flag: string };
  /** Riddle/answer puzzle: ANSWER <text>. */
  answer?: { accept: string[]; wrong: string; solved: Effect[]; flag: string };
  /** Text readable with READ. */
  read?: Text;
}

export interface RoomDef {
  id: Id;
  region: Id;
  title: string;
  desc: string;
  /** Replaces desc at night (outdoor rooms). Variants let a festival night look different. */
  descNight?: Text;
  terrain: Terrain;
  flags?: RoomFlag[];
  exits?: Partial<Record<Dir, Id | ExitDef>>;
  gates?: GateDef[];
  /** Scenery: keyword → description for LOOK AT. */
  details?: Record<string, string>;
  features?: FeatureDef[];
  fixtures?: FixtureDef[];
  /** Crafting stations available here: "forge", "anvil", "fire", "loom", "workbench"… */
  stations?: string[];
  spawns?: SpawnDef[];
  nodes?: (Id | NodeRef)[];
  /** Loose items lying here at start / after respawn. */
  items?: { item: Id; qty?: number; respawn?: number }[];
  /** Fishing table for this water. */
  fish?: Id;
  /** Forage loot table. */
  forage?: Id;
  /** Number of farm plots (farmland rooms). */
  plots?: number;
  ambient?: string[];
  onEnter?: { if?: Cond; do: Effect[]; once?: boolean }[];
  /** Journal discovery for first visit: [title, xp]. */
  discover?: [string, number];
  /** Map hint: grid position relative to region origin (optional). */
  xy?: [number, number];
}

// ─────────────────────────────── Items ───────────────────────────────

export type ItemType =
  | 'weapon' | 'armor' | 'clothing' | 'container' | 'tool' | 'food' | 'drink' | 'medicine'
  | 'material' | 'gem' | 'jewelry' | 'ammo' | 'key' | 'light' | 'book' | 'treasure'
  | 'seed' | 'bait' | 'trophy' | 'structure' | 'fixture' | 'misc';

export interface WeaponSpec {
  skill: Id;
  dmg: [number, number];
  type: DamageType;
  /** Seconds between attacks. */
  speed: number;
  twoHanded?: boolean;
  accuracy?: number;
  /** Bonus to defense while wielded (parrying weapons, staves). */
  parry?: number;
  /** Can be thrown with THROW. */
  thrown?: boolean;
  /** Ranged weapon: fires ammo with the given ammo tag. */
  ranged?: { ammo: string; firearm?: boolean; loadTime?: number; misfire?: number };
}

export interface ContainerSpec {
  /** Total bulk it can hold. */
  capacity: number;
  /** Largest single item bulk that fits (default: capacity). */
  maxBulk?: number;
  /** Can be opened and closed (default true). False = always open (basket, quiver, table). */
  closable?: boolean;
  lockable?: boolean;
  /** Only items with one of these tags fit (quiver: ["arrow"]). */
  only?: string[];
  /** Items are placed "on" rather than "in" (tables, altars, racks). */
  surface?: boolean;
  /** Preferred automatically by STOW for items with these tags (sheath: ["blade"]). */
  prefers?: string[];
}

export interface ItemDef {
  id: Id;
  name: string;
  /** Irregular plural; default adds -s/-es. */
  plural?: string;
  /** Article override: "a", "an", "some", "the", or "" for proper names. */
  article?: string;
  desc: string;
  keywords?: string[];
  type: ItemType;
  /** Pounds. */
  weight: number;
  /** Space taken in containers (default: weight, minimum 0.1). */
  bulk?: number;
  /** Base value in challis. */
  value: number;
  /** Maximum stack size (stackable when > 1). */
  stack?: number;
  /** Too cheap to trade singly: traders buy it only in tied bundles of exactly this many (10, 20 or 30). */
  lot?: number;
  /** Hands needed to carry (2 = bulky load such as a log or a crate). */
  hands?: 1 | 2;
  slot?: WearSlot;
  weapon?: WeaponSpec;
  /** Protection when worn (or held, for shields). */
  armor?: { defense: number; resist?: Partial<Record<DamageType, number>>; shield?: boolean };
  container?: ContainerSpec;
  /** Tool capabilities, e.g. ["pickaxe"], ["hammer"], ["knife","skinning_knife"]. */
  tool?: string[];
  /** Tool/weapon quality tier 1–5 (bonus to related checks). */
  tier?: number;
  /** Light source. `minutes` of burn per fuel load (real minutes). `fuel` = item id that refills it. */
  light?: { minutes: number; fuel?: Id; needsFire?: boolean };
  /** Eating / drinking / applying. */
  consume?: {
    verb?: 'eat' | 'drink' | 'apply' | 'smoke' | 'chew';
    heal?: number; stamina?: number; focus?: number;
    status?: [string, number] | [string, number, number];
    cures?: string[];
    msg?: string;
    /** Item left behind (empty bottle). */
    leaves?: Id;
  };
  /** Generic USE behaviour. */
  use?: { if?: Cond; else?: string; do: Effect[]; consume?: boolean };
  /** Text shown by READ. */
  read?: string;
  /** Bonuses while worn. */
  bonus?: Partial<Record<AttrKey | 'defense' | 'luck' | 'carry' | 'health' | 'stamina' | 'focus', number>>;
  /** Skill rank bonuses while worn or held. */
  skillBonus?: Record<Id, number>;
  tags?: string[];
  /** Instances roll and keep a quality score (0–100). */
  quality?: boolean;
  unique?: boolean;
  /** Cannot be dropped, given or sold. */
  bound?: boolean;
  nosell?: boolean;
  /** Requirements to wield/wear. */
  req?: { level?: number; skill?: [Id, number]; attr?: [AttrKey, number] };
  /** Fixed in place: cannot be picked up. */
  fixed?: boolean;
  /** Stations provided when present in a room as a fixture or structure. */
  stations?: string[];
  /** Seconds before it rots/disappears on the ground (default 30 min; 0 = never). */
  decay?: number;
  ammo?: { type: string; dmg?: number };
  /** Crop planted by this seed. */
  seed?: Id;
  /** Bait strength and the fish tags it attracts. */
  bait?: { power: number; attracts?: string[] };
  /** Gem data for lapidary work. */
  gem?: {
    family: string;
    hardness: number;
    /** Rough stones: the cut gem this becomes on the lapidary wheel. */
    cutInto?: Id;
    /** Stones that can be improved by heating (geuda): what they become. */
    heatInto?: Id;
    /** Cut stones: bonus granted when set in jewelry. */
    bonus?: Partial<Record<AttrKey | 'defense' | 'luck' | 'health' | 'stamina' | 'focus', number>>;
  };
  /** Tent / shelter data. */
  shelter?: { capacity: number; storage: number; hours: number; rest: number };
  /** An empty vessel: what it becomes when FILLed at fresh water or a well. */
  fill?: Id;
  /**
   * The item’s level: shown in shops and used for loot scaling. For a weapon, a shield or armour
   * it is also the level needed to use it, unless `req.level` is given.
   */
  level?: number;
}

export interface LootEntry {
  item: Id;
  qty?: number | [number, number];
  /** Independent chance 0..1 (default 1). */
  chance?: number;
  /** Relative weight when the table uses `pick`. */
  weight?: number;
  /** Minimum relevant skill rank to get this. */
  minRank?: number;
  if?: Cond;
}

export interface LootTableDef {
  id: Id;
  /** If set, choose this many weighted entries instead of rolling each independently. */
  pick?: number | [number, number];
  entries: LootEntry[];
  /** Coins dropped as well. */
  coins?: [number, number];
}

// ─────────────────────────────── NPCs ───────────────────────────────

export interface TopicDef {
  /** Words that trigger the topic. First key is the canonical one. */
  keys: string[];
  /** Menu label (defaults to the first key, capitalised). */
  label?: string;
  if?: Cond;
  text: Text;
  do?: Effect[];
  /** Not offered in the topic menu (must be discovered by asking). */
  hidden?: boolean;
  /** Suggested follow-up topic keys shown after the reply. */
  leads?: string[];
}

export interface ShopEntry {
  item: Id;
  /** Price override in challis. */
  price?: number;
  /** Limited stock (restocks over time). Omit for unlimited. */
  stock?: number;
  /** Seconds per unit restocked. */
  restock?: number;
  if?: Cond;
}

/**
 * What a trader keeps out of sight for customers who have earned it: the rare, the dear and the hard to find.
 * The room is shown to a character who has bought enough from this trader AND is liked well enough by them.
 */
export interface BackroomDef {
  sells: (Id | ShopEntry)[];
  /** Things the customer must have bought from this trader first (default 50). */
  bought?: number;
  /** How well the trader must have come to like them (default 20). */
  affinity?: number;
  /** What the trader says the first time, showing them through. */
  intro?: string;
}

export interface ShopDef {
  sells: (Id | ShopEntry)[];
  /** A back room, in some shops only. */
  backroom?: BackroomDef;
  /** Item types or tags the shop buys, or "all". */
  buys?: string[];
  /** Fraction of base value paid to the player (default 0.4). */
  buyRate?: number;
  /** Multiplier on base value when selling to the player (default 1). */
  sellRate?: number;
  /** Game hours the shop trades [open, close] (default always when NPC present). */
  hours?: [number, number];
  /** Extra paid for items with these tags (specialist buyer): tag → multiplier. */
  wants?: Record<string, number>;
}

export interface TransportDef {
  to: Id;
  /** Shown as "to <label>". */
  label: string;
  cost: number;
  if?: Cond;
  /** Spoken by the carrier when `if` fails, so it is written as speech: a gesture goes in brackets. Variants let them give the true reason (no ship yet, or not yet fit to go). */
  blocked?: Text;
  /** Travel narration. */
  msg?: string;
  /** Cannot sail in storms. */
  sea?: boolean;
}

export interface NpcServices {
  /** Skills taught, the highest rank this teacher can bring a student to, and cost per rank in challis. */
  train?: { skills: Id[]; max: number; cost: number };
  heal?: { cost: number };
  inn?: { cost: number };
  bank?: boolean;
  /**
   * A pawnbroker: lends `rate` of a thing's worth (default 0.3) against the thing itself, which is held for
   * `days` game days (default 7) and redeemed for the loan plus `interest` (default 0.25). Unredeemed pledges are sold.
   */
  pawn?: { rate?: number; days?: number; interest?: number };
  appraise?: boolean;
  transport?: TransportDef[];
  /** Traditional game played here: "pancha", "olinda", "riddles". */
  game?: 'pancha' | 'olinda' | 'riddles';
  /** Minimum and maximum stake in challis for games. */
  stake?: [number, number];
  /** Recipes this NPC will teach: [recipeId, cost, condition?]. */
  /** Crafts taught for a fee. `refuse` is what the craftsman says when `if` does not yet hold. */
  recipes?: { recipe: Id; cost: number; if?: Cond; refuse?: string }[];
}

export interface ScheduleEntry {
  /** Game hours 0–23 (from inclusive, to exclusive; may wrap past midnight). */
  from: number;
  to: number;
  /** Room id, or "" to be away/asleep (not present anywhere). */
  room: Id;
  /** Shown in the room listing: "is hammering at the anvil". May vary with the world or the onlooker. */
  doing?: Text;
  /**
   * `leave` is shown where the NPC was as they set off for this entry's room; `arrive` is shown in this
   * entry's room as they get there. For an absence (room ""), `arrive` is shown when they come back.
   */
  leave?: string;
  arrive?: string;
}

export interface NpcDef {
  id: Id;
  name: string;
  /** Short description before the player learns the name: "a wiry dock foreman". */
  short?: string;
  /** How the narration refers to them once named. Defaults to "they". */
  pronoun?: 'he' | 'she' | 'they';
  keywords?: string[];
  desc: string;
  /** Home room. */
  room: Id;
  /** What they are seen doing by default. May vary with the world or the onlooker. */
  doing?: Text;
  schedule?: ScheduleEntry[];
  faction?: Id;
  greeting: Text;
  topics: TopicDef[];
  /** Replies when nothing matches. */
  fallback?: string[];
  /** Ambient lines, said aloud now and then. */
  barks?: (string | Variant)[];
  /** Reactions to gifts: item id or tag: → reply and affinity change. */
  gifts?: Record<string, { text: string; affinity: number; do?: Effect[] }>;
  /** Reaction lines. */
  react?: { weapon?: string; night?: string; returning?: string; friend?: string; disliked?: string };
  /** Whom this NPC will trade with, teach, carry or otherwise serve; everyone else gets the `else` line. */
  serve?: { if: Cond; else: string };
  shop?: ShopDef;
  services?: NpcServices;
  /** Personality and voice, used for AI replies and as authoring notes. */
  persona?: string;
  /** Facts the character knows (AI context). */
  knowledge?: string[];
  /** Things the character must never reveal or do (AI guard-rails). */
  secrets?: string[];
}

// ─────────────────────────────── Creatures ───────────────────────────────

export type Behavior = 'passive' | 'skittish' | 'territorial' | 'aggressive' | 'pack' | 'boss';

export interface CreatureAttack {
  name: string;
  dmg: [number, number];
  type?: DamageType;
  /** Relative chance of being chosen (default 1). */
  weight?: number;
  /** [statusId, seconds, chance]. */
  status?: [string, number, number];
  /** Custom hit line: "{creature} sinks its fangs into {target}". The victim reads {target} as "you", and "{target}’s guard" or "the guard of {target}" as "your guard". */
  msg?: string;
}

export interface CreatureDef {
  id: Id;
  name: string;
  article?: string;
  keywords?: string[];
  desc: string;
  level: number;
  hp: number;
  attack: [number, number];
  damageType?: DamageType;
  /** Defaults derive from level. */
  defense?: number;
  accuracy?: number;
  armor?: number;
  /** Seconds between attacks (default 3). */
  speed?: number;
  behavior: Behavior;
  attacks?: CreatureAttack[];
  /** Share of each damage type shrugged off: 0.5 halves it, a negative number means it hurts more. */
  resist?: Partial<Record<DamageType, number>>;
  xp: number;
  loot?: LootEntry[];
  coins?: [number, number];
  /** Harvested from the carcass with SKIN (needs a skinning knife). */
  skin?: LootEntry[];
  /** Flees at this fraction of health. */
  flee?: number;
  tags?: string[];
  /** Only abroad at night / by day. */
  active?: 'night' | 'day';
  /** Protected animal: attacking it is refused. */
  protected?: string;
  /** Faction reputation change on kill: [faction, amount]. */
  rep?: [Id, number][];
  /** Custom lines. */
  arrive?: string;
  death?: string;
  /** Leaves no carcass. */
  nocorpse?: boolean;
}

// ─────────────────────────────── Quests ───────────────────────────────

export type ObjectiveType =
  | 'kill' | 'have' | 'deliver' | 'talk' | 'visit' | 'craft' | 'catch' | 'gather'
  | 'flag' | 'use' | 'discover' | 'win' | 'sell' | 'skill';

export interface ObjectiveDef {
  id: string;
  type: ObjectiveType;
  /**
   * kill: creature id or tag:   have/deliver/craft/catch/gather/sell: item id or tag:
   * talk: npc id (optionally with `topic`)   visit: room id   flag: custom (advanced by questProgress effect)
   * win: game or "duel"   skill: skill id (qty = rank)   discover: discovery key
   */
  target: string;
  qty?: number;
  /** For talk objectives: the topic key that must be discussed. */
  topic?: string;
  /** For deliver objectives: the NPC who receives the item. */
  to?: Id;
  /** Journal text: "Clear the rats from the godown". */
  text: string;
  /** Objective stays hidden until the listed objective is complete. */
  after?: string;
  /** `have` objectives: keep the items instead of handing them over at turn-in. */
  keep?: boolean;
  /** A line of narration shown at the moment the objective is completed (what the person said, what you found). */
  done?: string;
}

export interface QuestRewards {
  xp?: number;
  coins?: number;
  items?: [Id, number][];
  rep?: [Id, number][];
  skillXp?: [Id, number][];
  title?: string;
  flag?: string;
  recipes?: Id[];
  /** Player picks one with the turn-in. */
  choice?: Id[];
}

export interface QuestDef {
  id: Id;
  name: string;
  /** NPC who offers it. Omit for quests started by effects/items. */
  giver?: Id;
  /** NPC who accepts the turn-in (default: giver). */
  turnIn?: Id;
  level: number;
  category: 'main' | 'side' | 'vocation' | 'daily' | 'tribe' | 'event' | 'bounty';
  /** Journal summary. */
  desc: string;
  /** The giver's pitch. */
  offer: string;
  /** Reminder while in progress. */
  progress?: string;
  /** Spoken on completion. Variants let a quest with several endings be finished in the right voice. */
  complete: Text;
  if?: Cond;
  /** Things handed over the first time the quest is accepted: tools lent, a letter to carry. */
  grant?: [Id, number][];
  objectives: ObjectiveDef[];
  rewards: QuestRewards;
  /** Seconds before it can be taken again. */
  repeat?: number;
  /** Quest offered next by the same giver. */
  next?: Id;
}

// ─────────────────────────────── Skills, factions, recipes, gathering ───────────────────────────────

export interface SkillDef {
  id: Id;
  name: string;
  category: 'combat' | 'survival' | 'craft' | 'social';
  desc: string;
  /** Attribute that speeds learning and adds to checks. */
  attr: AttrKey;
}

export interface FactionDef {
  id: Id;
  name: string;
  desc: string;
  /** Factions whose regard moves opposite: [faction, ratio]. */
  rivals?: [Id, number][];
}

export interface RecipeDef {
  id: Id;
  name: string;
  skill: Id;
  /** Minimum rank to attempt. */
  rank: number;
  /** Shown grouped in RECIPES. */
  category: string;
  /** Crafting station required in the room. */
  station?: string;
  /** Tool tags that must be held (or, for a second tool, carried). */
  tools?: string[];
  /** Ingredients: [item id or tag:, qty]. */
  inputs: [string, number][];
  output: Id;
  qty?: number;
  /** Seconds of work (default 3). */
  time?: number;
  xp: number;
  /** Difficulty 0–100 for quality/failure rolls (default rank + 10). */
  difficulty?: number;
  /** Must be learned from a trainer, scroll or quest before use. */
  learned?: boolean;
  desc?: string;
}

export interface NodeDef {
  id: Id;
  name: string;
  keywords?: string[];
  desc: string;
  /** Verb used to work it. */
  verb: 'mine' | 'chop' | 'harvest' | 'pick' | 'peel' | 'dig' | 'tap' | 'gather' | 'cut' | 'dive' | 'pan' | 'climb';
  skill: Id;
  rank?: number;
  /** Tool tag that must be held. */
  tool?: string;
  yields: LootEntry[];
  /** Stamina per attempt. */
  stamina: number;
  /** Seconds per attempt (default 3). */
  time?: number;
  /** Uses before it is exhausted. */
  charges: [number, number];
  /** Seconds to regrow/refill. */
  respawn: number;
  xp: number;
  difficulty: number;
  if?: Cond;
  /** Message when condition fails. */
  blocked?: string;
  /** Said as the work begins, in place of the general line for the verb ("You stoop and gather what you can find."). */
  begin?: string;
  success?: string;
  fail?: string;
  /** Random mishap: chance and effects (snake in the undergrowth, rock fall). */
  hazard?: { chance: number; do: Effect[] };
}

export interface FishEntry {
  item: Id;
  /** Relative frequency. */
  weight: number;
  /** Weight range in pounds. */
  lb: [number, number];
  /** How hard it fights (0–100). */
  difficulty: number;
  minRank?: number;
  if?: Cond;
  /** Bait tags that make it more likely. */
  likes?: string[];
  /** Named, one-of-a-kind catch that goes on the records board. */
  legendary?: string;
}

export interface FishTableDef {
  id: Id;
  name: string;
  entries: FishEntry[];
  /** Non-fish hauled up now and then. */
  junk?: LootEntry[];
}

export interface CropDef {
  id: Id;
  name: string;
  seed: Id;
  produce: Id;
  yield: [number, number];
  /** Real minutes from planting to ripe. */
  minutes: number;
  rank?: number;
  xp: number;
  seasons?: Season[];
  /** Description at each of four stages: sprout, growing, flowering, ripe. */
  stages: [string, string, string, string];
}

export interface ProjectDef {
  id: Id;
  name: string;
  room: Id;
  desc: string;
  /** Materials needed: item id or tag: → quantity. */
  needs: { item: string; qty: number }[];
  /** Labor points needed (BUILD at the site). */
  labor: number;
  if?: Cond;
  /** World flag set when complete. */
  flag: string;
  /** Global announcement on completion. */
  complete: string;
  /** Line appended to the room description while under way / once done. */
  site: string;
  done: string;
  rewards: { xp: number; coins?: number; rep?: [Id, number][]; title?: string };
}

export interface RiddleDef {
  id: Id;
  text: string;
  answers: string[];
  hint?: string;
}

// ─────────────────────────────── Events ───────────────────────────────

export interface EventSchedule {
  /** Runs every N game days (counted from day 0)… */
  everyDays?: number;
  /** …offset by this many days. */
  offset?: number;
  /** Or on specific day(s) of the month (1–28). */
  days?: number[];
  /** Restrict to month(s) 1–12. */
  months?: number[];
  /** Start hour (0–23). */
  hour: number;
  /** Length in game hours. */
  hours: number;
  /** Chance that a scheduled occurrence actually happens (default 1). */
  chance?: number;
}

export interface EventDef {
  id: Id;
  name: string;
  kind: 'competition' | 'festival' | 'world' | 'hunt' | 'market';
  desc: string;
  schedule?: EventSchedule;
  /** May be started by the world director at any time. */
  director?: boolean;
  region?: Id;
  /** Global announcements. */
  start: string;
  end: string;
  /** Scoring rule for competitions. */
  score?: {
    /** What is counted. */
    type: 'catch' | 'kill' | 'gather' | 'craft' | 'win' | 'points' | 'sell';
    /** Item/creature id or tag: filter. */
    target?: string;
    /** sum = total count; max = best single (fish weight). */
    mode: 'sum' | 'max';
    label: string;
    /** Only counts in these regions/rooms. */
    region?: Id;
    /** The least score that can take a prize: below it an entrant gets the participation reward only. */
    min?: number;
  };
  prizes?: { rank: number; coins?: number; items?: [Id, number][]; title?: string; xp?: number }[];
  /** Given to everyone who scored. */
  participation?: { xp?: number; coins?: number; items?: [Id, number][] };
  /** Extra spawns while running. */
  spawns?: { room: Id; creature: Id; max: number; respawn?: number }[];
  /** Global modifiers while running. */
  /** `price` scales what shops ask; `sell` scales what they pay. */
  mods?: { xp?: number; gather?: number; fish?: number; price?: number; gems?: number; sell?: number };
  /** Lines NPCs may bark while it runs. */
  gossip?: string[];
}

export interface HelpDef { id: string; title: string; keywords?: string[]; text: string }

/** A bundle of content. Region packs and core packs all export this shape. */
export interface ContentPack {
  regions?: RegionDef[];
  rooms?: RoomDef[];
  items?: ItemDef[];
  npcs?: NpcDef[];
  creatures?: CreatureDef[];
  quests?: QuestDef[];
  recipes?: RecipeDef[];
  nodes?: NodeDef[];
  lootTables?: LootTableDef[];
  fishTables?: FishTableDef[];
  skills?: SkillDef[];
  factions?: FactionDef[];
  crops?: CropDef[];
  projects?: ProjectDef[];
  riddles?: RiddleDef[];
  events?: EventDef[];
  help?: HelpDef[];
}

export const PACK_KINDS = [
  'regions', 'rooms', 'items', 'npcs', 'creatures', 'quests', 'recipes', 'nodes', 'lootTables',
  'fishTables', 'skills', 'factions', 'crops', 'projects', 'riddles', 'events', 'help',
] as const;
export type PackKind = (typeof PACK_KINDS)[number];

// ─────────────────────────────── Wire protocol ───────────────────────────────

export type MessageType =
  | 'text' | 'room' | 'combat' | 'system' | 'chat' | 'error' | 'inventory' | 'status'
  | 'quest' | 'skill' | 'npc' | 'event' | 'vitals' | 'loot' | 'player' | 'cooldown' | 'hurt';

export interface GameMessage {
  type: MessageType;
  content: string;
  data?: unknown;
}
