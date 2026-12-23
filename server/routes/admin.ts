import crypto from 'crypto';
import { Router, type NextFunction, type Request, type RequestHandler, type Response } from 'express';
import {
  checkAdminPassword, clientIp, createSession, destroyAdminSessions, destroySession, destroySessionsFor, emailError,
  hashPassword, passwordError, requireAdmin, setAdminPassword, throttle, type AuthedRequest,
} from '../auth';
import { reloadDefinitions } from '../boot';
import { config } from '../config';
import db, { audit, backupDatabase, getWorldState, setWorldState, SCHEMA_VERSION } from '../db';
import { mailConfigured, sendInviteEmail } from '../email';
import * as ai from '../engine/ai';
import * as ch from '../engine/character';
import { clockText, dateText, gameTime, seasonText } from '../engine/clock';
import { allWorldFlags } from '../engine/cond';
import * as events from '../engine/events';
import * as items from '../engine/items';
import { players, toAll } from '../engine/state';
import { PACK_KINDS, type PackKind } from '../engine/types';
import { reloadStructures } from '../engine/vocations';
import { builtinDef, deleteDef, listOverrides, revertOverride, saveOverride, validateWorld, world } from '../engine/world';
import { createInvite, joinLink } from '../invites';
import { dropAccount, dropCharacter } from '../net';

/**
 * The keeper's API behind the admin page: accounts and invitations, moderation, the definition
 * editor, events and the living world, and the AI settings. Everything except signing in needs
 * an admin session, and every change is written to the audit log.
 */

export const adminRouter = Router();

type Handler = (req: AuthedRequest, res: Response) => unknown | Promise<unknown>;

/** Express 4 does not catch rejected promises; this does, and keeps stack traces out of responses. */
function h(fn: Handler): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve().then(() => fn(req as AuthedRequest, res)).catch(next);
  };
}

function bad(res: Response, error: string, status = 400, extra: Record<string, unknown> = {}): void {
  res.status(status).json({ error, ...extra });
}

function intParam(v: unknown, fallback: number, min: number, max: number): number {
  const n = parseInt(String(v ?? ''), 10);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
}

function like(v: unknown): string | null {
  const s = String(v ?? '').trim().slice(0, 80);
  return s ? `%${s.replace(/[\\%_]/g, m => `\\${m}`)}%` : null;
}

// ─────────────────────────────── Signing in ───────────────────────────────

adminRouter.post('/login', h(async (req, res) => {
  const wait = throttle(`admin-login:${clientIp(req)}`, 8);
  if (wait) { bad(res, `Too many attempts. Try again in ${Math.ceil(wait / 60)} minute(s).`, 429); return; }
  if (!(await checkAdminPassword(req.body?.password))) {
    audit('admin_login_failed', { ip: clientIp(req) });
    bad(res, 'Wrong password.', 401);
    return;
  }
  audit('admin_login', { ip: clientIp(req) });
  res.json({ token: createSession(null, 'admin') });
}));

adminRouter.use(requireAdmin);

adminRouter.post('/logout', h((req, res) => {
  destroySession(req.token);
  res.json({ ok: true });
}));

adminRouter.post('/password', h(async (req, res) => {
  if (!(await checkAdminPassword(req.body?.current))) { bad(res, 'The current password is not right.', 403); return; }
  const err = passwordError(req.body?.next);
  if (err) { bad(res, err); return; }
  await setAdminPassword(req.body.next as string);
  destroyAdminSessions();
  audit('admin_password_changed');
  res.json({ ok: true, token: createSession(null, 'admin') });
}));

// ─────────────────────────────── Overview ───────────────────────────────

const startedAt = Date.now();

function count(sql: string, ...args: unknown[]): number {
  return (db.prepare(sql).get(...args) as { n: number }).n;
}

adminRouter.get('/overview', h((_req, res) => {
  const report = validateWorld(world);
  const settings = ai.aiSettings();
  res.json({
    game: { date: dateText(), clock: clockText(), season: seasonText(gameTime().season) },
    counts: {
      accounts: count('SELECT COUNT(*) AS n FROM accounts'),
      characters: count('SELECT COUNT(*) AS n FROM characters'),
      online: players.size,
      openReports: count("SELECT COUNT(*) AS n FROM reports WHERE status = 'open'"),
      pendingInvites: count("SELECT COUNT(*) AS n FROM invites WHERE accepted = 0 AND created_at >= datetime('now', ?)", `-${config.inviteDays} days`),
      itemInstances: count('SELECT COUNT(*) AS n FROM item_instances'),
    },
    world: { counts: report.counts, errors: report.errors.length, warnings: report.warnings.length, overrides: listOverrides().length },
    events: events.activeEvents().map(a => a.def.name),
    ai: { provider: settings.provider, model: settings.model, ready: settings.ready, problem: settings.problem ?? null, usedToday: settings.usedToday, dailyCap: settings.dailyCap },
    server: {
      uptimeSeconds: Math.round((Date.now() - startedAt) / 1000), schema: SCHEMA_VERSION, mail: mailConfigured(),
      openRegistration: config.openRegistration, baseUrl: config.baseUrl || null, node: process.version,
      inviteDays: config.inviteDays, inviteLimit: config.inviteLimit,
    },
  });
}));

// ─────────────────────────────── Accounts ───────────────────────────────

adminRouter.get('/accounts', h((req, res) => {
  const q = like(req.query.q);
  const rows = db.prepare(`
    SELECT a.id, a.email, a.created_at, a.last_login, a.is_admin, a.blocked, a.blocked_reason, (a.password_hash LIKE 'locked:%') AS locked,
      (SELECT GROUP_CONCAT(c.name || ' (' || c.level || ')', ', ') FROM characters c WHERE c.account_id = a.id) AS characters
    FROM accounts a
    WHERE (@q IS NULL OR a.email LIKE @q ESCAPE '\\' OR EXISTS (SELECT 1 FROM characters c WHERE c.account_id = a.id AND c.name LIKE @q ESCAPE '\\'))
    ORDER BY COALESCE(a.last_login, a.created_at) DESC LIMIT 500`).all({ q }) as Record<string, unknown>[];
  const online = new Set([...players.values()].map(p => p.accountId));
  res.json({
    accounts: rows.map(r => ({
      id: r.id, email: r.email, createdAt: r.created_at, lastLogin: r.last_login, keeper: !!r.is_admin, blocked: !!r.blocked,
      blockedReason: r.blocked_reason, characters: r.characters ?? '', online: online.has(r.id as string), locked: !!r.locked,
    })),
  });
}));

function accountById(id: string): { id: string; email: string } | undefined {
  return db.prepare('SELECT id, email FROM accounts WHERE id = ?').get(id) as { id: string; email: string } | undefined;
}

adminRouter.post('/accounts/:id/block', h((req, res) => {
  const account = accountById(req.params.id);
  if (!account) { bad(res, 'No such account.', 404); return; }
  const reason = String(req.body?.reason ?? '').trim().slice(0, 300) || null;
  db.prepare('UPDATE accounts SET blocked = 1, blocked_reason = ? WHERE id = ?').run(reason, account.id);
  destroySessionsFor(account.id);
  const dropped = dropAccount(account.id, 'This account has been blocked by the keepers.');
  audit('account_blocked', { accountId: account.id, reason, dropped });
  res.json({ ok: true });
}));

adminRouter.post('/accounts/:id/unblock', h((req, res) => {
  const account = accountById(req.params.id);
  if (!account) { bad(res, 'No such account.', 404); return; }
  db.prepare('UPDATE accounts SET blocked = 0, blocked_reason = NULL WHERE id = ?').run(account.id);
  audit('account_unblocked', { accountId: account.id });
  res.json({ ok: true });
}));

/** Keeper accounts may use the @ commands inside the game. */
adminRouter.post('/accounts/:id/keeper', h((req, res) => {
  const account = accountById(req.params.id);
  if (!account) { bad(res, 'No such account.', 404); return; }
  const on = !!req.body?.on;
  db.prepare('UPDATE accounts SET is_admin = ? WHERE id = ?').run(on ? 1 : 0, account.id);
  for (const p of players.values()) if (p.accountId === account.id) p.isAdmin = on;
  audit('account_keeper', { accountId: account.id, on });
  res.json({ ok: true });
}));

/** Set a new password for an account, or generate a temporary one (returned once, never stored in the clear). */
adminRouter.post('/accounts/:id/password', h(async (req, res) => {
  const account = accountById(req.params.id);
  if (!account) { bad(res, 'No such account.', 404); return; }
  let password = typeof req.body?.password === 'string' ? req.body.password as string : '';
  const generated = !password;
  if (generated) password = crypto.randomBytes(9).toString('base64url');
  const err = passwordError(password);
  if (err) { bad(res, err); return; }
  db.prepare('UPDATE accounts SET password_hash = ? WHERE id = ?').run(await hashPassword(password), account.id);
  destroySessionsFor(account.id);
  dropAccount(account.id, 'Your password has been reset by the keepers. Please sign in again.');
  audit('account_password_reset', { accountId: account.id });
  res.json({ ok: true, temporaryPassword: generated ? password : null });
}));

adminRouter.delete('/accounts/:id', h((req, res) => {
  const account = accountById(req.params.id);
  if (!account) { bad(res, 'No such account.', 404); return; }
  if (String(req.body?.confirm ?? '').trim().toLowerCase() !== account.email.toLowerCase()) { bad(res, "Type the account's e-mail address to confirm."); return; }
  dropAccount(account.id, 'This account has been closed.');
  const chars = db.prepare('SELECT id FROM characters WHERE account_id = ?').all(account.id) as { id: string }[];
  for (const c of chars) ch.deleteCharacter(c.id);
  db.transaction(() => {
    db.prepare('DELETE FROM sessions WHERE account_id = ?').run(account.id);
    db.prepare('DELETE FROM reports WHERE target_account_id = ?').run(account.id);
    db.prepare('DELETE FROM invites WHERE inviter_account = ? AND accepted = 0').run(account.id);
    db.prepare('DELETE FROM accounts WHERE id = ?').run(account.id);
  })();
  reloadStructures();
  audit('account_deleted', { accountId: account.id, characters: chars.length });
  res.json({ ok: true });
}));

// ─────────────────────────────── Invitations ───────────────────────────────

adminRouter.get('/invites', h((req, res) => {
  const rows = db.prepare(`
    SELECT i.id, i.email, i.token, i.created_at, i.accepted, i.accepted_at, i.inviter_account,
      (i.created_at < datetime('now', ?)) AS expired,
      a.email AS inviter_email, b.email AS accepted_email
    FROM invites i LEFT JOIN accounts a ON a.id = i.inviter_account LEFT JOIN accounts b ON b.id = i.accepted_by
    ORDER BY i.created_at DESC, i.rowid DESC LIMIT 500`).all(`-${config.inviteDays} days`) as {
    id: string; email: string; token: string; created_at: string; accepted: number; accepted_at: string | null; inviter_account: string | null;
    expired: number; inviter_email: string | null; accepted_email: string | null;
  }[];
  res.json({
    mail: mailConfigured(),
    days: config.inviteDays,
    playerLimit: config.inviteLimit,
    invites: rows.map(r => ({
      id: r.id,
      /** The one address it is for, or null for a link that whoever holds it may use. */
      email: r.email || null,
      /** Who made it: null for a keeper, else the player's address (or a note that the account is gone). */
      from: r.inviter_account ? r.inviter_email ?? '(an account since removed)' : null,
      createdAt: r.created_at, accepted: !!r.accepted, acceptedAt: r.accepted_at,
      acceptedBy: r.accepted ? r.accepted_email ?? (r.email || '(an account since removed)') : null,
      expired: !r.accepted && !!r.expired,
      link: r.accepted || r.expired ? null : joinLink(r.token, req),
    })),
  });
}));

/** With an e-mail: an invitation for that address alone (and mailed to it, if mail is set up). Without: a link for whoever is given it. */
adminRouter.post('/invites', h(async (req, res) => {
  const email = String(req.body?.email ?? '').toLowerCase().trim();
  if (email) {
    const err = emailError(email);
    if (err) { bad(res, err); return; }
    if (db.prepare('SELECT 1 FROM accounts WHERE email = ?').get(email)) { bad(res, 'That e-mail address already has an account.', 409); return; }
    db.prepare("DELETE FROM invites WHERE email = ? AND accepted = 0 AND inviter_account IS NULL").run(email);
  }
  const link = joinLink(createInvite(email, null).token, req);
  let emailed = false;
  if (email) { try { emailed = await sendInviteEmail(email, link, 'The keepers of Ceylon 1802'); } catch { emailed = false; } }
  audit('invite_created', { emailed, open: !email });
  res.json({ ok: true, link, emailed });
}));

adminRouter.delete('/invites/:id', h((req, res) => {
  const done = db.prepare('DELETE FROM invites WHERE id = ? AND accepted = 0').run(req.params.id).changes;
  if (!done) { bad(res, 'No such pending invitation.', 404); return; }
  audit('invite_revoked', { id: req.params.id });
  res.json({ ok: true });
}));

// ─────────────────────────────── Players and characters ───────────────────────────────

adminRouter.get('/players', h((_req, res) => {
  const emails = new Map((db.prepare('SELECT id, email FROM accounts').all() as { id: string; email: string }[]).map(a => [a.id, a.email]));
  res.json({
    players: [...players.values()].map(p => {
      const room = world.rooms.get(p.roomId);
      return {
        id: p.id, name: p.name, level: p.level, account: emails.get(p.accountId) ?? '', accountId: p.accountId,
        room: room?.title ?? p.roomId, roomId: p.roomId, region: room ? world.regions.get(room.region)?.name ?? '' : '',
        hp: p.hp, hpMax: ch.maxHp(p), inCombat: p.inCombat, down: p.isDown, connected: !!p.conn,
        minutes: Math.round((Date.now() - p.loginAt) / 60000),
      };
    }),
  });
}));

adminRouter.post('/players/:id/kick', h((req, res) => {
  const reason = String(req.body?.reason ?? '').trim().slice(0, 200);
  const ok = dropCharacter(req.params.id, `You have been removed from the game by a keeper.${reason ? ` Reason: ${reason}` : ''}`);
  if (!ok) { bad(res, 'That character is not in the game.', 404); return; }
  audit('player_kicked', { characterId: req.params.id, reason });
  res.json({ ok: true });
}));

adminRouter.get('/characters', h((req, res) => {
  const q = like(req.query.q);
  const rows = db.prepare(`
    SELECT c.id, c.name, c.level, c.background, c.room_id, c.coins, c.bank, c.created_at, c.last_active, c.play_seconds, a.email
    FROM characters c JOIN accounts a ON a.id = c.account_id
    WHERE (@q IS NULL OR c.name LIKE @q ESCAPE '\\' OR a.email LIKE @q ESCAPE '\\')
    ORDER BY COALESCE(c.last_active, c.created_at) DESC LIMIT 500`).all({ q }) as Record<string, unknown>[];
  res.json({
    characters: rows.map(r => {
      const live = players.get(r.id as string);
      const room = world.rooms.get(live?.roomId ?? (r.room_id as string | null) ?? world.startRoom);
      return {
        id: r.id, name: r.name, level: live?.level ?? r.level, background: r.background, account: r.email, room: room?.title ?? '',
        coins: live?.coins ?? r.coins, bank: live?.bank ?? r.bank, createdAt: r.created_at, lastActive: r.last_active,
        hours: Math.round(((r.play_seconds as number) ?? 0) / 360) / 10, online: !!live,
      };
    }),
  });
}));

// ─────────────────────────────── Moderation ───────────────────────────────

adminRouter.get('/reports', h((req, res) => {
  const status = req.query.status === 'all' ? null : String(req.query.status ?? 'open');
  const rows = db.prepare(`
    SELECT r.id, r.target_account_id, r.target_character_name, r.reason, r.status, r.admin_note, r.created_at, r.resolved_at,
      (SELECT name FROM characters WHERE id = r.reporter_character_id) AS reporter
    FROM reports r WHERE (@status IS NULL OR r.status = @status) ORDER BY r.created_at DESC LIMIT 300`).all({ status }) as Record<string, unknown>[];
  res.json({
    reports: rows.map(r => ({
      id: r.id, reporter: r.reporter ?? '(deleted)', target: r.target_character_name, targetAccountId: r.target_account_id, reason: r.reason,
      status: r.status, note: r.admin_note, createdAt: r.created_at, resolvedAt: r.resolved_at,
    })),
  });
}));

adminRouter.post('/reports/:id/resolve', h((req, res) => {
  const status = req.body?.status === 'dismissed' ? 'dismissed' : 'resolved';
  const note = String(req.body?.note ?? '').trim().slice(0, 500) || null;
  const done = db.prepare("UPDATE reports SET status = ?, admin_note = ?, resolved_at = datetime('now') WHERE id = ?").run(status, note, req.params.id).changes;
  if (!done) { bad(res, 'No such report.', 404); return; }
  audit('report_resolved', { id: req.params.id, status });
  res.json({ ok: true });
}));

adminRouter.get('/discards', h((_req, res) => {
  const rows = db.prepare('SELECT * FROM discard_log ORDER BY at DESC LIMIT 200').all() as Record<string, unknown>[];
  res.json({
    discards: rows.map(r => ({
      id: r.id, at: r.at, character: r.character_name, characterId: r.character_id,
      item: world.items.get(r.def_id as string)?.name ?? r.def_id, defId: r.def_id, qty: r.qty,
      room: world.rooms.get(r.room_id as string)?.title ?? r.room_id, restoredAt: r.restored_at,
    })),
  });
}));

adminRouter.post('/discards/:id/restore', h((req, res) => {
  const row = db.prepare('SELECT * FROM discard_log WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!row) { bad(res, 'No such entry.', 404); return; }
  if (row.restored_at) { bad(res, 'That has already been restored.'); return; }
  if (!world.items.has(row.def_id as string)) { bad(res, 'That kind of item no longer exists.'); return; }
  const owner = db.prepare('SELECT id, name FROM characters WHERE id = ?').get(row.character_id) as { id: string; name: string } | undefined;
  if (!owner) { bad(res, 'That character no longer exists.', 404); return; }
  // Into the character's bank strongbox, where it waits safely whether they are in the game or not.
  const vault = items.vaultOf(owner.id);
  let state: items.InstState = {};
  try { state = JSON.parse(String(row.state ?? '{}')) as items.InstState; } catch { /* a fresh state will do */ }
  items.createItem(row.def_id as string, Number(row.qty) || 1, { container: vault.id }, state);
  db.prepare('UPDATE discard_log SET restored_at = ? WHERE id = ?').run(Date.now(), row.id);
  audit('discard_restored', { id: row.id, character: owner.name, item: row.def_id, qty: row.qty });
  const online = [...players.values()].find(pl => pl.id === owner.id);
  if (online) online.send('system', '*Something you had cast away has been returned to your bank strongbox.*');
  res.json({ ok: true });
}));

adminRouter.get('/chat', h((req, res) => {
  const channel = String(req.query.channel ?? '').trim().slice(0, 20) || null;
  const q = like(req.query.q);
  const rows = db.prepare(`
    SELECT id, channel, character_name, message, room_id, timestamp FROM chat_log
    WHERE (@channel IS NULL OR channel = @channel) AND (@q IS NULL OR message LIKE @q ESCAPE '\\' OR character_name LIKE @q ESCAPE '\\')
    ORDER BY id DESC LIMIT @limit`).all({ channel, q, limit: intParam(req.query.limit, 200, 1, 1000) }) as Record<string, unknown>[];
  res.json({ lines: rows.map(r => ({ id: r.id, channel: r.channel, name: r.character_name, message: r.message, room: r.room_id, at: r.timestamp })) });
}));

adminRouter.get('/audit', h((req, res) => {
  const rows = db.prepare(`
    SELECT l.id, l.action, l.details, l.timestamp, a.email FROM admin_audit_log l LEFT JOIN accounts a ON a.id = l.admin_account_id
    ORDER BY l.id DESC LIMIT ?`).all(intParam(req.query.limit, 200, 1, 1000)) as Record<string, unknown>[];
  res.json({ entries: rows.map(r => ({ id: r.id, action: r.action, details: r.details, at: r.timestamp, by: r.email ?? 'admin page' })) });
}));

adminRouter.post('/announce', h((req, res) => {
  const text = String(req.body?.text ?? '').replace(/[\u0000-\u001f\u007f*_`]/g, ' ').trim().slice(0, 400);
  if (text.length < 3) { bad(res, 'Write the announcement first.'); return; }
  toAll('system', `**Announcement:** ${text}`);
  audit('announce', { text });
  res.json({ ok: true, heardBy: players.size });
}));

// ─────────────────────────────── The world's definitions ───────────────────────────────

function kindOf(raw: string): PackKind | null {
  return (PACK_KINDS as readonly string[]).includes(raw) ? raw as PackKind : null;
}

function labelOf(def: Record<string, unknown>): string {
  return String(def.name ?? def.title ?? def.text ?? def.id).slice(0, 80);
}

function groupOf(kind: PackKind, def: Record<string, unknown>): string {
  switch (kind) {
    case 'rooms': return String(def.region ?? '');
    case 'npcs': { const room = world.rooms.get(String(def.room)); return room?.region ?? ''; }
    case 'items': return String(def.type ?? '');
    case 'quests': case 'skills': case 'recipes': return String(def.category ?? '');
    case 'creatures': return `level ${String(def.level ?? '?')}`;
    case 'events': return String(def.kind ?? '');
    default: return '';
  }
}

adminRouter.get('/world', h((_req, res) => {
  const report = validateWorld(world);
  res.json({
    kinds: PACK_KINDS.map(k => ({ kind: k, count: (world[k] as Map<string, unknown>).size })),
    errors: report.errors.slice(0, 200), warnings: report.warnings.slice(0, 300),
    errorCount: report.errors.length, warningCount: report.warnings.length,
    overrides: listOverrides().map(o => ({ kind: o.kind, id: o.id, source: o.source, deleted: !!o.deleted, updatedAt: o.updated_at })),
  });
}));

adminRouter.get('/world/:kind', h((req, res) => {
  const kind = kindOf(req.params.kind);
  if (!kind) { bad(res, 'Unknown kind of definition.', 404); return; }
  const overridden = new Map(listOverrides().filter(o => o.kind === kind).map(o => [o.id, o]));
  const defs = [...(world[kind] as unknown as Map<string, Record<string, unknown>>).values()].map(def => ({
    id: String(def.id), label: labelOf(def), group: groupOf(kind, def), source: overridden.get(String(def.id))?.source ?? null,
  }));
  const removed = [...overridden.values()].filter(o => o.deleted).map(o => ({ id: o.id, label: '(removed)', group: '', source: o.source, removed: true }));
  defs.sort((a, b) => a.group.localeCompare(b.group) || a.id.localeCompare(b.id));
  res.json({ kind, defs: [...defs, ...removed] });
}));

adminRouter.get('/world/:kind/:id', h((req, res) => {
  const kind = kindOf(req.params.kind);
  if (!kind) { bad(res, 'Unknown kind of definition.', 404); return; }
  const def = (world[kind] as Map<string, unknown>).get(req.params.id);
  const base = builtinDef(kind, req.params.id);
  if (!def && !base) { bad(res, 'No such definition.', 404); return; }
  const override = listOverrides().find(o => o.kind === kind && o.id === req.params.id);
  res.json({ kind, id: req.params.id, def: def ?? null, builtin: base ?? null, source: override?.source ?? null, removed: !!override?.deleted });
}));

interface OverrideRow { kind: string; id: string; data: string; source: string; deleted: number; updated_at: number }

/**
 * Make a change to the overrides, reload, and keep it only if it introduces no new validation errors.
 * Returns the new problems (empty when the change was kept).
 */
function tryWorldChange(kind: PackKind, id: string, change: () => void): string[] {
  const before = new Set(validateWorld(world).errors);
  const prev = db.prepare('SELECT * FROM world_overrides WHERE kind = ? AND id = ?').get(kind, id) as OverrideRow | undefined;
  let fresh: string[];
  try {
    change();
    fresh = reloadDefinitions().errors.filter(e => !before.has(e));
  } catch (e) {
    fresh = [`the definition could not be loaded (${e instanceof Error ? e.message : 'unknown error'})`];
  }
  if (!fresh.length) return [];
  db.prepare('DELETE FROM world_overrides WHERE kind = ? AND id = ?').run(kind, id);
  if (prev) {
    db.prepare('INSERT INTO world_overrides (kind, id, data, source, deleted, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(prev.kind, prev.id, prev.data, prev.source, prev.deleted, prev.updated_at);
  }
  reloadDefinitions();
  return fresh;
}

/** Things that live state depends on and that validation of the definitions alone would not notice. */
function removalProblem(kind: PackKind, id: string): string | null {
  if (kind === 'items') {
    let n = 0;
    for (const inst of items.allInstances()) if (inst.defId === id) n++;
    if (n) return `${n} of these exist in the world (carried, stored or lying about). Edit the item instead of removing it.`;
  }
  if (kind === 'rooms') {
    if (id === world.startRoom) return 'This is the room where new characters begin.';
    if ([...players.values()].some(p => p.roomId === id)) return 'Someone is standing in that room right now.';
  }
  if (kind === 'skills' && count('SELECT COUNT(*) AS n FROM character_skills WHERE skill_id = ? AND rank > 0', id)) return 'Characters have ranks in this skill.';
  return null;
}

adminRouter.put('/world/:kind/:id', h((req, res) => {
  const kind = kindOf(req.params.kind);
  const id = req.params.id;
  if (!kind) { bad(res, 'Unknown kind of definition.', 404); return; }
  if (!/^[a-z0-9_]{2,64}$/.test(id)) { bad(res, 'Ids are lower_snake_case: letters, digits and underscores (2–64 characters).'); return; }
  const def = req.body?.def;
  if (typeof def !== 'object' || def === null || Array.isArray(def)) { bad(res, 'Send the definition as a JSON object.'); return; }
  if (JSON.stringify(def).length > 200_000) { bad(res, 'That definition is too large.'); return; }
  (def as { id: string }).id = id;
  const created = !(world[kind] as Map<string, unknown>).has(id);
  const problems = tryWorldChange(kind, id, () => saveOverride(kind, id, def, 'admin'));
  if (problems.length) { bad(res, 'That change would break the world, so it was not applied.', 400, { problems: problems.slice(0, 30) }); return; }
  audit(created ? 'world_def_created' : 'world_def_edited', { kind, id });
  res.json({ ok: true, created });
}));

adminRouter.delete('/world/:kind/:id', h((req, res) => {
  const kind = kindOf(req.params.kind);
  const id = req.params.id;
  if (!kind) { bad(res, 'Unknown kind of definition.', 404); return; }
  if (!(world[kind] as Map<string, unknown>).has(id)) { bad(res, 'No such definition.', 404); return; }
  const blocker = removalProblem(kind, id);
  if (blocker) { bad(res, blocker, 409); return; }
  const shipped = builtinDef(kind, id) !== undefined;
  const problems = tryWorldChange(kind, id, () => { if (shipped) deleteDef(kind, id, 'admin'); else revertOverride(kind, id); });
  if (problems.length) { bad(res, 'Other definitions still depend on this one, so it was not removed.', 400, { problems: problems.slice(0, 30) }); return; }
  audit('world_def_removed', { kind, id });
  res.json({ ok: true });
}));

/** Throw away an edit (or a removal) and go back to the definition that ships with the game. */
adminRouter.post('/world/:kind/:id/revert', h((req, res) => {
  const kind = kindOf(req.params.kind);
  const id = req.params.id;
  if (!kind) { bad(res, 'Unknown kind of definition.', 404); return; }
  if (!listOverrides().some(o => o.kind === kind && o.id === id)) { bad(res, 'That definition has not been changed.', 404); return; }
  if (builtinDef(kind, id) === undefined) {
    const blocker = removalProblem(kind, id);
    if (blocker) { bad(res, blocker, 409); return; }
  }
  const problems = tryWorldChange(kind, id, () => revertOverride(kind, id));
  if (problems.length) { bad(res, 'Other definitions depend on this edit, so it was not reverted.', 400, { problems: problems.slice(0, 30) }); return; }
  audit('world_def_reverted', { kind, id });
  res.json({ ok: true });
}));

// ─────────────────────────────── Events and the living world ───────────────────────────────

adminRouter.get('/events', h((_req, res) => {
  const now = Date.now();
  res.json({
    paused: events.eventsPaused(),
    active: events.activeEvents().map(a => ({
      rowId: a.row.id, id: a.def.id, name: a.def.name, kind: a.def.kind, minutesLeft: Math.max(0, Math.round((a.row.ends_at - now) / 60000)),
      scores: (db.prepare('SELECT character_name, score, detail FROM event_scores WHERE event_id = ? AND score > 0 ORDER BY score DESC LIMIT 5').all(a.row.id) as
        { character_name: string; score: number; detail: string | null }[]).map(s => ({ name: s.character_name, score: s.score, detail: s.detail })),
    })),
    upcoming: events.upcomingEvents(8).map(u => ({ id: u.def.id, name: u.def.name, inGameHours: Math.round(u.inGameHours * 10) / 10 })),
    defs: [...world.events.values()].map(e => ({ id: e.id, name: e.name, kind: e.kind, scheduled: !!e.schedule, director: !!e.director, hours: e.schedule?.hours ?? 6 })),
  });
}));

adminRouter.post('/events/paused', h((req, res) => {
  const on = !!req.body?.paused;
  events.setEventsPaused(on);
  if (on) events.tickEvents(); // winds up whatever is running now
  audit(on ? 'events_paused' : 'events_resumed', {});
  res.json({ ok: true, paused: on });
}));

adminRouter.post('/events/start', h((req, res) => {
  const id = String(req.body?.id ?? '');
  if (!world.events.has(id)) { bad(res, 'No such event.', 404); return; }
  if (events.isEventActive(id)) { bad(res, 'That event is already running.', 409); return; }
  const hours = req.body?.hours === undefined ? undefined : Math.max(0.5, Math.min(72, Number(req.body.hours) || 6));
  const started = events.startEvent(id, hours, `admin:${Date.now()}`);
  if (!started) { bad(res, 'The event could not be started.'); return; }
  audit('event_started', { id, hours: hours ?? null });
  res.json({ ok: true });
}));

adminRouter.post('/events/:rowId/end', h((req, res) => {
  const rowId = intParam(req.params.rowId, -1, -1, Number.MAX_SAFE_INTEGER);
  const ev = events.activeEvents().find(a => a.row.id === rowId);
  if (!ev) { bad(res, 'That event is not running.', 404); return; }
  events.endEvent(ev);
  audit('event_ended', { id: ev.def.id });
  res.json({ ok: true });
}));

adminRouter.get('/living', h((_req, res) => {
  const now = Date.now();
  res.json({
    summary: events.worldSummary(),
    rumors: (db.prepare('SELECT id, text, source, expires_at FROM rumors WHERE expires_at > ? ORDER BY id DESC LIMIT 40').all(now) as
      { id: number; text: string; source: string; expires_at: number }[]).map(r => ({ id: r.id, text: r.text, source: r.source, minutesLeft: Math.round((r.expires_at - now) / 60000) })),
    market: getWorldState<Record<string, Record<string, number>>>('market', {}),
    bounties: events.activeBounties().map(q => ({ id: q.id, name: q.name, desc: q.desc, minutesLeft: Math.round(events.bountyTimeLeft(q.id) / 60) })),
    chronicle: getWorldState<string[]>('chronicle', []).slice(-20).reverse(),
    directorLog: getWorldState<{ at: number; applied: string[]; summary: string }[]>('director_log', []).slice(-15).reverse(),
    directorMinutes: Number(getWorldState<number>('director_minutes', 12)),
    deeds: ch.recentDeeds(30),
    worldFlags: allWorldFlags(),
  });
}));

adminRouter.post('/rumors', h((req, res) => {
  const text = String(req.body?.text ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 240);
  if (text.length < 8) { bad(res, 'Write the rumour first.'); return; }
  events.addRumor(text, 'admin', Math.max(1, Math.min(240, Number(req.body?.hours) || 36)));
  audit('rumor_added', { text });
  res.json({ ok: true });
}));

adminRouter.delete('/rumors/:id', h((req, res) => {
  db.prepare('DELETE FROM rumors WHERE id = ?').run(intParam(req.params.id, -1, -1, Number.MAX_SAFE_INTEGER));
  audit('rumor_removed', { id: req.params.id });
  res.json({ ok: true });
}));

adminRouter.post('/director', h(async (req, res) => {
  if (req.body?.minutes !== undefined) {
    const minutes = Math.max(3, Math.min(240, Math.round(Number(req.body.minutes) || 12)));
    setWorldState('director_minutes', minutes);
    audit('director_pace', { minutes });
  }
  if (req.body?.beat) {
    // Use the model if one is ready; otherwise fall back on the built-in director.
    let by = 'ai';
    const done = await ai.directorBeat().catch(() => false);
    if (!done) { events.proceduralBeat(); by = 'built-in'; }
    audit('director_beat', { by });
    res.json({ ok: true, by });
    return;
  }
  res.json({ ok: true });
}));

// ─────────────────────────────── AI settings ───────────────────────────────

adminRouter.get('/ai', h((_req, res) => {
  res.json({ settings: ai.aiSettings() });
}));

adminRouter.put('/ai', h((req, res) => {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const patch: ai.AiSettingsPatch = {};
  if (typeof b.provider === 'string') patch.provider = b.provider;
  if (typeof b.apiKey === 'string') patch.apiKey = b.apiKey;
  if (b.clearKey === true) patch.clearKey = true;
  if (typeof b.model === 'string') patch.model = b.model;
  if (typeof b.baseUrl === 'string') patch.baseUrl = b.baseUrl;
  if (typeof b.npcChat === 'boolean') patch.npcChat = b.npcChat;
  if (typeof b.director === 'boolean') patch.director = b.director;
  if (typeof b.dailyCap === 'number') patch.dailyCap = b.dailyCap;
  if (typeof b.playerHourlyCap === 'number') patch.playerHourlyCap = b.playerHourlyCap;
  const err = ai.updateAiSettings(patch);
  if (err) { bad(res, err); return; }
  // The key itself is never written to the log, and never sent back.
  audit('ai_settings', { ...patch, apiKey: patch.apiKey ? '(set)' : undefined });
  res.json({ settings: ai.aiSettings() });
}));

adminRouter.get('/ai/models', h(async (_req, res) => {
  res.json(await ai.availableModels());
}));

adminRouter.post('/ai/test', h(async (req, res) => {
  const wait = throttle(`ai-test:${clientIp(req)}`, 10, 5 * 60_000);
  if (wait) { bad(res, 'Too many tests in a row. Wait a few minutes.', 429); return; }
  res.json(await ai.testAi());
}));

// ─────────────────────────────── Housekeeping ───────────────────────────────

adminRouter.post('/backup', h((_req, res) => {
  const file = backupDatabase('manual');
  if (!file) { bad(res, 'There is no database file to copy.'); return; }
  audit('backup', { file });
  res.json({ ok: true, file });
}));
