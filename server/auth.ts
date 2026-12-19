import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { config } from './config';
import db, { audit, deleteSetting, getSetting, setSetting } from './db';

/**
 * Accounts, sessions and the keeper (admin) password.
 *
 * A login yields a random bearer token. Only its SHA-256 hash is stored, so a copy of the
 * database does not hand out live sessions. Player and admin sessions are separate kinds.
 */

export interface AccountRow {
  id: string; email: string; password_hash: string; created_at: string; last_login: string | null;
  is_admin: number; parental_controls: string; blocked: number; blocked_reason: string | null;
}

type Kind = 'player' | 'admin';

const BCRYPT_ROUNDS = 10;
/** Passwords that were published in earlier versions of this repository and must never be accepted. */
const PUBLISHED_DEFAULTS = ['Test123', 'ceylon1802'];

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function passwordError(pw: unknown): string | null {
  if (typeof pw !== 'string' || pw.length < 8) return 'Passwords must be at least 8 characters long.';
  if (pw.length > 200) return 'That password is too long.';
  if (PUBLISHED_DEFAULTS.includes(pw)) return 'That password is not allowed. Choose another.';
  return null;
}

export function emailError(email: unknown): string | null {
  if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid e-mail address.';
  return null;
}

export function hashPassword(pw: string): Promise<string> {
  return bcrypt.hash(pw, BCRYPT_ROUNDS);
}

export function verifyPassword(pw: string, hash: string): Promise<boolean> {
  return bcrypt.compare(pw, hash).catch(() => false);
}

// ─────────────────────────────── Sessions ───────────────────────────────

export function createSession(accountId: string | null, kind: Kind): string {
  const token = crypto.randomBytes(32).toString('base64url');
  const now = Date.now();
  const life = kind === 'admin' ? config.adminSessionHours * 3600_000 : config.sessionDays * 86_400_000;
  db.prepare('INSERT INTO sessions (token_hash, account_id, kind, created_at, expires_at) VALUES (?, ?, ?, ?, ?)')
    .run(hashToken(token), accountId, kind, now, now + life);
  return token;
}

function sessionRow(token: unknown, kind: Kind): { account_id: string | null } | null {
  if (typeof token !== 'string' || token.length < 20 || token.length > 200) return null;
  const row = db.prepare('SELECT account_id, expires_at FROM sessions WHERE token_hash = ? AND kind = ?').get(hashToken(token), kind) as
    { account_id: string | null; expires_at: number } | undefined;
  if (!row || row.expires_at < Date.now()) return null;
  return row;
}

/** The account a player token belongs to, or null if the token is unknown, expired, or the account is blocked. */
export function accountForToken(token: unknown): AccountRow | null {
  const row = sessionRow(token, 'player');
  if (!row || !row.account_id) return null;
  const account = db.prepare('SELECT * FROM accounts WHERE id = ?').get(row.account_id) as AccountRow | undefined;
  if (!account || account.blocked) return null;
  return account;
}

export function isAdminToken(token: unknown): boolean {
  return !!sessionRow(token, 'admin');
}

export function destroySession(token: unknown): void {
  if (typeof token === 'string') db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
}

export function destroySessionsFor(accountId: string): void {
  db.prepare("DELETE FROM sessions WHERE account_id = ? AND kind = 'player'").run(accountId);
}

export function destroyAdminSessions(): void {
  db.prepare("DELETE FROM sessions WHERE kind = 'admin'").run();
}

export function purgeExpiredSessions(): void {
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
}

function bearer(req: Request): string | null {
  const h = req.headers.authorization;
  if (typeof h === 'string' && h.startsWith('Bearer ')) return h.slice(7).trim();
  return null;
}

export interface AuthedRequest extends Request { account?: AccountRow; token?: string }

export function requireAccount(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = bearer(req);
  const account = accountForToken(token);
  if (!account || !token) { res.status(401).json({ error: 'Please sign in again.' }); return; }
  req.account = account;
  req.token = token;
  next();
}

export function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = bearer(req) ?? (typeof req.headers['x-admin-token'] === 'string' ? req.headers['x-admin-token'] : null);
  if (!token || !isAdminToken(token)) { res.status(401).json({ error: 'Keeper sign-in required.' }); return; }
  req.token = token;
  next();
}

// ─────────────────────────────── Attempt limiting ───────────────────────────────

const attempts = new Map<string, number[]>();

/** Seconds the caller must wait before another attempt, or 0 if they may try now. Records the attempt. */
export function throttle(key: string, max = 8, windowMs = 10 * 60_000): number {
  const now = Date.now();
  const list = (attempts.get(key) ?? []).filter(t => now - t < windowMs);
  if (list.length >= max) {
    attempts.set(key, list);
    return Math.ceil((windowMs - (now - list[0])) / 1000);
  }
  list.push(now);
  attempts.set(key, list);
  if (attempts.size > 5000) {
    for (const [k, v] of attempts) if (!v.some(t => now - t < windowMs)) attempts.delete(k);
  }
  return 0;
}

/** Seconds the caller must wait, without recording an attempt: for limits that count only the failures. */
export function throttled(key: string, max = 8, windowMs = 10 * 60_000): number {
  const now = Date.now();
  const list = (attempts.get(key) ?? []).filter(t => now - t < windowMs);
  return list.length >= max ? Math.ceil((windowMs - (now - list[0])) / 1000) : 0;
}

export function clearThrottle(key: string): void {
  attempts.delete(key);
}

export function clientIp(req: Request): string {
  return req.ip ?? req.socket.remoteAddress ?? 'unknown';
}

// ─────────────────────────────── The keeper password ───────────────────────────────

const ADMIN_HASH = 'admin_password_hash';

function isPublishedDefault(hash: string): boolean {
  return PUBLISHED_DEFAULTS.some(pw => { try { return bcrypt.compareSync(pw, hash); } catch { return false; } });
}

/**
 * Make sure the admin page has a password that is not a published default.
 * On first run (or when an old default is found) the password comes from ADMIN_PASSWORD,
 * or a random one is generated and printed to the console once.
 */
export function ensureAdminPassword(force = false): void {
  deleteSetting('admin_token'); // single shared token used by version 1
  const stored = getSetting(ADMIN_HASH);
  const compromised = !!stored && isPublishedDefault(stored);
  if (stored && !compromised && !force) return;

  let password = config.adminPassword;
  if (password && passwordError(password)) {
    console.warn('[auth] ADMIN_PASSWORD is too short or not allowed; generating a random keeper password instead.');
    password = '';
  }
  const generated = !password;
  if (!password) password = crypto.randomBytes(12).toString('base64url');
  setSetting(ADMIN_HASH, bcrypt.hashSync(password, BCRYPT_ROUNDS));
  destroyAdminSessions();
  audit('admin_password_set', { reason: compromised ? 'published default replaced' : force ? 'reset requested' : 'first run' });
  if (compromised) console.warn('[auth] The stored keeper password was a default published in the old source code. It has been replaced.');
  if (generated) {
    console.log('────────────────────────────────────────────────────────────');
    console.log(` Keeper (admin page) password: ${password}`);
    console.log(' Shown once. Change it under Settings in the admin page,');
    console.log(' or set ADMIN_PASSWORD and run "npm run seed -- --reset-admin".');
    console.log('────────────────────────────────────────────────────────────');
  } else {
    console.log('[auth] Keeper password set from ADMIN_PASSWORD.');
  }
}

export async function checkAdminPassword(pw: unknown): Promise<boolean> {
  const stored = getSetting(ADMIN_HASH);
  if (!stored || typeof pw !== 'string' || !pw) return false;
  return verifyPassword(pw, stored);
}

export async function setAdminPassword(pw: string): Promise<void> {
  setSetting(ADMIN_HASH, await hashPassword(pw));
}

/**
 * Version 1 seeded a game account with a published password. If it still has that password,
 * lock it: a keeper can set a fresh one from the admin page.
 */
export function lockSeededAccounts(): void {
  const rows = db.prepare("SELECT id, email, password_hash FROM accounts WHERE email LIKE '%@ceylon1802.local'").all() as
    { id: string; email: string; password_hash: string }[];
  for (const r of rows) {
    if (!isPublishedDefault(r.password_hash)) continue;
    db.prepare('UPDATE accounts SET password_hash = ? WHERE id = ?').run(`locked:${crypto.randomBytes(16).toString('hex')}`, r.id);
    destroySessionsFor(r.id);
    audit('account_locked', { accountId: r.id, reason: 'published default password' });
    console.warn('[auth] A seeded account still had its published default password and has been locked. Reset its password from the admin page if you use it.');
  }
}
