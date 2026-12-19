import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Router, type NextFunction, type Request, type RequestHandler, type Response } from 'express';
import { v4 as uuid } from 'uuid';
import {
  clearThrottle, clientIp, createSession, destroySession, destroySessionsFor, emailError, hashPassword, passwordError,
  requireAccount, throttle, throttled, verifyPassword, type AccountRow, type AuthedRequest,
} from '../auth';
import { config } from '../config';
import db from '../db';
import * as ch from '../engine/character';
import { players } from '../engine/state';
import { createInvite, findInvite, inviterName, playerInvites, redeemInvite, withdrawInvite } from '../invites';
import { reloadStructures } from '../engine/vocations';
import { world } from '../engine/world';
import { dropCharacter } from '../net';

/** The player-facing HTTP API: signing in, invitations, and managing characters. */

export const apiRouter = Router();

type Handler = (req: AuthedRequest, res: Response) => unknown | Promise<unknown>;

/** Express 4 does not catch rejected promises; this hands them to the error handler instead of leaving the request hanging. */
function h(fn: Handler): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve().then(() => fn(req as AuthedRequest, res)).catch(next);
  };
}

/** Compared against when the account does not exist, so that timing does not reveal which e-mails are registered. */
const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(16).toString('hex'), 10);

interface CharacterSummary { id: string; name: string; level: number; background: string; title: string | null; place: string; online: boolean }

function characterList(accountId: string): CharacterSummary[] {
  const rows = db.prepare('SELECT id, name, level, background, title, room_id FROM characters WHERE account_id = ? ORDER BY last_active DESC, created_at')
    .all(accountId) as { id: string; name: string; level: number; background: string; title: string | null; room_id: string | null }[];
  const names = Object.fromEntries(ch.listBackgrounds().map(b => [b.id, b.name]));
  return rows.map(r => {
    const live = players.get(r.id);
    const room = world.rooms.get(live?.roomId ?? r.room_id ?? world.startRoom);
    return {
      id: r.id, name: r.name, level: live?.level ?? r.level, background: names[r.background] ?? r.background, title: r.title,
      place: room ? `${room.title}, ${world.regions.get(room.region)?.name ?? ''}`.replace(/, $/, '') : '', online: !!live,
    };
  });
}

/** What a signed-in player's own pages are told about their account. */
function accountView(account: AccountRow): {
  email: string; isAdmin: boolean; since: string | null; characters: CharacterSummary[]; maxCharacters: number;
} {
  // SQLite keeps UTC as "YYYY-MM-DD HH:MM:SS"; the page is given a proper timestamp, or nothing if the old row holds none.
  const made = new Date(`${String(account.created_at ?? '').replace(' ', 'T')}Z`);
  return {
    email: account.email, isAdmin: !!account.is_admin, since: Number.isNaN(made.getTime()) ? null : made.toISOString(),
    characters: characterList(account.id), maxCharacters: ch.MAX_CHARACTERS,
  };
}

function signIn(res: Response, account: AccountRow): void {
  db.prepare("UPDATE accounts SET last_login = datetime('now') WHERE id = ?").run(account.id);
  res.json({ token: createSession(account.id, 'player'), ...accountView(account) });
}

function tooMany(res: Response, seconds: number): void {
  res.status(429).json({ error: `Too many attempts. Try again in ${Math.max(1, Math.ceil(seconds / 60))} minute(s).` });
}

apiRouter.get('/meta', h((_req, res) => {
  res.json({
    name: 'Ceylon 1802',
    openRegistration: config.openRegistration,
    playerInvites: config.inviteLimit > 0,
    online: players.size,
    backgrounds: ch.listBackgrounds().map(b => ({ id: b.id, name: b.name, desc: b.desc })),
    world: { regions: world.regions.size, rooms: world.rooms.size },
  });
}));

apiRouter.post('/login', h(async (req, res) => {
  const email = String(req.body?.email ?? '').toLowerCase().trim();
  const password = req.body?.password;
  if (!email || typeof password !== 'string' || !password) { res.status(400).json({ error: 'E-mail and password are required.' }); return; }
  const wait = throttle(`login-ip:${clientIp(req)}`, 20) || throttle(`login:${email}`, 8);
  if (wait) { tooMany(res, wait); return; }
  const account = db.prepare('SELECT * FROM accounts WHERE email = ?').get(email) as AccountRow | undefined;
  const ok = await verifyPassword(password, account?.password_hash ?? DUMMY_HASH);
  if (!account || !ok) { res.status(401).json({ error: 'Wrong e-mail or password.' }); return; }
  if (account.blocked) {
    res.status(403).json({ error: `This account has been blocked.${account.blocked_reason ? ` Reason: ${account.blocked_reason}` : ''}` });
    return;
  }
  clearThrottle(`login:${email}`);
  signIn(res, account);
}));

apiRouter.post('/logout', requireAccount, h((req, res) => {
  destroySession(req.token);
  res.json({ ok: true });
}));

apiRouter.get('/me', requireAccount, h((req, res) => {
  res.json(accountView(req.account as AccountRow));
}));

apiRouter.post('/register', h(async (req, res) => {
  if (!config.openRegistration) { res.status(403).json({ error: 'Registration is by invitation only.' }); return; }
  const email = String(req.body?.email ?? '').toLowerCase().trim();
  const password = req.body?.password;
  const err = emailError(email) ?? passwordError(password);
  if (err) { res.status(400).json({ error: err }); return; }
  const wait = throttle(`register:${clientIp(req)}`, 5, 60 * 60_000);
  if (wait) { tooMany(res, wait); return; }
  if (db.prepare('SELECT 1 FROM accounts WHERE email = ?').get(email)) { res.status(409).json({ error: 'An account with that e-mail already exists.' }); return; }
  const id = uuid();
  db.prepare('INSERT INTO accounts (id, email, password_hash) VALUES (?, ?, ?)').run(id, email, await hashPassword(password as string));
  signIn(res, db.prepare('SELECT * FROM accounts WHERE id = ?').get(id) as AccountRow);
}));

// ── Invitations ──
//
// A code makes one account, once. A keeper's may be tied to one e-mail address; a player's is a
// link for whoever they give it to, and that person chooses the address they sign in with.

const BAD_INVITE = 'This invitation is not valid, has been used, or has expired.';
const TOO_MANY = 'Too many attempts. Try again in a few minutes.';
/**
 * Wrong codes and refused attempts are counted against the address they come from. A good
 * code, used well, costs nothing, so a crowd of newcomers arriving together is never held up.
 */
const INVITE_MISSES = 20;

apiRouter.get('/invite/:token', h((req, res) => {
  const key = `invite:${clientIp(req)}`;
  if (throttled(key, INVITE_MISSES)) { res.status(429).json({ error: TOO_MANY }); return; }
  const invite = findInvite(req.params.token);
  if (!invite) { throttle(key, INVITE_MISSES); res.status(404).json({ error: BAD_INVITE }); return; }
  res.json({ email: invite.email || null, invitedBy: inviterName(invite), fromKeeper: !invite.inviter_account });
}));

apiRouter.post('/invite/accept', h(async (req, res) => {
  const key = `invite:${clientIp(req)}`;
  if (throttled(key, INVITE_MISSES)) { res.status(429).json({ error: TOO_MANY }); return; }
  const refuse = (status: number, error: string): void => { throttle(key, INVITE_MISSES); res.status(status).json({ error }); };
  const invite = findInvite(req.body?.token);
  if (!invite) { refuse(404, BAD_INVITE); return; }
  const email = (invite.email || String(req.body?.email ?? '')).toLowerCase().trim();
  const err = emailError(email) ?? passwordError(req.body?.password);
  if (err) { refuse(400, err); return; }
  const taken = 'An account with this e-mail already exists. Sign in instead.';
  if (db.prepare('SELECT 1 FROM accounts WHERE email = ?').get(email)) { refuse(409, taken); return; }
  const id = uuid();
  const outcome = redeemInvite(invite, id, email, await hashPassword(req.body.password as string));
  if (outcome === 'spent') { refuse(404, BAD_INVITE); return; }
  if (outcome === 'taken') { refuse(409, taken); return; }
  if (invite.inviter_account) {
    for (const p of players.values()) {
      if (p.accountId === invite.inviter_account) p.send('system', 'Word reaches you from the landing: **someone has taken up one of your invitations**, and a new traveller is making ready to come ashore.');
    }
  }
  signIn(res, db.prepare('SELECT * FROM accounts WHERE id = ?').get(id) as AccountRow);
}));

/** A player's own invitations: the links still waiting, and the friends who have come. */
apiRouter.get('/invites', requireAccount, h((req, res) => {
  res.json(playerInvites((req.account as AccountRow).id, req));
}));

apiRouter.post('/invites', requireAccount, h((req, res) => {
  const account = req.account as AccountRow;
  if (config.inviteLimit <= 0) { res.status(403).json({ error: 'On this island only the keepers send invitations. Ask them for one.' }); return; }
  const before = playerInvites(account.id, req);
  if (before.waiting >= before.limit) {
    res.status(409).json({ error: `You already have ${before.limit} invitation${before.limit === 1 ? '' : 's'} waiting to be used. Withdraw one, or wait for a friend to take theirs up.` });
    return;
  }
  const wait = throttle(`invite-make:${account.id}`, 20, 60 * 60_000);
  if (wait) { tooMany(res, wait); return; }
  const made = createInvite('', account.id);
  res.json({ made: made.id, ...playerInvites(account.id, req) });
}));

apiRouter.delete('/invites/:id', requireAccount, h((req, res) => {
  const account = req.account as AccountRow;
  if (!withdrawInvite(account.id, req.params.id)) { res.status(404).json({ error: 'No such invitation is waiting.' }); return; }
  res.json(playerInvites(account.id, req));
}));

// ── Characters ──

apiRouter.post('/characters', requireAccount, h((req, res) => {
  const account = req.account as AccountRow;
  const result = ch.createCharacter(account.id, String(req.body?.name ?? ''), String(req.body?.background ?? ''),
    req.body?.handed === 'left' ? 'left' : 'right');
  if (result.error || !result.id) { res.status(400).json({ error: result.error ?? 'Could not create that character.' }); return; }
  res.json({ id: result.id, characters: characterList(account.id) });
}));

apiRouter.delete('/characters/:id', requireAccount, h((req, res) => {
  const account = req.account as AccountRow;
  const row = db.prepare('SELECT id, name FROM characters WHERE id = ? AND account_id = ?').get(req.params.id, account.id) as { id: string; name: string } | undefined;
  if (!row) { res.status(404).json({ error: 'No such character.' }); return; }
  if (String(req.body?.confirm ?? '').trim().toLowerCase() !== row.name.toLowerCase()) {
    res.status(400).json({ error: "Type the character's name to confirm." });
    return;
  }
  dropCharacter(row.id, 'This character has been deleted.');
  ch.deleteCharacter(row.id);
  reloadStructures();
  res.json({ characters: characterList(account.id) });
}));

apiRouter.post('/password', requireAccount, h(async (req, res) => {
  const account = req.account as AccountRow;
  const wait = throttle(`password:${account.id}`, 6);
  if (wait) { tooMany(res, wait); return; }
  if (!(await verifyPassword(String(req.body?.current ?? ''), account.password_hash))) { res.status(403).json({ error: 'Your current password is not right.' }); return; }
  const err = passwordError(req.body?.next);
  if (err) { res.status(400).json({ error: err }); return; }
  db.prepare('UPDATE accounts SET password_hash = ? WHERE id = ?').run(await hashPassword(req.body.next as string), account.id);
  // Every other device is signed out; this one gets a fresh session.
  destroySessionsFor(account.id);
  res.json({ ok: true, token: createSession(account.id, 'player') });
}));
