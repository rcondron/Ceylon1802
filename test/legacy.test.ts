import './env';
import { accounts, characters, invites, nameNow, PASSWORDS, v1, type OldCharacter } from './v1-database';
import assert from 'node:assert/strict';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import test from 'node:test';
import { checkAdminPassword, ensureAdminPassword, lockSeededAccounts, verifyPassword } from '../server/auth';
import { getSetting } from '../server/db';
import { findInvite } from '../server/invites';
import { boot, db, engineErrors, enter, items, world } from './harness';

/**
 * A server that ran version 1 of the game has a database in the old layout: the world in tables,
 * `inventory`, copper/silver/gold. The first start of the present server upgrades it where it
 * lies. These tests fill such a database as the old server did (test/v1-database.ts) and check
 * that nobody loses their account, their character, or anything they were carrying.
 */

boot();

const tables = (): string[] => (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all() as { name: string }[]).map(r => r.name);
const row = (id: string): Record<string, any> => db.prepare('SELECT * FROM characters WHERE id = ?').get(id) as Record<string, any>;
const byName = (name: string): OldCharacter => characters.find(c => c.name === name) as OldCharacter;

/** Everything a character has anywhere: on them, in what they carry, and in their strongbox. */
function holdings(id: string): Map<string, number> {
  const out = new Map<string, number>();
  const add = (inst: items.Inst): void => { out.set(inst.def.id, (out.get(inst.def.id) ?? 0) + inst.qty); };
  for (const i of items.carriedDeep(id)) add(i);
  for (const i of items.contentsOf(items.vaultOf(id))) add(i);
  return out;
}

test('the old database is upgraded where it lies, and a copy of it is kept beside it', () => {
  const backups = fs.readdirSync(v1.dir).filter(f => f.startsWith('ceylon.db.bak-v1-'));
  assert.equal(backups.length, 1, `expected one backup beside the database, found: ${backups.join(', ') || 'none'}`);
  const old = new Database(path.join(v1.dir, backups[0]), { readonly: true });
  try {
    assert.equal((old.prepare('SELECT COUNT(*) AS c FROM accounts').get() as { c: number }).c, 4);
    assert.equal((old.prepare('SELECT COUNT(*) AS c FROM rooms').get() as { c: number }).c, 2, 'the backup should still hold the old world');
    const carried = characters.reduce((n, c) => n + c.carried.length, 0) + 1;
    assert.equal((old.prepare('SELECT COUNT(*) AS c FROM inventory').get() as { c: number }).c, carried);
  } finally { old.close(); }

  assert.equal((db.prepare("SELECT value FROM schema_meta WHERE key = 'version'").get() as { value: string }).value, '2');
  const now = tables();
  for (const gone of ['rooms', 'regions', 'exits', 'gates', 'items', 'inventory', 'room_items', 'skills', 'npcs', 'creatures', 'quests',
    'recipes', 'guilds', 'world_events', 'spawn_tables', 'legacy_inventory', 'legacy_skills', 'characters_v1', 'invites_v1', 'reports_v1']) {
    assert.ok(!now.includes(gone), `the old table ${gone} is still there`);
  }
  assert.equal(db.pragma('integrity_check', { simple: true }), 'ok');
  assert.deepEqual(db.pragma('foreign_key_check'), []);
});

test('accounts keep their passwords, and invitations and reports come through', async () => {
  const rows = db.prepare('SELECT id, email, password_hash, is_admin, blocked, blocked_reason FROM accounts ORDER BY email').all() as Record<string, any>[];
  assert.deepEqual(rows.map(r => r.email), ['ada@example.com', 'admin@ceylon1802.local', 'ben@example.com', 'cut@example.com']);
  const hash = (id: string): string => rows.find(r => r.id === id)?.password_hash;
  assert.ok(await verifyPassword(PASSWORDS.ada, hash(accounts.ada)), 'a short old password must still open its account');
  assert.ok(await verifyPassword(PASSWORDS.ben, hash(accounts.ben)));
  assert.ok(!(await verifyPassword('not-the-password', hash(accounts.ben))));
  const cut = rows.find(r => r.id === accounts.cut);
  assert.equal(cut?.blocked, 1, 'a blocked account must stay blocked');
  assert.equal(cut?.blocked_reason, 'Selling gold.');

  // An invitation sent out by the old server still opens; one already used does not.
  const waiting = findInvite(invites.waiting);
  assert.equal(waiting?.email, 'cara@example.com');
  assert.equal(findInvite(invites.used), null);

  const reports = db.prepare('SELECT target_character_name, reason, status FROM reports').all();
  assert.deepEqual(reports, [{ target_character_name: 'Adawen', reason: 'Shouting in the yard.', status: 'open' }]);
  assert.equal((db.prepare('SELECT COUNT(*) AS c FROM chat_log').get() as { c: number }).c, 1);
});

test('characters keep their level, their make and the worth of their purse', () => {
  assert.equal((db.prepare('SELECT COUNT(*) AS c FROM characters').get() as { c: number }).c, characters.length);
  for (const c of characters) {
    const r = row(c.id);
    assert.equal(r.name, nameNow(c));
    assert.equal(r.account_id, c.account);
    assert.equal(r.background, c.background);
    assert.equal(r.level, c.level);
    assert.equal(r.title, c.title);
    assert.deepEqual([r.strength, r.agility, r.endurance], [c.attrs.strength, c.attrs.agility, c.attrs.endurance]);
    // A level was worth nothing to spend in the old game; here each one brings two points.
    assert.equal(r.attr_points, (c.level - 1) * 2);
    // Old money was copper, silver and gold at a hundred to one; four coppers make a challi, and nobody lands penniless.
    const copper = c.copper + 100 * c.silver + 10000 * c.gold;
    assert.equal(r.coins, Math.max(60, Math.floor(copper / 4)), `${c.name}'s purse`);
  }
  assert.equal(row(byName('Adawen').id).coins, 137);
  assert.equal(row(byName('Adatwo').id).coins, 60);
  assert.equal(row(byName('Benhur').id).coins, 3007);
});

test('two characters with one name but for its capitals are told apart, and both can be played', () => {
  // The present game holds a name to be the same name whatever its capitals; version 1 did not.
  const first = byName('Adawen');
  const second = byName('ADAWEN');
  assert.equal(row(first.id).name, 'Adawen', 'the one made first keeps the name');
  assert.equal(row(second.id).name, 'ADAWENII');
  assert.equal((db.prepare("SELECT COUNT(*) AS c FROM characters WHERE name = 'adawen'").get() as { c: number }).c, 1);
  const t = enter(second.id);
  assert.equal(t.p.name, 'ADAWENII');
  assert.equal(t.hand('right'), 'walking_stick');
  assert.ok(t.worn().includes('cotton_robe'));
  t.leave();
});

test('what was worn is worn, what was in a hand is in it, and nothing that still exists is lost', () => {
  for (const c of characters) {
    const wornNow = items.wornBy(c.id).map(i => i.def.id).sort();
    const wornThen = c.carried.filter(i => i.slot && !i.slot.endsWith('_hand')).map(i => i.key).sort();
    assert.deepEqual(wornNow, wornThen, `${c.name} should be wearing what they wore`);
    for (const hand of ['right_hand', 'left_hand'] as const) {
      const then = c.carried.find(i => i.slot === hand)?.key ?? null;
      assert.equal(items.inHand(c.id, hand)?.def.id ?? null, then, `${c.name}'s ${hand.replace('_', ' ')}`);
    }
    const pack = items.wornBy(c.id).find(i => i.def.id === 'canvas_sack');
    assert.ok(pack && items.isOpen(pack), `${c.name}'s sack should be on their back, and open`);

    const have = holdings(c.id);
    const had = new Map<string, number>();
    for (const i of c.carried) if (world.items.has(i.key)) had.set(i.key, (had.get(i.key) ?? 0) + i.qty);
    assert.deepEqual([...have].sort(), [...had].sort(), `${c.name} should have exactly what they had`);
  }

  // The newcomers' few things are all on them; the old hand's hoard overflows into a strongbox.
  assert.equal(items.contentsOf(items.vaultOf(byName('Adawen').id)).length, 0);
  const benhur = byName('Benhur');
  const sack = items.wornBy(benhur.id).find(i => i.def.id === 'canvas_sack') as items.Inst;
  assert.ok(items.loadOf(sack) > 0 && items.loadOf(sack) <= items.capacityOf(sack), 'the sack should be filled, and not past its capacity');
  assert.ok(items.contentsOf(items.vaultOf(benhur.id)).length > 0, 'what would not fit should be in the strongbox');
  // A stack is no bigger than the present world allows.
  for (const i of [...items.carriedDeep(benhur.id), ...items.contentsOf(items.vaultOf(benhur.id))]) {
    assert.ok(i.qty <= Math.max(1, i.def.stack ?? 1), `${i.def.id} ×${i.qty} is more than one stack`);
  }
  // Rows that belonged to nobody make nothing.
  const owned = new Set(characters.map(c => c.id));
  for (const i of items.allInstances()) if (i.ownerId) assert.ok(owned.has(i.ownerId), `${i.def.id} belongs to nobody`);
});

test('skills come through under their present names', () => {
  for (const c of characters) {
    const now = new Map((db.prepare('SELECT skill_id, rank FROM character_skills WHERE character_id = ?').all(c.id) as { skill_id: string; rank: number }[])
      .map(r => [r.skill_id, r.rank]));
    for (const [key, level] of Object.entries(c.skills)) {
      if (key === v1.lostSkill) continue;
      const id = key === 'dodge_skill' ? 'dodge' : key;
      assert.ok(world.skills.has(id), `the present world has no skill ${id}`);
      assert.equal(now.get(id), level, `${c.name}'s ${id}`);
    }
    assert.ok(!now.has(v1.lostSkill));
    assert.equal(now.size, Object.keys(c.skills).filter(k => k !== v1.lostSkill).length);
  }
});

test('an upgraded character walks into the present world and can use what it carries', () => {
  const errors = engineErrors.length;
  const t = enter(byName('Adawen').id);
  assert.equal(t.room, world.startRoom, 'an upgraded character lands where newcomers land');
  assert.ok(t.flag('legacy_note'), 'the note that explains the change should be waiting for them');
  const inv = t.cmd('inventory');
  assert.match(inv, /cutlass/i, inv);
  assert.match(inv, /canvas sack/i, inv);
  assert.match(inv, /boots/i, inv);
  assert.equal(t.hand('right'), 'worn_cutlass');
  assert.deepEqual(t.worn().sort(), ['brown_leather_boots', 'brown_leather_pants', 'canvas_sack', 'cotton_shirt']);
  assert.match(t.cmd('look in sack'), /bread|loaf/i);
  assert.match(t.cmd('get loaf from sack'), /loaf/i);
  assert.equal(t.hand('left'), 'bread_loaf');
  assert.match(t.cmd('skills'), /blades/i);
  const purse = t.cmd('wealth');
  assert.match(purse, /11 fanams|137|5 challis/i, purse);
  t.leave();

  const old = enter(byName('Benhur').id);
  assert.match(old.cmd('score'), /Sergeant/);
  assert.equal(old.skill('dodge'), byName('Benhur').skills.dodge_skill);
  old.leave();
  assert.deepEqual(engineErrors.slice(errors), []);
});

test('the keeper password and the seeded account that the old source published do not survive', async () => {
  assert.ok(await checkAdminPassword(PASSWORDS.keeper), 'before the check, the stored keeper password is the old default');
  ensureAdminPassword();
  lockSeededAccounts();
  assert.ok(!(await checkAdminPassword(PASSWORDS.keeper)), 'the published default must no longer open the keeper’s page');
  assert.ok(await checkAdminPassword(process.env.ADMIN_PASSWORD), 'ADMIN_PASSWORD should have taken its place');
  assert.equal(getSetting('admin_token'), null, 'the old shared keeper token should be gone');
  const seeded = db.prepare('SELECT password_hash FROM accounts WHERE id = ?').get(accounts.seeded) as { password_hash: string };
  assert.match(seeded.password_hash, /^locked:/);
  assert.ok(!(await verifyPassword(PASSWORDS.seeded, seeded.password_hash)));
  // The players' own passwords are untouched by any of that.
  const ada = db.prepare('SELECT password_hash FROM accounts WHERE id = ?').get(accounts.ada) as { password_hash: string };
  assert.ok(await verifyPassword(PASSWORDS.ada, ada.password_hash));
});
