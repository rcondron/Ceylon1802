/**
 * Builds a version-1 database on disk, filled as the old server filled one, and points the
 * server at it. Import it after ./env and before anything from the server: the server then
 * opens this file at start-up and upgrades it.
 */
import bcrypt from 'bcryptjs';
import Database from 'better-sqlite3';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { v4 as uuid } from 'uuid';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ceylon-v1-'));
const dbPath = path.join(dir, 'ceylon.db');
process.env.DB_PATH = dbPath;
process.on('exit', () => { fs.rmSync(dir, { recursive: true, force: true }); });

/** Every item the old world had: key, slot it was worn in (if any), whether it stacked. */
const ITEMS: [string, string | null, 0 | 1][] = [
  ['bandage', null, 1], ['boar_hide', null, 1], ['boar_meat', null, 1], ['bread_loaf', null, 1],
  ['brown_leather_boots', 'feet', 0], ['brown_leather_pants', 'legs', 0], ['canvas_sack', 'back', 0],
  ['cinnamon_bark', null, 1], ['coconut', null, 1], ['copper_nugget', null, 1], ['cotton_robe', 'torso', 0],
  ['cotton_shirt', 'torso', 0], ['dried_fish', null, 1], ['fishing_line', null, 0], ['fishing_spear', 'hand', 0],
  ['hardened_vest', 'torso', 0], ['hatchet', 'hand', 0], ['herbal_tonic', null, 1], ['iron_cutlass', 'hand', 0],
  ['iron_ore', null, 1], ['jungle_vine', null, 1], ['large_grouper', null, 1], ['leather_boots', 'feet', 0],
  ['leather_vest', 'torso', 0], ['ledger_book', null, 0], ['mango', null, 1], ['monkey_paw', null, 1],
  ['pickaxe', 'hand', 0], ['quill_knife', 'hand', 0], ['rat_tail', null, 1], ['reef_fish', null, 1],
  ['rice_ball', null, 1], ['rough_timber', null, 1], ['small_fish', null, 1], ['small_knife', 'hand', 0],
  ['snake_fang', null, 1], ['spiced_curry', null, 1], ['straw_hat', 'head', 0], ['walking_stick', 'hand', 0],
  ['wild_herbs', null, 1], ['worn_cutlass', 'hand', 0],
];
/** A thing a keeper made in the old admin page, of a kind the present world does not have. */
const LOST_ITEM = 'keepers_moon_cheese';

const SKILLS = ['alchemy', 'archery', 'bartering', 'blades', 'carpentry', 'clubs', 'cooking', 'defense', 'dodge_skill',
  'farming', 'fishing', 'foraging', 'lore', 'medicine', 'mining', 'navigation', 'smithing', 'stealth', 'tactics',
  'tailoring', 'unarmed', 'woodcutting'];
const LOST_SKILL = 'keepers_whistling';

export interface OldCarried { key: string; qty: number; slot: string | null }
export interface OldCharacter {
  id: string; name: string; account: string; background: string; level: number;
  copper: number; silver: number; gold: number; title: string | null;
  attrs: { strength: number; agility: number; endurance: number };
  carried: OldCarried[];
  skills: Record<string, number>;
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.exec(fs.readFileSync(path.join(__dirname, 'fixtures', 'v1-schema.sql'), 'utf8'));

const region = uuid();
const dock = uuid();
const yard = uuid();
db.prepare('INSERT INTO regions (id, name, description) VALUES (?, ?, ?)').run(region, 'Colombo Harbor', 'The old harbour.');
const room = db.prepare('INSERT INTO rooms (id, region_id, title, description_long, safe_zone, room_tags) VALUES (?, ?, ?, ?, ?, ?)');
room.run(dock, region, 'Colombo Harbor — Main Dock', 'The great timber dock.', 1, '["start"]');
room.run(yard, region, 'Harbor Yard', 'A broad, packed-earth yard.', 0, '[]');
db.prepare('INSERT INTO exits (from_room_id, to_room_id, direction) VALUES (?, ?, ?)').run(dock, yard, 'north');

const itemId = new Map<string, string>();
const item = db.prepare('INSERT INTO items (id, item_key, name, description, category, slot, stackable, max_stack) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
for (const [key, slot, stacks] of [...ITEMS, [LOST_ITEM, null, 1] as [string, null, 1]]) {
  itemId.set(key, uuid());
  item.run(itemId.get(key), key, key.replace(/_/g, ' '), 'An old thing.', slot ? 'armor' : 'resource', slot, stacks, stacks ? 10 : 1);
}
const skillId = new Map<string, string>();
for (const key of [...SKILLS, LOST_SKILL]) {
  skillId.set(key, uuid());
  db.prepare('INSERT INTO skills (id, skill_key, name, category) VALUES (?, ?, ?, ?)').run(skillId.get(key), key, key, 'Survival');
}
const quest = uuid();
db.prepare('INSERT INTO quests (id, name, description) VALUES (?, ?, ?)').run(quest, 'Rats in the Hold', 'Kill five rats.');

// The passwords are the players' own, hashed as the old server hashed them (bcrypt), at a low cost to keep the test quick.
export const PASSWORDS = { ada: 'abcd', ben: 'Longer-pass-22', seeded: 'ceylon1802', keeper: 'Test123' };
const account = db.prepare('INSERT INTO accounts (id, email, password_hash, is_admin, blocked, blocked_reason) VALUES (?, ?, ?, ?, ?, ?)');
export const accounts = { ada: uuid(), ben: uuid(), seeded: uuid(), cut: uuid() };
account.run(accounts.ada, 'ada@example.com', bcrypt.hashSync(PASSWORDS.ada, 4), 0, 0, null);
account.run(accounts.ben, 'ben@example.com', bcrypt.hashSync(PASSWORDS.ben, 4), 0, 0, null);
account.run(accounts.seeded, 'admin@ceylon1802.local', bcrypt.hashSync(PASSWORDS.seeded, 4), 1, 0, null);
account.run(accounts.cut, 'cut@example.com', bcrypt.hashSync('whatever-it-was', 4), 0, 1, 'Selling gold.');

const worn = (...keys: string[]): OldCarried[] => keys.map(key => ({ key, qty: 1, slot: ITEMS.find(i => i[0] === key)?.[1] ?? null }));
export const characters: OldCharacter[] = [
  { // exactly what the old server gave a new deckhand
    id: uuid(), name: 'Adawen', account: accounts.ada, background: 'deckhand', level: 1, copper: 50, silver: 5, gold: 0, title: null,
    attrs: { strength: 12, agility: 11, endurance: 12 },
    carried: [...worn('cotton_shirt', 'brown_leather_pants', 'canvas_sack', 'brown_leather_boots'),
      { key: 'worn_cutlass', qty: 1, slot: 'right_hand' }, { key: 'bread_loaf', qty: 1, slot: null }],
    skills: { blades: 1, defense: 1, foraging: 1 },
  },
  { // a second character on the same account, with something in each hand and an empty purse
    id: uuid(), name: 'Adatwo', account: accounts.ada, background: 'fishermans_kin', level: 2, copper: 0, silver: 0, gold: 0, title: null,
    attrs: { strength: 10, agility: 11, endurance: 11 },
    carried: [...worn('cotton_shirt', 'brown_leather_pants', 'canvas_sack', 'brown_leather_boots', 'straw_hat'),
      { key: 'small_knife', qty: 1, slot: 'right_hand' }, { key: 'pickaxe', qty: 1, slot: 'left_hand' },
      { key: 'fishing_line', qty: 1, slot: null }, { key: 'bread_loaf', qty: 3, slot: null }],
    skills: { blades: 2, fishing: 9, dodge_skill: 4 },
  },
  { // an old hand: one of everything the old world had (seven of whatever stacked), every skill, money in all three metals
    id: uuid(), name: 'Benhur', account: accounts.ben, background: 'former_soldier', level: 4, copper: 30, silver: 20, gold: 1, title: 'Sergeant',
    attrs: { strength: 14, agility: 10, endurance: 12 },
    carried: [...worn('cotton_shirt', 'brown_leather_pants', 'canvas_sack', 'brown_leather_boots', 'leather_vest'),
      { key: 'worn_cutlass', qty: 1, slot: 'right_hand' },
      ...ITEMS.map(([key, , stacks]) => ({ key, qty: stacks ? 7 : 1, slot: null })),
      { key: LOST_ITEM, qty: 2, slot: null }],
    skills: { ...Object.fromEntries(SKILLS.map((key, i) => [key, 1 + (i % 9)])), [LOST_SKILL]: 5 },
  },
  { // made after Adawen, on another account, under the same name in other capitals: version 1 allowed that
    id: uuid(), name: 'ADAWEN', account: accounts.ben, background: 'temple_student', level: 1, copper: 50, silver: 5, gold: 0, title: null,
    attrs: { strength: 10, agility: 10, endurance: 10 },
    carried: [...worn('cotton_robe', 'brown_leather_pants', 'canvas_sack', 'brown_leather_boots'),
      { key: 'walking_stick', qty: 1, slot: 'right_hand' }, { key: 'bread_loaf', qty: 1, slot: null }],
    skills: { clubs: 1, defense: 1, lore: 3 },
  },
];
/** What each character is called once upgraded: one of two namesakes takes a numeral. */
export const nameNow = (c: OldCharacter): string => (c.name === 'ADAWEN' ? 'ADAWENII' : c.name);

const insertCharacter = db.prepare(`INSERT INTO characters (id, account_id, name, background, room_id, level, experience,
  strength, agility, endurance, currency_copper, currency_silver, currency_gold, title)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
const carry = db.prepare('INSERT INTO inventory (id, character_id, item_id, quantity, equipped, equipped_slot) VALUES (?, ?, ?, ?, ?, ?)');
const learn = db.prepare('INSERT INTO character_skills (character_id, skill_id, level, experience) VALUES (?, ?, ?, ?)');
for (const c of characters) {
  insertCharacter.run(c.id, c.account, c.name, c.background, dock, c.level, 777, c.attrs.strength, c.attrs.agility, c.attrs.endurance,
    c.copper, c.silver, c.gold, c.title);
  for (const it of c.carried) carry.run(uuid(), c.id, itemId.get(it.key), it.qty, it.slot ? 1 : 0, it.slot);
  for (const [key, level] of Object.entries(c.skills)) learn.run(c.id, skillId.get(key), level, 40);
  db.prepare("INSERT INTO character_quests (character_id, quest_id, state) VALUES (?, ?, 'active')").run(c.id, quest);
}
// Left behind by a character that is gone (the old seed script worked with foreign keys off): a row that belongs to nobody.
db.pragma('foreign_keys = OFF');
carry.run(uuid(), uuid(), itemId.get('coconut'), 4, 0, null);
db.pragma('foreign_keys = ON');
db.prepare('INSERT INTO room_items (id, room_id, item_id, quantity) VALUES (?, ?, ?, ?)').run(uuid(), yard, itemId.get('mango'), 2);

export const invites = { waiting: uuid().replace(/-/g, ''), used: uuid().replace(/-/g, '') };
const invite = db.prepare('INSERT INTO invites (id, email, token, invited_by, accepted) VALUES (?, ?, ?, ?, ?)');
invite.run(uuid(), 'cara@example.com', invites.waiting, characters[0].id, 0);
invite.run(uuid(), 'ben@example.com', invites.used, characters[0].id, 1);
db.prepare('INSERT INTO reports (id, reporter_character_id, target_account_id, target_character_name, reason) VALUES (?, ?, ?, ?, ?)')
  .run(uuid(), characters[2].id, accounts.ada, 'Adawen', 'Shouting in the yard.');
db.prepare("INSERT INTO chat_log (channel, character_id, character_name, message, room_id) VALUES ('say', ?, 'Adawen', 'Is anyone about?', ?)")
  .run(characters[0].id, dock);
const setting = db.prepare('INSERT INTO admin_settings (key, value) VALUES (?, ?)');
setting.run('admin_password_hash', bcrypt.hashSync(PASSWORDS.keeper, 4));
setting.run('admin_token', uuid());
db.close();

export const v1 = { dir, dbPath, lostItem: LOST_ITEM, lostSkill: LOST_SKILL, itemKeys: ITEMS.map(i => i[0]), skillKeys: SKILLS };
