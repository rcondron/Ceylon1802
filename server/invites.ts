import crypto from 'crypto';
import type { Request } from 'express';
import { v4 as uuid } from 'uuid';
import { config } from './config';
import db from './db';

/**
 * Invitations: the only way in, unless registration has been thrown open.
 *
 * An invitation is a code that makes one account, once, within a set number of days. A keeper
 * may address one to a single e-mail; a player's is a link for whoever they hand it to. The
 * code is all a newcomer needs, so it is never written to a log.
 */

export interface InviteRow {
  id: string; email: string; token: string; accepted: number; created_at: string;
  inviter_account: string | null; accepted_by: string | null; accepted_at: string | null;
}

const COLUMNS = 'i.id, i.email, i.token, i.accepted, i.created_at, i.inviter_account, i.accepted_by, i.accepted_at';

/** Thirty-two letters and digits that survive being read aloud, typed from a text message, or pasted into a chat (no i, l, o or u, and no punctuation for a messenger to drop from the end of a link). */
const ALPHABET = '0123456789abcdefghjkmnpqrstvwxyz';
const CODE_LENGTH = 24; // 5 bits each: 120 bits

export function newCode(): string {
  let code = '';
  for (const byte of crypto.randomBytes(CODE_LENGTH)) code += ALPHABET[byte & 31];
  return code;
}

/** The address a newcomer opens: on BASE_URL when it is set, otherwise on the address this request came to. */
export function joinLink(code: string, req?: Request): string {
  let base = config.baseUrl;
  if (!base && req) {
    const host = req.get('host');
    if (host && /^[A-Za-z0-9.\-:[\]]+$/.test(host)) base = `${req.protocol}://${host}`;
  }
  if (!base) base = `http://localhost:${config.port}`;
  return `${base.replace(/\/+$/, '')}/join/${encodeURIComponent(code)}`;
}

/** SQLite keeps UTC as "YYYY-MM-DD HH:MM:SS". */
function when(text: string): Date {
  return new Date(`${text.replace(' ', 'T')}Z`);
}

function expiry(row: { created_at: string }): Date {
  return new Date(when(row.created_at).getTime() + config.inviteDays * 86_400_000);
}

/**
 * The invitation a code stands for, if it can still be used: not yet taken up, not out of date,
 * and not made by a player who has since been blocked or removed.
 */
export function findInvite(code: unknown): InviteRow | null {
  if (typeof code !== 'string') return null;
  const given = code.trim();
  if (given.length < 16 || given.length > 128) return null;
  const query = db.prepare(`
    SELECT ${COLUMNS} FROM invites i LEFT JOIN accounts a ON a.id = i.inviter_account
    WHERE i.token = ? AND i.accepted = 0 AND i.created_at >= datetime('now', ?)
      AND (i.inviter_account IS NULL OR (a.id IS NOT NULL AND a.blocked = 0))`);
  const since = `-${config.inviteDays} days`;
  // A code typed by hand may have picked up capitals; the codes made here have none.
  const row = query.get(given, since) ?? (given === given.toLowerCase() ? undefined : query.get(given.toLowerCase(), since));
  return (row as InviteRow | undefined) ?? null;
}

/** How the join page names whoever sent the invitation: by their latest character, never by their e-mail. */
export function inviterName(row: InviteRow): string | null {
  if (!row.inviter_account) return null;
  const c = db.prepare('SELECT name FROM characters WHERE account_id = ? ORDER BY last_active DESC, created_at LIMIT 1')
    .get(row.inviter_account) as { name: string } | undefined;
  return c?.name ?? null;
}

/** email '' makes a link for whoever holds it; inviterAccount null means a keeper made it. */
export function createInvite(email: string, inviterAccount: string | null): InviteRow {
  const id = uuid();
  db.prepare('INSERT INTO invites (id, email, token, inviter_account) VALUES (?, ?, ?, ?)').run(id, email, newCode(), inviterAccount);
  return db.prepare(`SELECT ${COLUMNS} FROM invites i WHERE i.id = ?`).get(id) as InviteRow;
}

class Spent extends Error {}

/**
 * Spend an invitation on a new account, in one step: if two people race for the same link, or
 * for the same e-mail, exactly one of them gets an account and the invitation is used exactly once.
 */
export function redeemInvite(invite: InviteRow, accountId: string, email: string, passwordHash: string): 'ok' | 'spent' | 'taken' {
  try {
    db.transaction(() => {
      const used = db.prepare("UPDATE invites SET accepted = 1, accepted_by = ?, accepted_at = datetime('now') WHERE id = ? AND accepted = 0")
        .run(accountId, invite.id).changes;
      if (used !== 1) throw new Spent();
      db.prepare('INSERT INTO accounts (id, email, password_hash) VALUES (?, ?, ?)').run(accountId, email, passwordHash);
    })();
  } catch (err) {
    if (err instanceof Spent) return 'spent';
    if (err instanceof Error && /UNIQUE constraint failed: accounts\.email/.test(err.message)) return 'taken';
    throw err;
  }
  return 'ok';
}

// ─────────────────────────────── A player's own invitations ───────────────────────────────

export interface InviteView {
  id: string;
  status: 'waiting' | 'joined' | 'expired';
  /** Only while it is waiting: the link to pass on. */
  link: string | null;
  createdAt: string;
  expiresAt: string;
  joinedAt: string | null;
  /** The character the newcomer plays, once they have made one. */
  joinedAs: string | null;
  /** The account this invitation made has since been closed. */
  closed: boolean;
}

export interface InviteSummary {
  /** How many links may be waiting at once; 0 when players may not invite. */
  limit: number;
  days: number;
  waiting: number;
  joined: number;
  canInvite: boolean;
  invites: InviteView[];
}

export function waitingCount(accountId: string): number {
  const row = db.prepare("SELECT COUNT(*) AS n FROM invites WHERE inviter_account = ? AND accepted = 0 AND created_at >= datetime('now', ?)")
    .get(accountId, `-${config.inviteDays} days`) as { n: number };
  return row.n;
}

export function playerInvites(accountId: string, req?: Request): InviteSummary {
  const rows = db.prepare(`
    SELECT ${COLUMNS},
      (SELECT c.name FROM characters c WHERE c.account_id = i.accepted_by ORDER BY c.last_active DESC, c.created_at LIMIT 1) AS joined_as,
      EXISTS (SELECT 1 FROM accounts a WHERE a.id = i.accepted_by) AS still_here
    FROM invites i WHERE i.inviter_account = ? ORDER BY i.created_at DESC, i.rowid DESC LIMIT 200`)
    .all(accountId) as (InviteRow & { joined_as: string | null; still_here: number })[];
  const now = Date.now();
  const invites = rows.map((r): InviteView => {
    const ends = expiry(r);
    const status = r.accepted ? 'joined' : ends.getTime() <= now ? 'expired' : 'waiting';
    return {
      id: r.id, status, link: status === 'waiting' ? joinLink(r.token, req) : null,
      createdAt: when(r.created_at).toISOString(), expiresAt: ends.toISOString(),
      joinedAt: r.accepted_at ? when(r.accepted_at).toISOString() : null, joinedAs: r.accepted ? r.joined_as : null,
      closed: Boolean(r.accepted) && !r.still_here,
    };
  });
  const order = { waiting: 0, joined: 1, expired: 2 };
  invites.sort((a, b) => order[a.status] - order[b.status] || (b.joinedAt ?? b.createdAt).localeCompare(a.joinedAt ?? a.createdAt));
  const waiting = invites.filter(i => i.status === 'waiting').length;
  return {
    limit: config.inviteLimit, days: config.inviteDays, waiting, joined: invites.filter(i => i.status === 'joined').length,
    canInvite: config.inviteLimit > 0 && waiting < config.inviteLimit, invites,
  };
}

/** Withdraw (or clear away) one of a player's own invitations that nobody has used. */
export function withdrawInvite(accountId: string, inviteId: string): boolean {
  return db.prepare('DELETE FROM invites WHERE id = ? AND inviter_account = ? AND accepted = 0').run(inviteId, accountId).changes === 1;
}

/** Invitations nobody used, long past their date, are cleared away. Used ones are kept: they record who brought whom. */
export function purgeStaleInvites(): void {
  db.prepare("DELETE FROM invites WHERE accepted = 0 AND created_at < datetime('now', ?)").run(`-${config.inviteDays + 30} days`);
}
