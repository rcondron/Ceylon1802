import Database, { Database as DatabaseType } from 'better-sqlite3';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { config } from './config';

/**
 * Database layer.
 *
 * The world itself (rooms, items, NPCs…) lives in code under `server/content` and is
 * loaded straight into memory, so the database only holds *state*: accounts, characters,
 * item instances, progress, events, and any admin/AI overrides of world content.
 */

export const SCHEMA_VERSION = 2;

const db: DatabaseType = new Database(config.dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS schema_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);

  CREATE TABLE IF NOT EXISTS accounts (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    last_login TEXT,
    is_admin INTEGER DEFAULT 0,
    parental_controls TEXT DEFAULT '{}',
    blocked INTEGER DEFAULT 0,
    blocked_reason TEXT
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    account_id TEXT,
    kind TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_sessions_account ON sessions(account_id);

  -- An invitation makes one account, once. email is the one address that may use it, or '' for a
  -- link that whoever holds it may use. inviter_account is the player who made it (NULL: a keeper).
  CREATE TABLE IF NOT EXISTS invites (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL,
    token TEXT UNIQUE NOT NULL,
    invited_by TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    accepted INTEGER DEFAULT 0,
    inviter_account TEXT,
    accepted_by TEXT,
    accepted_at TEXT
  );

  CREATE TABLE IF NOT EXISTS characters (
    id TEXT PRIMARY KEY,
    account_id TEXT NOT NULL REFERENCES accounts(id),
    name TEXT UNIQUE NOT NULL COLLATE NOCASE,
    background TEXT DEFAULT 'deckhand',
    handed TEXT DEFAULT 'right',
    room_id TEXT,
    bind_room TEXT,
    level INTEGER DEFAULT 1,
    experience INTEGER DEFAULT 0,
    attr_points INTEGER DEFAULT 0,
    strength INTEGER DEFAULT 10,
    agility INTEGER DEFAULT 10,
    endurance INTEGER DEFAULT 10,
    intellect INTEGER DEFAULT 10,
    perception INTEGER DEFAULT 10,
    presence INTEGER DEFAULT 10,
    willpower INTEGER DEFAULT 10,
    health INTEGER DEFAULT 100,
    health_max INTEGER DEFAULT 100,
    stamina INTEGER DEFAULT 100,
    stamina_max INTEGER DEFAULT 100,
    focus INTEGER DEFAULT 50,
    focus_max INTEGER DEFAULT 50,
    coins INTEGER DEFAULT 0,
    bank INTEGER DEFAULT 0,
    title TEXT,
    data TEXT DEFAULT '{}',
    created_at TEXT DEFAULT (datetime('now')),
    last_active TEXT,
    play_seconds INTEGER DEFAULT 0
  );
  CREATE INDEX IF NOT EXISTS idx_characters_account ON characters(account_id);

  CREATE TABLE IF NOT EXISTS character_skills (
    character_id TEXT NOT NULL,
    skill_id TEXT NOT NULL,
    rank INTEGER DEFAULT 0,
    xp INTEGER DEFAULT 0,
    PRIMARY KEY (character_id, skill_id)
  );
  CREATE TABLE IF NOT EXISTS character_quests (
    character_id TEXT NOT NULL,
    quest_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    progress TEXT DEFAULT '{}',
    started_at INTEGER,
    completed_at INTEGER,
    times INTEGER DEFAULT 0,
    PRIMARY KEY (character_id, quest_id)
  );
  CREATE TABLE IF NOT EXISTS character_flags (
    character_id TEXT NOT NULL,
    key TEXT NOT NULL,
    value TEXT NOT NULL,
    PRIMARY KEY (character_id, key)
  );
  CREATE TABLE IF NOT EXISTS character_rep (
    character_id TEXT NOT NULL,
    faction_id TEXT NOT NULL,
    value INTEGER DEFAULT 0,
    PRIMARY KEY (character_id, faction_id)
  );
  CREATE TABLE IF NOT EXISTS character_npc (
    character_id TEXT NOT NULL,
    npc_id TEXT NOT NULL,
    affinity INTEGER DEFAULT 0,
    memory TEXT DEFAULT '{}',
    PRIMARY KEY (character_id, npc_id)
  );
  CREATE TABLE IF NOT EXISTS character_journal (
    character_id TEXT NOT NULL,
    key TEXT NOT NULL,
    title TEXT NOT NULL,
    at INTEGER NOT NULL,
    PRIMARY KEY (character_id, key)
  );
  CREATE TABLE IF NOT EXISTS character_recipes (
    character_id TEXT NOT NULL,
    recipe_id TEXT NOT NULL,
    PRIMARY KEY (character_id, recipe_id)
  );
  CREATE TABLE IF NOT EXISTS ignores (
    character_id TEXT NOT NULL,
    ignored_id TEXT NOT NULL,
    PRIMARY KEY (character_id, ignored_id)
  );

  -- Every physical object in the world. Located by exactly one of:
  -- (owner_id + slot) carried by a character, container_id inside another object, or room_id in a room.
  CREATE TABLE IF NOT EXISTS item_instances (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    def_id TEXT NOT NULL,
    qty INTEGER NOT NULL DEFAULT 1,
    owner_id TEXT,
    slot TEXT,
    container_id INTEGER,
    room_id TEXT,
    state TEXT NOT NULL DEFAULT '{}',
    fixture_key TEXT,
    decay_at INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_inst_owner ON item_instances(owner_id);
  CREATE INDEX IF NOT EXISTS idx_inst_container ON item_instances(container_id);
  CREATE INDEX IF NOT EXISTS idx_inst_room ON item_instances(room_id);
  CREATE TABLE IF NOT EXISTS discard_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    at INTEGER NOT NULL,
    character_id TEXT NOT NULL,
    character_name TEXT NOT NULL,
    def_id TEXT NOT NULL,
    qty INTEGER NOT NULL DEFAULT 1,
    state TEXT NOT NULL DEFAULT '{}',
    room_id TEXT,
    restored_at INTEGER
  );
  CREATE UNIQUE INDEX IF NOT EXISTS idx_inst_fixture ON item_instances(fixture_key) WHERE fixture_key IS NOT NULL;

  -- Admin / AI edits layered over the built-in content. kind = pack kind ("rooms", "npcs"…).
  CREATE TABLE IF NOT EXISTS world_overrides (
    kind TEXT NOT NULL,
    id TEXT NOT NULL,
    data TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'admin',
    deleted INTEGER DEFAULT 0,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (kind, id)
  );
  CREATE TABLE IF NOT EXISTS world_state (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS world_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kind TEXT NOT NULL,
    text TEXT NOT NULL,
    at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS rumors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'world',
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    def_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    started_at INTEGER NOT NULL,
    ends_at INTEGER NOT NULL,
    data TEXT DEFAULT '{}'
  );
  CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
  CREATE TABLE IF NOT EXISTS event_scores (
    event_id INTEGER NOT NULL,
    character_id TEXT NOT NULL,
    character_name TEXT NOT NULL,
    score REAL NOT NULL DEFAULT 0,
    detail TEXT,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (event_id, character_id)
  );
  -- All-time record boards (biggest fish, duel rating, …).
  CREATE TABLE IF NOT EXISTS records (
    board TEXT NOT NULL,
    character_id TEXT NOT NULL,
    character_name TEXT NOT NULL,
    score REAL NOT NULL DEFAULT 0,
    detail TEXT,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (board, character_id)
  );

  CREATE TABLE IF NOT EXISTS plots (
    room_id TEXT NOT NULL,
    slot INTEGER NOT NULL,
    owner_id TEXT NOT NULL,
    owner_name TEXT NOT NULL,
    crop_id TEXT NOT NULL,
    planted_at INTEGER NOT NULL,
    watered_at INTEGER NOT NULL,
    care INTEGER DEFAULT 0,
    PRIMARY KEY (room_id, slot)
  );
  -- Player-made things standing in the world: tents, fires, snares.
  CREATE TABLE IF NOT EXISTS structures (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kind TEXT NOT NULL,
    room_id TEXT NOT NULL,
    owner_id TEXT NOT NULL,
    owner_name TEXT NOT NULL,
    def_id TEXT,
    state TEXT DEFAULT '{}',
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_structures_room ON structures(room_id);
  CREATE TABLE IF NOT EXISTS project_contrib (
    project_id TEXT NOT NULL,
    character_id TEXT NOT NULL,
    character_name TEXT NOT NULL,
    points INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (project_id, character_id)
  );
  -- Prizes and payouts for characters who were offline when they were earned.
  CREATE TABLE IF NOT EXISTS pending_rewards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    character_id TEXT NOT NULL,
    coins INTEGER DEFAULT 0,
    xp INTEGER DEFAULT 0,
    items TEXT DEFAULT '[]',
    title TEXT,
    message TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS ai_usage (
    day TEXT NOT NULL,
    purpose TEXT NOT NULL,
    calls INTEGER DEFAULT 0,
    input_tokens INTEGER DEFAULT 0,
    output_tokens INTEGER DEFAULT 0,
    PRIMARY KEY (day, purpose)
  );

  CREATE TABLE IF NOT EXISTS chat_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    channel TEXT NOT NULL,
    character_id TEXT,
    character_name TEXT,
    message TEXT NOT NULL,
    room_id TEXT,
    timestamp TEXT DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_chat_channel ON chat_log(channel, timestamp);
  CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    reporter_character_id TEXT NOT NULL,
    target_account_id TEXT NOT NULL,
    target_character_name TEXT NOT NULL,
    reason TEXT NOT NULL,
    status TEXT DEFAULT 'open',
    admin_note TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    resolved_at TEXT
  );
  CREATE TABLE IF NOT EXISTS admin_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS admin_audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    admin_account_id TEXT,
    action TEXT NOT NULL,
    details TEXT,
    timestamp TEXT DEFAULT (datetime('now'))
  );
`;

function tableExists(name: string): boolean {
  return !!db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(name);
}

function columns(table: string): string[] {
  return (db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map(c => c.name);
}

/** Copy the database file aside before a structural migration. Returns the backup path (or null for in-memory DBs). */
export function backupDatabase(label: string): string | null {
  if (config.dbPath === ':memory:' || !fs.existsSync(config.dbPath)) return null;
  db.pragma('wal_checkpoint(TRUNCATE)');
  const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
  const target = `${config.dbPath}.bak-${label}-${stamp}`;
  fs.copyFileSync(config.dbPath, target);
  return target;
}

/** Copies of the database already set aside under a label, oldest first. */
function backupsOf(label: string): string[] {
  if (config.dbPath === ':memory:') return [];
  const prefix = `${path.basename(config.dbPath)}.bak-${label}-`;
  const dir = path.dirname(config.dbPath);
  try {
    return fs.readdirSync(dir).filter(f => f.startsWith(prefix) && /^\d{14}$/.test(f.slice(prefix.length))).sort().map(f => path.join(dir, f));
  } catch { return []; }
}

/** A copy already set aside under this label that is byte for byte the database as it now stands, if there is one. */
function exactBackup(label: string): string | null {
  const newest = backupsOf(label).pop();
  if (!newest || !fs.existsSync(config.dbPath)) return null;
  const hash = (file: string): string => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  try {
    db.pragma('wal_checkpoint(TRUNCATE)');
    return fs.statSync(newest).size === fs.statSync(config.dbPath).size && hash(newest) === hash(config.dbPath) ? newest : null;
  } catch { return null; }
}

const NUMERALS = ['II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

/**
 * A name is now one name whatever its capitals. Version 1 let "Perera" and "perera" both be made:
 * the one made first keeps the name, and each later one takes a numeral after it.
 */
function partLegacyNamesakes(table: string): void {
  const rows = db.prepare(`SELECT id, name FROM ${table} ORDER BY created_at, rowid`).all() as { id: string; name: string }[];
  const used = new Set(rows.map(r => r.name.toLowerCase()));
  const held = new Set<string>();
  for (const r of rows) {
    const lower = r.name.toLowerCase();
    if (!held.has(lower)) { held.add(lower); continue; }
    let name = r.name;
    for (let n = 0; used.has(name.toLowerCase()); n++) name = `${r.name.slice(0, 12)}${NUMERALS[n] ?? `X${'I'.repeat(n - NUMERALS.length + 1)}`}`;
    used.add(name.toLowerCase());
    db.prepare(`UPDATE ${table} SET name = ? WHERE id = ?`).run(name, r.id);
    console.log(`[db] Two characters had one name but for its capitals: the later-made "${r.name}" is now "${name}".`);
  }
}

/**
 * One-time upgrade of a version-1 database (world stored in tables with random UUIDs,
 * `inventory` + `room_items`) to the current layout. Player accounts, characters, skills
 * and carried items are preserved; world tables are dropped because the world now lives
 * in code with stable ids. Carried items and skills are staged in `legacy_inventory` /
 * `legacy_skills` and converted by `engine/legacy.ts` once the world is loaded.
 */
function migrateLegacy(): void {
  // An upgrade that fails is undone and tried again at the next start, perhaps over and over by a
  // service manager. The database is then just as it was, and the copy already made of it will do.
  const kept = exactBackup('v1');
  const backup = kept ?? backupDatabase('v1');
  console.log(`[db] Version 1 database detected — upgrading. ${kept ? `The backup from an earlier attempt is still exact: ${kept}`
    : backup ? `Backup written to ${backup}` : 'No backup: the database is not a file.'}`);

  if (columns('accounts').includes('username') && !columns('accounts').includes('email')) {
    db.exec('ALTER TABLE accounts RENAME COLUMN username TO email');
  }
  const accountCols = columns('accounts');
  if (!accountCols.includes('blocked')) db.exec('ALTER TABLE accounts ADD COLUMN blocked INTEGER DEFAULT 0');
  if (!accountCols.includes('blocked_reason')) db.exec('ALTER TABLE accounts ADD COLUMN blocked_reason TEXT');

  db.pragma('foreign_keys = OFF');
  // Keep references in other tables pointing at the plain table names while we rebuild.
  db.pragma('legacy_alter_table = ON');
  const run = db.transaction(() => {
    db.exec(`
      CREATE TABLE legacy_inventory (
        character_id TEXT NOT NULL, item_key TEXT NOT NULL, quantity INTEGER DEFAULT 1,
        equipped INTEGER DEFAULT 0, equipped_slot TEXT
      );
      CREATE TABLE legacy_skills (
        character_id TEXT NOT NULL, skill_key TEXT NOT NULL, level INTEGER DEFAULT 1, experience INTEGER DEFAULT 0
      );
    `);
    if (tableExists('inventory') && tableExists('items') && columns('items').includes('item_key')) {
      db.exec(`
        INSERT INTO legacy_inventory (character_id, item_key, quantity, equipped, equipped_slot)
        SELECT inv.character_id, i.item_key, COALESCE(inv.quantity, 1), COALESCE(inv.equipped, 0), inv.equipped_slot
        FROM inventory inv JOIN items i ON i.id = inv.item_id
        WHERE i.item_key IS NOT NULL
        ORDER BY inv.equipped DESC
      `);
    }
    if (tableExists('character_skills') && tableExists('skills') && columns('skills').includes('skill_key')) {
      db.exec(`
        INSERT INTO legacy_skills (character_id, skill_key, level, experience)
        SELECT cs.character_id, s.skill_key, COALESCE(cs.level, 1), COALESCE(cs.experience, 0)
        FROM character_skills cs JOIN skills s ON s.id = cs.skill_id
        WHERE s.skill_key IS NOT NULL
      `);
    }

    // Tables whose shape changed are rebuilt from scratch so upgraded and fresh databases are identical.
    const rebuilt = ['characters', 'invites', 'reports'].filter(tableExists);
    for (const t of rebuilt) db.exec(`ALTER TABLE ${t} RENAME TO ${t}_v1`);
    for (const t of ['character_skills', 'character_quests', 'inventory', 'room_items', 'exits', 'gates',
      'spawn_tables', 'npcs', 'creatures', 'recipes', 'guilds', 'world_events', 'quests', 'skills', 'items',
      'rooms', 'regions']) {
      db.exec(`DROP TABLE IF EXISTS ${t}`);
    }
    db.exec(SCHEMA);
    partLegacyNamesakes('characters_v1');
    // Old money was copper/silver/gold at 100:1. New money is challis (12 to the fanam, 144 to the rix-dollar).
    db.exec(`
      INSERT INTO characters (id, account_id, name, background, room_id, level, experience, attr_points,
        strength, agility, endurance, intellect, perception, presence, willpower,
        health, health_max, stamina, stamina_max, focus, focus_max, coins, title, created_at, last_active)
      SELECT id, account_id, name, background, NULL, level, 0, MAX(0, (level - 1) * 2),
        strength, agility, endurance, intellect, perception, presence, willpower,
        health, health_max, stamina, stamina_max, focus, focus_max,
        MAX(60, (COALESCE(currency_copper, 0) + 100 * COALESCE(currency_silver, 0) + 10000 * COALESCE(currency_gold, 0)) / 4),
        title, created_at, last_active
      FROM characters_v1
    `);
    if (rebuilt.includes('invites')) {
      db.exec(`INSERT INTO invites (id, email, token, invited_by, created_at, accepted)
               SELECT id, email, token, invited_by, created_at, accepted FROM invites_v1`);
    }
    if (rebuilt.includes('reports')) {
      db.exec(`INSERT INTO reports (id, reporter_character_id, target_account_id, target_character_name, reason, status, admin_note, created_at, resolved_at)
               SELECT id, reporter_character_id, target_account_id, target_character_name, reason, status, admin_note, created_at, resolved_at FROM reports_v1`);
    }
    for (const t of rebuilt) db.exec(`DROP TABLE ${t}_v1`);
    db.prepare("INSERT OR REPLACE INTO schema_meta (key, value) VALUES ('version', ?)").run(String(SCHEMA_VERSION));
    db.prepare("INSERT OR REPLACE INTO schema_meta (key, value) VALUES ('migrated_from_v1', ?)").run(new Date().toISOString());
  });
  run();
  db.pragma('legacy_alter_table = OFF');
  db.pragma('foreign_keys = ON');
  const broken = db.pragma('foreign_key_check') as unknown[];
  if (broken.length) console.warn(`[db] ${broken.length} dangling reference(s) remain after upgrade (harmless; orphan rows).`);
  console.log('[db] Upgrade to schema version 2 complete.');
}

/**
 * Columns added to existing tables since schema version 2 first shipped. A new database already
 * has them from SCHEMA; an older one gains them here. Safe to run any number of times.
 */
function addMissingColumns(): void {
  const added: Record<string, [string, string][]> = {
    invites: [['inviter_account', 'TEXT'], ['accepted_by', 'TEXT'], ['accepted_at', 'TEXT']],
    characters: [['handed', "TEXT DEFAULT 'right'"]],
  };
  for (const [table, cols] of Object.entries(added)) {
    const have = columns(table);
    for (const [name, type] of cols) if (!have.includes(name)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${type}`);
  }
  db.exec('CREATE INDEX IF NOT EXISTS idx_invites_inviter ON invites(inviter_account)');
}

let initialised = false;

export function initDatabase(): void {
  if (initialised) return;
  initialised = true;
  const isLegacy = tableExists('rooms') && tableExists('characters') && !tableExists('schema_meta');
  if (isLegacy) {
    migrateLegacy();
  } else {
    db.exec(SCHEMA);
    db.prepare("INSERT OR IGNORE INTO schema_meta (key, value) VALUES ('version', ?)").run(String(SCHEMA_VERSION));
  }
  addMissingColumns();
}

/** True while staged legacy inventory/skills are waiting to be converted. */
export function hasLegacyStaging(): boolean {
  return tableExists('legacy_inventory') || tableExists('legacy_skills');
}

// ── Small key/value helpers ──

export function getSetting(key: string): string | null {
  const row = db.prepare('SELECT value FROM admin_settings WHERE key = ?').get(key) as { value: string } | undefined;
  return row ? row.value : null;
}
export function setSetting(key: string, value: string): void {
  db.prepare('INSERT INTO admin_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, value);
}
export function deleteSetting(key: string): void {
  db.prepare('DELETE FROM admin_settings WHERE key = ?').run(key);
}

export function getWorldState<T>(key: string, fallback: T): T {
  const row = db.prepare('SELECT value FROM world_state WHERE key = ?').get(key) as { value: string } | undefined;
  if (!row) return fallback;
  try { return JSON.parse(row.value) as T; } catch { return fallback; }
}
export function setWorldState(key: string, value: unknown): void {
  db.prepare('INSERT INTO world_state (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .run(key, JSON.stringify(value));
}

export function audit(action: string, details?: unknown, adminId?: string | null): void {
  db.prepare('INSERT INTO admin_audit_log (admin_account_id, action, details) VALUES (?, ?, ?)')
    .run(adminId ?? null, action, details === undefined ? null : JSON.stringify(details));
}

export function closeDatabase(): void {
  try {
    db.pragma('wal_checkpoint(TRUNCATE)');
  } catch { /* ignore */ }
  db.close();
}

export default db;
