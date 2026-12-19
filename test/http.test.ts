import './env';

import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import WebSocket from 'ws';
import { createApp } from '../server/app';
import { clearThrottle, ensureAdminPassword } from '../server/auth';
import { config } from '../server/config';
import db from '../server/db';
import { attachGame, shutdownGame } from '../server/net';
import { boot, engineErrors } from './harness';

/**
 * The real HTTP API, keeper API and WebSocket, served in-process on a spare port against the
 * in-memory database: what a browser would do, end to end.
 */

const PASSWORD = 'correct horse battery 1802';
const KEEPER_PASSWORD = process.env.ADMIN_PASSWORD as string;

let server: http.Server;
let base = '';

interface Reply { status: number; json: any; headers: Headers } // eslint-disable-line @typescript-eslint/no-explicit-any

async function call(method: string, path: string, body?: unknown, token?: string): Promise<Reply> {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let json: unknown = null;
  try { json = await res.json(); } catch { /* not JSON */ }
  return { status: res.status, json, headers: res.headers };
}

interface Msg { type: string; content?: string; data?: Record<string, unknown> }

const pause = (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms));

/** One browser tab's worth of game connection. */
class Socket {
  got: Msg[] = [];
  closed = false;
  private lastAt = Date.now();

  private constructor(private ws: WebSocket) {
    ws.on('message', d => {
      this.lastAt = Date.now();
      try { this.got.push(JSON.parse(String(d)) as Msg); } catch { this.got.push({ type: 'raw', content: String(d) }); }
    });
    ws.on('close', () => { this.closed = true; });
    ws.on('error', () => { /* 'close' follows */ });
  }

  static async open(token: string, characterId: string): Promise<Socket> {
    const ws = new WebSocket(`${base.replace('http', 'ws')}/ws`);
    const s = new Socket(ws);
    await new Promise<void>((resolve, reject) => { ws.once('open', () => resolve()); ws.once('error', reject); });
    ws.send(JSON.stringify({ type: 'auth', token, characterId }));
    await s.settle();
    return s;
  }

  /** Wait until nothing has arrived for a moment (or the connection has closed). */
  async settle(quiet = 150): Promise<void> {
    this.lastAt = Date.now();
    while (!this.closed && Date.now() - this.lastAt < quiet) await pause(25);
  }

  /** Type a line; returns the text that came back. */
  async cmd(input: string): Promise<string> {
    const from = this.got.length;
    this.ws.send(JSON.stringify({ type: 'command', input }));
    await this.settle();
    return this.got.slice(from).map(m => m.content ?? '').join('\n');
  }

  text(): string { return this.got.map(m => m.content ?? '').join('\n'); }

  async close(): Promise<void> {
    if (this.closed) return;
    this.ws.close();
    while (!this.closed) await pause(10);
  }
}

/** The limits on sign-ups and sign-ins are real; a test that is not about them starts with a clean slate. */
function forgive(): void {
  for (const key of ['register', 'login-ip', 'admin-login', 'invite']) clearThrottle(`${key}:127.0.0.1`);
}

async function signUp(email: string): Promise<string> {
  forgive();
  const reg = await call('POST', '/api/register', { email, password: PASSWORD });
  assert.equal(reg.status, 200, JSON.stringify(reg.json));
  return reg.json.token as string;
}

async function newCharacter(token: string, name: string, background = 'deckhand'): Promise<string> {
  const made = await call('POST', '/api/characters', { name, background }, token);
  assert.equal(made.status, 200, JSON.stringify(made.json));
  return made.json.id as string;
}

async function keeperToken(): Promise<string> {
  forgive();
  const res = await call('POST', '/api/admin/login', { password: KEEPER_PASSWORD });
  assert.equal(res.status, 200, JSON.stringify(res.json));
  return res.json.token as string;
}

before(async () => {
  boot();
  ensureAdminPassword();
  server = http.createServer(createApp());
  attachGame(server);
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  shutdownGame();
  await new Promise<void>(resolve => { server.close(() => resolve()); server.closeAllConnections(); });
});

test('the client is served with a strict content security policy', async () => {
  const page = await fetch(`${base}/`);
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type') ?? '', /text\/html/);
  const csp = page.headers.get('content-security-policy') ?? '';
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /script-src 'self'/);
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval/);
  assert.equal(page.headers.get('x-frame-options'), 'DENY');
  assert.equal(page.headers.get('x-powered-by'), null);

  const html = await page.text();
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>\s*\S/i, 'inline scripts would be blocked by the policy');
  assert.doesNotMatch(html, /\son[a-z]+\s*=\s*["']/i, 'inline event handlers would be blocked by the policy');

  // An invitation opens the same page however its link is written, old links included.
  for (const path of ['/admin', '/join/some-code-that-does-not-exist', '/join?code=some-code-that-does-not-exist', '/join', '/invite/some-token-that-does-not-exist']) {
    const res = await fetch(base + path);
    assert.equal(res.status, 200, path);
    assert.match(res.headers.get('content-type') ?? '', /text\/html/, path);
    assert.equal(res.headers.get('referrer-policy'), 'no-referrer', 'an address with a code in it is never passed on to another site');
    if (path !== '/admin') assert.match(await res.text(), /src="\/join\.js"/, path);
  }
  const missing = await call('GET', '/api/no-such-thing');
  assert.equal(missing.status, 404);
  assert.equal(typeof missing.json.error, 'string');
});

test('signing up, signing in and keeping characters', async () => {
  const meta = await call('GET', '/api/meta');
  assert.equal(meta.status, 200);
  assert.equal(meta.json.backgrounds.length, 8);
  assert.ok(meta.json.world.rooms > 0);
  assert.equal(meta.headers.get('cache-control'), 'no-store');

  const email = 'first@example.test';
  assert.equal((await call('POST', '/api/register', { email, password: 'short' })).status, 400);
  assert.equal((await call('POST', '/api/register', { email: 'not an address', password: PASSWORD })).status, 400);
  const token = await signUp(email);
  assert.equal((await call('POST', '/api/register', { email, password: PASSWORD })).status, 409, 'an address can only register once');

  assert.equal((await call('GET', '/api/me')).status, 401);
  assert.equal((await call('GET', '/api/me', undefined, 'not-a-token')).status, 401);
  const me = await call('GET', '/api/me', undefined, token);
  assert.equal(me.json.email, email);
  assert.equal(me.json.isAdmin, false);
  assert.deepEqual(me.json.characters, []);
  assert.equal(me.json.maxCharacters, 5, 'the page is told how many characters an account may keep');

  assert.equal((await call('POST', '/api/characters', { name: 'x', background: 'deckhand' }, token)).status, 400);
  assert.equal((await call('POST', '/api/characters', { name: 'Quillon', background: 'no_such_trade' }, token)).status, 400);
  const id = await newCharacter(token, 'Quillon');
  const other = await signUp('second@example.test');
  assert.equal((await call('POST', '/api/characters', { name: 'quillon', background: 'deckhand' }, other)).status, 400, 'names are unique');

  // An account keeps five characters at most: a sixth is refused, and says why.
  for (const name of ['Zephyrine', 'Zebulon', 'Zinnia', 'Zoltan', 'Zuleika']) await newCharacter(other, name);
  const sixth = await call('POST', '/api/characters', { name: 'Zenobia', background: 'deckhand' }, other);
  assert.equal(sixth.status, 400);
  assert.match(sixth.json.error, /as many as one account may keep/);
  const full = await call('GET', '/api/me', undefined, other);
  assert.equal(full.json.characters.length, full.json.maxCharacters);

  // Another account can neither see nor delete this character.
  assert.equal((await call('DELETE', `/api/characters/${id}`, { confirm: 'Quillon' }, other)).status, 404);
  assert.equal((await call('DELETE', `/api/characters/${id}`, { confirm: 'wrong' }, token)).status, 400);

  const wrong = await call('POST', '/api/login', { email, password: 'the wrong password' });
  assert.equal(wrong.status, 401);
  const unknown = await call('POST', '/api/login', { email: 'nobody@example.test', password: PASSWORD });
  assert.equal(unknown.status, 401);
  assert.equal(unknown.json.error, wrong.json.error, 'the reply must not reveal which addresses have accounts');
  const again = await call('POST', '/api/login', { email: email.toUpperCase(), password: PASSWORD });
  assert.equal(again.status, 200);
  assert.equal(again.json.characters[0].name, 'Quillon');

  // Changing the password signs every other device out and hands this one a fresh session.
  assert.equal((await call('POST', '/api/password', { current: 'nope', next: 'another long password 77' }, token)).status, 403);
  assert.equal((await call('POST', '/api/password', { current: PASSWORD, next: 'short' }, token)).status, 400);
  const changed = await call('POST', '/api/password', { current: PASSWORD, next: 'another long password 77' }, token);
  assert.equal(changed.status, 200);
  assert.equal((await call('GET', '/api/me', undefined, token)).status, 401);
  assert.equal((await call('GET', '/api/me', undefined, again.json.token)).status, 401);
  assert.equal((await call('GET', '/api/me', undefined, changed.json.token)).status, 200);
  assert.equal((await call('POST', '/api/login', { email, password: PASSWORD })).status, 401);
  assert.equal((await call('POST', '/api/login', { email, password: 'another long password 77' })).status, 200);

  const gone = await call('DELETE', `/api/characters/${id}`, { confirm: 'quillon' }, changed.json.token);
  assert.equal(gone.status, 200);
  assert.deepEqual(gone.json.characters, []);
  assert.equal((await call('POST', '/api/logout', undefined, changed.json.token)).status, 200);
  assert.equal((await call('GET', '/api/me', undefined, changed.json.token)).status, 401);
});

test('playing over the WebSocket', async () => {
  const token = await signUp('player@example.test');
  const id = await newCharacter(token, 'Brackwater');

  // A connection that cannot prove who it is gets an error and is closed.
  const stranger = await Socket.open('not-a-token', id);
  await stranger.settle(300);
  assert.ok(stranger.got.some(m => m.type === 'error'));
  assert.ok(stranger.closed);

  const a = await Socket.open(token, id);
  assert.match(a.text(), /The Landing Wharf/);
  assert.ok(a.got.some(m => m.type === 'vitals' && typeof m.data?.hp === 'number'), 'the HUD is fed from vitals messages');
  assert.match(await a.cmd('inventory'), /hand/i);
  assert.match(await a.cmd('say Is anyone about?'), /You (ask|say|exclaim)/);
  assert.match(await a.cmd('north'), /The Old Dutch Godowns/);
  assert.match(await a.cmd('frobnicate the widget'), /\S/, 'nonsense gets an answer, not silence');
  assert.equal(await a.cmd('   '), '', 'an empty line is ignored');

  // A second player sees the first, and they can talk.
  const token2 = await signUp('player2@example.test');
  const id2 = await newCharacter(token2, 'Hartigan', 'ships_clerk');
  const b = await Socket.open(token2, id2);
  assert.match(await b.cmd('north'), /Brackwater/);
  const before = a.got.length;
  assert.match(await b.cmd('say Good morning to you.'), /You say/);
  await a.settle();
  assert.match(a.got.slice(before).map(m => m.content ?? '').join('\n'), /Hartigan says/);
  assert.match(await b.cmd('who'), /Brackwater/);

  // Signing in twice with the same character moves the session: the old tab is told and closed.
  const a2 = await Socket.open(token, id);
  await a.settle(300);
  assert.ok(a.closed, 'the earlier connection is closed when the character signs in elsewhere');
  assert.match(a2.text(), /The Old Dutch Godowns/, 'and the character is where it was');

  // Oversized and malformed frames are dropped without harming the connection.
  const raw = new WebSocket(`${base.replace('http', 'ws')}/ws`);
  await new Promise<void>(resolve => raw.once('open', () => resolve()));
  raw.send('this is not json');
  raw.send(JSON.stringify({ type: 'command', input: 'look' }));
  raw.send(JSON.stringify({ type: 'auth' }));
  await pause(150);
  raw.close();

  await a2.close();
  await b.close();
  const me = await call('GET', '/api/me', undefined, token);
  assert.match(me.json.characters[0].place, /Godowns/, 'where a character stands is saved when the tab closes');
  assert.equal(me.json.characters[0].online, false);
});

test('the keeper API needs a keeper session', async () => {
  for (const path of ['/overview', '/accounts', '/world', '/ai', '/audit']) {
    assert.equal((await call('GET', `/api/admin${path}`)).status, 401, path);
  }
  // A player's session is not a keeper's session.
  const player = await signUp('nosy@example.test');
  assert.equal((await call('GET', '/api/admin/overview', undefined, player)).status, 401);
  assert.equal((await call('POST', '/api/admin/login', { password: 'guess' })).status, 401);
  assert.equal((await call('POST', '/api/admin/login', {})).status, 401);

  const kt = await keeperToken();
  assert.equal((await call('GET', '/api/admin/overview', undefined, kt)).status, 200);
  assert.equal((await call('GET', '/api/me', undefined, kt)).status, 401, 'a keeper session is not a player session either');
  assert.equal((await call('POST', '/api/admin/logout', undefined, kt)).status, 200);
  assert.equal((await call('GET', '/api/admin/overview', undefined, kt)).status, 401);
});

test('keeper: every page of the admin has data behind it', async () => {
  const kt = await keeperToken();
  const get = async (path: string): Promise<any> => { // eslint-disable-line @typescript-eslint/no-explicit-any
    const res = await call('GET', `/api/admin${path}`, undefined, kt);
    assert.equal(res.status, 200, `${path}: ${JSON.stringify(res.json).slice(0, 200)}`);
    assert.equal(res.headers.get('cache-control'), 'no-store', path);
    return res.json;
  };

  const overview = await get('/overview');
  assert.ok(overview.counts.accounts >= 3);
  assert.equal(overview.world.errors, 0);
  assert.equal(overview.ai.provider, 'none');

  assert.ok((await get('/accounts')).accounts.length >= 3);
  const found = (await get('/accounts?q=player2')).accounts;
  assert.equal(found.length, 1);
  assert.equal(found[0].email, 'player2@example.test');
  assert.match(found[0].characters, /Hartigan/);
  assert.equal((await get('/accounts?q=Brackwater')).accounts.length, 1, 'accounts can be found by a character name');
  assert.equal((await get('/accounts?q=%25')).accounts.length, 0, 'a % in a search is a literal, not a wildcard');

  assert.ok(Array.isArray((await get('/invites')).invites));
  assert.ok(Array.isArray((await get('/players')).players));
  assert.equal((await get('/characters?q=Hartigan')).characters.length, 1);
  assert.ok((await get('/characters')).characters.length >= 2);
  assert.ok(Array.isArray((await get('/reports')).reports));
  assert.ok(Array.isArray((await get('/reports?status=all')).reports));
  const said = (await get('/chat?channel=say&q=morning&limit=5')).lines;
  assert.equal(said.length, 1);
  assert.equal(said[0].name, 'Hartigan');
  assert.ok((await get('/chat')).lines.length >= 2);
  assert.ok((await get('/audit?limit=10')).entries.length >= 1);

  const index = await get('/world');
  assert.equal(index.errorCount, 0);
  for (const { kind, count } of index.kinds as { kind: string; count: number }[]) {
    const list = await get(`/world/${kind}`);
    assert.equal(list.defs.length, count, kind);
    if (count) {
      const one = await get(`/world/${kind}/${list.defs[0].id}`);
      assert.equal(one.def.id, list.defs[0].id, kind);
    }
  }
  assert.equal((await call('GET', '/api/admin/world/no_such_kind', undefined, kt)).status, 404);
  assert.equal((await call('GET', '/api/admin/world/items/no_such_item', undefined, kt)).status, 404);

  const ev = await get('/events');
  assert.ok(ev.defs.length >= 20);
  assert.ok(Array.isArray(ev.active) && Array.isArray(ev.upcoming));
  const living = await get('/living');
  assert.equal(living.summary.online, 0);
  assert.match(living.summary.date, /1802/);
  assert.ok(Array.isArray(living.rumors));
  assert.equal((await get('/ai')).settings.provider, 'none');
  assert.deepEqual((await get('/ai/models')).models, []);
});

test('keeper: invitations', async () => {
  const kt = await keeperToken();
  assert.equal((await call('POST', '/api/admin/invites', { email: 'nonsense' }, kt)).status, 400);
  assert.equal((await call('POST', '/api/admin/invites', { email: 'player@example.test' }, kt)).status, 409, 'that address already plays');
  const made = await call('POST', '/api/admin/invites', { email: 'Guest@Example.test' }, kt);
  assert.equal(made.status, 200);
  assert.equal(made.json.emailed, false, 'no mail server is configured in tests');
  const inviteToken = String(made.json.link).split('/join/')[1];
  assert.ok(inviteToken && inviteToken.length >= 16);

  const listed = (await call('GET', '/api/admin/invites', undefined, kt)).json.invites;
  const row = listed.find((i: { email: string }) => i.email === 'guest@example.test');
  assert.ok(row && !row.accepted && row.link === made.json.link && row.from === null);

  assert.equal((await call('GET', '/api/invite/this-token-does-not-exist-at-all')).status, 404);
  const seen = await call('GET', `/api/invite/${inviteToken}`);
  assert.deepEqual(seen.json, { email: 'guest@example.test', invitedBy: null, fromKeeper: true });
  assert.equal((await call('POST', '/api/invite/accept', { token: inviteToken, password: 'weak' })).status, 400);
  // An invitation made out to one address makes an account for that address, whatever else is typed.
  const accepted = await call('POST', '/api/invite/accept', { token: inviteToken, email: 'someone-else@example.test', password: PASSWORD });
  assert.equal(accepted.status, 200);
  assert.equal((await call('GET', '/api/me', undefined, accepted.json.token)).json.email, 'guest@example.test');
  assert.equal((await call('POST', '/api/login', { email: 'someone-else@example.test', password: PASSWORD })).status, 401);
  assert.equal((await call('GET', `/api/invite/${inviteToken}`)).status, 404, 'an invitation works once');
  assert.equal((await call('POST', '/api/invite/accept', { token: inviteToken, password: PASSWORD })).status, 404);

  // A pending invitation can be withdrawn.
  const second = await call('POST', '/api/admin/invites', { email: 'later@example.test' }, kt);
  const pending = (await call('GET', '/api/admin/invites', undefined, kt)).json.invites.find((i: { email: string }) => i.email === 'later@example.test');
  assert.equal((await call('DELETE', `/api/admin/invites/${pending.id}`, undefined, kt)).status, 200);
  assert.equal((await call('GET', `/api/invite/${String(second.json.link).split('/join/')[1]}`)).status, 404);
  assert.equal((await call('DELETE', `/api/admin/invites/${pending.id}`, undefined, kt)).status, 404);
});

interface Invite { id: string; status: string; link: string | null; joinedAs: string | null; expiresAt: string }
const codeOf = (link: string | null): string => String(link).split('/join/')[1];

test('players invite their friends: each link makes one account, once', async () => {
  forgive();
  const host = await signUp('host@example.test');
  const hostess = await newCharacter(host, 'Hostess');
  assert.equal((await call('GET', '/api/invites')).status, 401);
  assert.equal((await call('POST', '/api/invites')).status, 401);
  const empty = await call('GET', '/api/invites', undefined, host);
  assert.equal(empty.status, 200);
  assert.deepEqual(empty.json, { limit: 5, days: 14, waiting: 0, joined: 0, canInvite: true, invites: [] });

  const made = await call('POST', '/api/invites', undefined, host);
  assert.equal(made.status, 200, JSON.stringify(made.json));
  const first = made.json.invites.find((i: Invite) => i.id === made.json.made) as Invite;
  assert.equal(first.status, 'waiting');
  assert.ok(String(first.link).startsWith(`${base}/join/`), 'the link is on the address the player reached the game by');
  const code = codeOf(first.link);
  assert.match(code, /^[0-9a-hjkmnp-tv-z]{24}$/, 'a code with nothing in it that a messenger would drop or a reader mistake');
  const days = (new Date(first.expiresAt).getTime() - Date.now()) / 86_400_000;
  assert.ok(days > 13.9 && days <= 14, 'good for fourteen days');

  const seen = await call('GET', `/api/invite/${code}`);
  assert.deepEqual(seen.json, { email: null, invitedBy: 'Hostess', fromKeeper: false });
  assert.equal((await call('GET', `/api/invite/${code.toUpperCase()}`)).status, 200, 'a code that picked up capitals on the way still works');

  // The newcomer chooses the address they will sign in with. A failed attempt does not spend the link.
  assert.equal((await call('POST', '/api/invite/accept', { token: code, password: PASSWORD })).status, 400);
  assert.equal((await call('POST', '/api/invite/accept', { token: code, email: 'nonsense', password: PASSWORD })).status, 400);
  assert.equal((await call('POST', '/api/invite/accept', { token: code, email: 'friend@example.test', password: 'short' })).status, 400);
  assert.equal((await call('POST', '/api/invite/accept', { token: code, email: 'host@example.test', password: PASSWORD })).status, 409, 'that address already plays');
  assert.equal((await call('GET', `/api/invite/${code}`)).status, 200);

  // The host, in the game at the time, hears of it.
  const sock = await Socket.open(host, hostess);
  const joined = await call('POST', '/api/invite/accept', { token: code, email: 'Friend@Example.test', password: PASSWORD });
  assert.equal(joined.status, 200, JSON.stringify(joined.json));
  assert.equal((await call('GET', '/api/me', undefined, joined.json.token)).json.email, 'friend@example.test');
  await sock.settle();
  assert.match(sock.text(), /taken up one of your invitations/);
  await sock.close();

  // Once only.
  assert.equal((await call('GET', `/api/invite/${code}`)).status, 404);
  assert.equal((await call('POST', '/api/invite/accept', { token: code, email: 'third@example.test', password: PASSWORD })).status, 404);
  assert.equal((await call('POST', '/api/login', { email: 'third@example.test', password: PASSWORD })).status, 401);

  // The host sees that the friend came, and under what name once there is one; never the friend's address.
  let mine = (await call('GET', '/api/invites', undefined, host)).json;
  assert.deepEqual([mine.joined, mine.waiting, mine.invites[0].status, mine.invites[0].link, mine.invites[0].joinedAs, mine.invites[0].closed], [1, 0, 'joined', null, null, false]);
  await newCharacter(joined.json.token, 'Newcomer');
  mine = (await call('GET', '/api/invites', undefined, host)).json;
  assert.equal(mine.invites[0].joinedAs, 'Newcomer');
  assert.doesNotMatch(JSON.stringify(mine), /friend@example/);
  assert.deepEqual((await call('GET', '/api/invites', undefined, joined.json.token)).json.invites, [], 'the friend starts with none of their own');

  // No more than five links wait at once.
  for (let i = 0; i < 5; i++) assert.equal((await call('POST', '/api/invites', undefined, host)).status, 200);
  const over = await call('POST', '/api/invites', undefined, host);
  assert.equal(over.status, 409);
  assert.match(over.json.error, /5 invitations waiting/);
  mine = (await call('GET', '/api/invites', undefined, host)).json;
  assert.deepEqual([mine.waiting, mine.canInvite], [5, false]);
  const waiting = (mine.invites as Invite[]).filter(i => i.status === 'waiting');
  assert.equal(new Set(waiting.map(i => i.link)).size, 5, 'every link is its own');

  // Only its maker can withdraw a link, and a withdrawn link is dead.
  assert.equal((await call('DELETE', `/api/invites/${waiting[0].id}`, undefined, joined.json.token)).status, 404);
  const dropped = await call('DELETE', `/api/invites/${waiting[0].id}`, undefined, host);
  assert.deepEqual([dropped.status, dropped.json.waiting, dropped.json.canInvite], [200, 4, true]);
  assert.equal((await call('GET', `/api/invite/${codeOf(waiting[0].link)}`)).status, 404);
  assert.equal((await call('DELETE', `/api/invites/${waiting[0].id}`, undefined, host)).status, 404);

  // Two people racing for one link: exactly one account is made.
  const raced = await Promise.all(['a', 'b'].map(who =>
    call('POST', '/api/invite/accept', { token: codeOf(waiting[1].link), email: `race-${who}@example.test`, password: PASSWORD })));
  assert.deepEqual(raced.map(r => r.status).sort(), [200, 404]);
  assert.equal((db.prepare("SELECT COUNT(*) AS n FROM accounts WHERE email LIKE 'race-%'").get() as { n: number }).n, 1);

  // A link runs out after fourteen days. It no longer counts against the five, and can be cleared away.
  db.prepare("UPDATE invites SET created_at = datetime('now', '-15 days') WHERE token = ?").run(codeOf(waiting[2].link));
  assert.equal((await call('GET', `/api/invite/${codeOf(waiting[2].link)}`)).status, 404);
  mine = (await call('GET', '/api/invites', undefined, host)).json;
  const stale = (mine.invites as Invite[]).find(i => i.id === waiting[2].id) as Invite;
  assert.deepEqual([stale.status, stale.link, mine.waiting], ['expired', null, 2]);
  assert.equal((await call('DELETE', `/api/invites/${stale.id}`, undefined, host)).status, 200);

  // The keeper sees who brought whom, and may withdraw a player's link.
  const kt = await keeperToken();
  const all = (await call('GET', '/api/admin/invites', undefined, kt)).json.invites as { id: string; from: string | null; acceptedBy: string | null; link: string | null }[];
  assert.equal(all.find(i => i.acceptedBy === 'friend@example.test')?.from, 'host@example.test');
  const theirs = all.find(i => i.link === waiting[3].link);
  assert.ok(theirs);
  assert.equal((await call('DELETE', `/api/admin/invites/${theirs.id}`, undefined, kt)).status, 200);
  assert.equal((await call('GET', `/api/invite/${codeOf(waiting[3].link)}`)).status, 404);

  // A blocked player brings nobody in; their links work again if the block is lifted.
  const last = codeOf(waiting[4].link);
  const account = (await call('GET', '/api/admin/accounts?q=host@example.test', undefined, kt)).json.accounts[0] as { id: string };
  assert.equal((await call('GET', `/api/invite/${last}`)).status, 200);
  assert.equal((await call('POST', `/api/admin/accounts/${account.id}/block`, { reason: 'a test' }, kt)).status, 200);
  assert.equal((await call('GET', `/api/invite/${last}`)).status, 404);
  assert.equal((await call('POST', '/api/invite/accept', { token: last, email: 'sneak@example.test', password: PASSWORD })).status, 404);
  assert.equal((await call('POST', `/api/admin/accounts/${account.id}/unblock`, undefined, kt)).status, 200);
  assert.equal((await call('GET', `/api/invite/${last}`)).status, 200);

  // If the friend's account is later removed, the host is told so, and their own links are untouched.
  const friend = (await call('GET', '/api/admin/accounts?q=friend@example.test', undefined, kt)).json.accounts[0] as { id: string };
  assert.equal((await call('DELETE', `/api/admin/accounts/${friend.id}`, { confirm: 'friend@example.test' }, kt)).status, 200);
  assert.equal((await call('GET', '/api/invites', undefined, host)).status, 401, 'the block ended the host’s session');
  const again = (await call('POST', '/api/login', { email: 'host@example.test', password: PASSWORD })).json.token as string;
  mine = (await call('GET', '/api/invites', undefined, again)).json;
  const record = (mine.invites as (Invite & { closed: boolean })[]).filter(i => i.status === 'joined' && i.closed);
  assert.equal(record.length, 1);
  assert.equal(record[0].joinedAs, null);
  assert.equal((await call('GET', `/api/invite/${last}`)).status, 200);
});

test('with registration closed, an invitation is the only way in', async () => {
  forgive();
  config.openRegistration = false;
  try {
    const meta = (await call('GET', '/api/meta')).json;
    assert.deepEqual([meta.openRegistration, meta.playerInvites], [false, true]);
    assert.equal((await call('POST', '/api/register', { email: 'gatecrasher@example.test', password: PASSWORD })).status, 403);
    assert.equal((await call('POST', '/api/login', { email: 'gatecrasher@example.test', password: PASSWORD })).status, 401);

    // A keeper's link, made out to nobody in particular, brings in the first player…
    const kt = await keeperToken();
    const open = await call('POST', '/api/admin/invites', {}, kt);
    assert.deepEqual([open.status, open.json.emailed], [200, false]);
    const code = codeOf(open.json.link);
    assert.deepEqual((await call('GET', `/api/invite/${code}`)).json, { email: null, invitedBy: null, fromKeeper: true });
    const founder = await call('POST', '/api/invite/accept', { token: code, email: 'founder@example.test', password: PASSWORD });
    assert.equal(founder.status, 200);

    // …who can then invite the next.
    const next = await call('POST', '/api/invites', undefined, founder.json.token);
    assert.equal(next.status, 200);
    const nextCode = codeOf((next.json.invites as Invite[])[0].link);
    assert.deepEqual((await call('GET', `/api/invite/${nextCode}`)).json, { email: null, invitedBy: null, fromKeeper: false }, 'no character yet, so no name to give');
    assert.equal((await call('POST', '/api/invite/accept', { token: nextCode, email: 'second-wave@example.test', password: PASSWORD })).status, 200);

    // INVITE_LIMIT=0 leaves inviting to the keepers.
    config.inviteLimit = 0;
    assert.equal((await call('GET', '/api/meta')).json.playerInvites, false);
    const refused = await call('POST', '/api/invites', undefined, founder.json.token);
    assert.equal(refused.status, 403);
    assert.deepEqual((({ limit, canInvite }) => [limit, canInvite])((await call('GET', '/api/invites', undefined, founder.json.token)).json), [0, false]);
  } finally {
    config.openRegistration = true;
    config.inviteLimit = 5;
  }
});

test('keeper: moderation reaches into the running game', async () => {
  const kt = await keeperToken();
  const email = 'rowdy@example.test';
  const token = await signUp(email);
  const id = await newCharacter(token, 'Rowdyman');
  const accountId = (await call('GET', `/api/admin/accounts?q=${encodeURIComponent(email)}`, undefined, kt)).json.accounts[0].id as string;

  // Kicked out of the game, but free to come back.
  let sock = await Socket.open(token, id);
  const online = (await call('GET', '/api/admin/players', undefined, kt)).json.players;
  assert.ok(online.some((p: { name: string }) => p.name === 'Rowdyman'));
  assert.equal((await call('POST', `/api/admin/players/${id}/kick`, { reason: 'Mind your manners.' }, kt)).status, 200);
  await sock.settle(300);
  assert.ok(sock.closed);
  assert.match(sock.text(), /removed from the game by a keeper.*Mind your manners/s);
  assert.equal((await call('POST', `/api/admin/players/${id}/kick`, {}, kt)).status, 404, 'nobody to kick now');

  // Announcements reach everyone in the game.
  sock = await Socket.open(token, id);
  const from = sock.got.length;
  const ann = await call('POST', '/api/admin/announce', { text: 'The **fort gates** close at sundown.' }, kt);
  assert.equal(ann.json.heardBy, 1);
  await sock.settle();
  const heard = sock.got.slice(from).map(m => m.content ?? '').join('\n');
  assert.match(heard, /Announcement:\*\* The\s+fort gates\s+close at sundown\./, 'a keeper cannot inject markup into an announcement');

  // Blocked: thrown out, signed out, and unable to sign back in until unblocked.
  assert.equal((await call('POST', `/api/admin/accounts/${accountId}/block`, { reason: 'Cheating at pancha.' }, kt)).status, 200);
  await sock.settle(300);
  assert.ok(sock.closed);
  assert.equal((await call('GET', '/api/me', undefined, token)).status, 401);
  const refused = await call('POST', '/api/login', { email, password: PASSWORD });
  assert.equal(refused.status, 403);
  assert.match(refused.json.error, /Cheating at pancha/);
  assert.equal((await call('POST', `/api/admin/accounts/${accountId}/unblock`, {}, kt)).status, 200);
  assert.equal((await call('POST', '/api/login', { email, password: PASSWORD })).status, 200);

  // A keeper can hand out a temporary password; the old one stops working.
  const reset = await call('POST', `/api/admin/accounts/${accountId}/password`, {}, kt);
  assert.equal(reset.status, 200);
  assert.ok(String(reset.json.temporaryPassword).length >= 10);
  assert.equal((await call('POST', '/api/login', { email, password: PASSWORD })).status, 401);
  const back = await call('POST', '/api/login', { email, password: reset.json.temporaryPassword });
  assert.equal(back.status, 200);

  // Keeper accounts get the @ commands in the game; ordinary ones do not even see them.
  sock = await Socket.open(back.json.token, id);
  assert.doesNotMatch(await sock.cmd('@who'), /Brackwater|Rowdyman \(/);
  assert.equal((await call('POST', `/api/admin/accounts/${accountId}/keeper`, { on: true }, kt)).status, 200);
  assert.match(await sock.cmd('@help'), /@GOTO/i);
  assert.equal((await call('POST', `/api/admin/accounts/${accountId}/keeper`, { on: false }, kt)).status, 200);

  // A report made in the game lands on the keeper's desk.
  const witness = await signUp('witness@example.test');
  const wid = await newCharacter(witness, 'Wetherby');
  const w = await Socket.open(witness, wid);
  assert.match(await w.cmd('report Rowdyman Shouting insults on the wharf'), /report|keeper/i);
  const open = (await call('GET', '/api/admin/reports', undefined, kt)).json.reports;
  const report = open.find((r: { target: string }) => r.target === 'Rowdyman');
  assert.ok(report, JSON.stringify(open));
  assert.equal(report.reporter, 'Wetherby');
  assert.equal((await call('POST', `/api/admin/reports/${report.id}/resolve`, { note: 'Spoken to.' }, kt)).status, 200);
  assert.equal((await call('GET', '/api/admin/reports', undefined, kt)).json.reports.length, open.length - 1);
  assert.equal((await call('POST', '/api/admin/reports/999999/resolve', {}, kt)).status, 404);
  await w.close();

  // Closing an account needs its address typed out, and takes its characters with it.
  assert.equal((await call('DELETE', `/api/admin/accounts/${accountId}`, { confirm: 'yes' }, kt)).status, 400);
  assert.equal((await call('DELETE', `/api/admin/accounts/${accountId}`, { confirm: email }, kt)).status, 200);
  await sock.settle(300);
  assert.ok(sock.closed);
  assert.equal((await call('GET', '/api/admin/characters?q=Rowdyman', undefined, kt)).json.characters.length, 0);
  assert.equal((await call('POST', '/api/login', { email, password: reset.json.temporaryPassword })).status, 401);
  assert.equal((await call('POST', `/api/admin/accounts/${accountId}/block`, {}, kt)).status, 404);

  const actions = (await call('GET', '/api/admin/audit?limit=200', undefined, kt)).json.entries.map((e: { action: string }) => e.action);
  for (const action of ['player_kicked', 'announce', 'account_blocked', 'account_unblocked', 'account_password_reset', 'account_keeper', 'report_resolved', 'account_deleted']) {
    assert.ok(actions.includes(action), `the audit log should record ${action}`);
  }
});

test('keeper: definitions can be edited, added and reverted, and a breaking edit is refused', async () => {
  const kt = await keeperToken();
  const original = (await call('GET', '/api/admin/world/items/worn_cutlass', undefined, kt)).json;
  assert.equal(original.source, null);

  // Edit something that ships with the game.
  const edited = { ...original.def, desc: 'A cutlass that a keeper has just rewritten.' };
  const put = await call('PUT', '/api/admin/world/items/worn_cutlass', { def: edited }, kt);
  assert.equal(put.status, 200, JSON.stringify(put.json));
  assert.equal(put.json.created, false);
  const now = (await call('GET', '/api/admin/world/items/worn_cutlass', undefined, kt)).json;
  assert.equal(now.def.desc, 'A cutlass that a keeper has just rewritten.');
  assert.equal(now.builtin.desc, original.def.desc, 'the shipped definition is kept for comparison');
  assert.equal(now.source, 'admin');
  const index = (await call('GET', '/api/admin/world', undefined, kt)).json;
  assert.ok(index.overrides.some((o: { kind: string; id: string }) => o.kind === 'items' && o.id === 'worn_cutlass'));

  assert.equal((await call('POST', '/api/admin/world/items/worn_cutlass/revert', {}, kt)).status, 200);
  const back = (await call('GET', '/api/admin/world/items/worn_cutlass', undefined, kt)).json;
  assert.equal(back.def.desc, original.def.desc);
  assert.equal(back.source, null);
  assert.equal((await call('POST', '/api/admin/world/items/worn_cutlass/revert', {}, kt)).status, 404, 'nothing left to revert');

  // Add something new, see it in the lists, remove it again.
  const fresh = { ...original.def, name: 'keeper\'s test blade', keywords: ['keeper', 'test', 'blade'] };
  const added = await call('PUT', '/api/admin/world/items/keepers_test_blade', { def: fresh }, kt);
  assert.equal(added.status, 200, JSON.stringify(added.json));
  assert.equal(added.json.created, true);
  const list = (await call('GET', '/api/admin/world/items', undefined, kt)).json.defs;
  assert.ok(list.some((d: { id: string; source: string | null }) => d.id === 'keepers_test_blade' && d.source === 'admin'));
  assert.equal((await call('DELETE', '/api/admin/world/items/keepers_test_blade', undefined, kt)).status, 200);
  assert.equal((await call('GET', '/api/admin/world/items/keepers_test_blade', undefined, kt)).status, 404);

  // A change that would break the world is refused, with the reasons, and nothing is left behind.
  const room = (await call('GET', '/api/admin/world/rooms/colombo_wharf', undefined, kt)).json.def;
  const broken = await call('PUT', '/api/admin/world/rooms/colombo_wharf', { def: { ...room, region: 'no_such_region' } }, kt);
  assert.equal(broken.status, 400);
  assert.ok(broken.json.problems.length >= 1, JSON.stringify(broken.json));
  assert.equal((await call('GET', '/api/admin/world/rooms/colombo_wharf', undefined, kt)).json.def.region, room.region);
  assert.equal((await call('GET', '/api/admin/world', undefined, kt)).json.errorCount, 0);

  assert.equal((await call('PUT', '/api/admin/world/items/Bad-Id', { def: fresh }, kt)).status, 400);
  assert.equal((await call('PUT', '/api/admin/world/items/another_blade', { def: 'not an object' }, kt)).status, 400);
  assert.equal((await call('DELETE', '/api/admin/world/rooms/colombo_wharf', undefined, kt)).status, 409, 'the starting room cannot be removed');
});

test('keeper: events, rumours and the director', async () => {
  const kt = await keeperToken();
  assert.equal((await call('POST', '/api/admin/events/start', { id: 'no_such_event' }, kt)).status, 404);
  assert.equal((await call('POST', '/api/admin/events/start', { id: 'fishing_derby', hours: 2 }, kt)).status, 200);
  assert.equal((await call('POST', '/api/admin/events/start', { id: 'fishing_derby' }, kt)).status, 409, 'already running');
  const running = (await call('GET', '/api/admin/events', undefined, kt)).json.active.find((a: { id: string }) => a.id === 'fishing_derby');
  assert.ok(running);
  assert.ok(running.minutesLeft >= 4 && running.minutesLeft <= 5, 'two game hours are five real minutes');
  assert.equal((await call('POST', `/api/admin/events/${running.rowId}/end`, {}, kt)).status, 200);
  assert.ok(!(await call('GET', '/api/admin/events', undefined, kt)).json.active.some((a: { id: string }) => a.id === 'fishing_derby'));
  assert.equal((await call('POST', `/api/admin/events/${running.rowId}/end`, {}, kt)).status, 404);

  assert.equal((await call('POST', '/api/admin/rumors', { text: 'short' }, kt)).status, 400);
  assert.equal((await call('POST', '/api/admin/rumors', { text: 'They say a white elephant was seen above Hanwella.' }, kt)).status, 200);
  const rumor = (await call('GET', '/api/admin/living', undefined, kt)).json.rumors.find((r: { text: string }) => /white elephant/.test(r.text));
  assert.ok(rumor);
  assert.equal((await call('DELETE', `/api/admin/rumors/${rumor.id}`, undefined, kt)).status, 200);
  assert.ok(!(await call('GET', '/api/admin/living', undefined, kt)).json.rumors.some((r: { text: string }) => /white elephant/.test(r.text)));

  // With no AI provider the built-in director takes the beat.
  const beat = await call('POST', '/api/admin/director', { beat: true, minutes: 30 }, kt);
  assert.equal(beat.status, 200);
  assert.equal(beat.json.by, 'built-in');
  assert.equal((await call('GET', '/api/admin/living', undefined, kt)).json.directorMinutes, 30);
});

test('keeper: an AI key can be stored but is never shown again', async () => {
  const kt = await keeperToken();
  const secret = 'sk-ant-test-THIS-IS-NOT-A-REAL-KEY-0123456789';
  assert.equal((await call('PUT', '/api/admin/ai', { provider: 'skynet' }, kt)).status, 400);
  assert.equal((await call('PUT', '/api/admin/ai', { provider: 'anthropic', apiKey: 'too short' }, kt)).status, 400);
  assert.equal((await call('POST', '/api/admin/ai/test', {}, kt)).json.ok, false, 'no key yet');

  const saved = await call('PUT', '/api/admin/ai', { provider: 'anthropic', apiKey: secret, npcChat: true, director: true, dailyCap: 250 }, kt);
  assert.equal(saved.status, 200, JSON.stringify(saved.json));
  assert.equal(saved.json.settings.provider, 'anthropic');
  assert.equal(saved.json.settings.hasKey, true);
  assert.equal(saved.json.settings.dailyCap, 250);
  assert.ok(saved.json.settings.keyHint && !String(saved.json.settings.keyHint).includes(secret.slice(8, 30)));

  for (const path of ['/ai', '/overview', '/audit?limit=50', '/living']) {
    const res = await call('GET', `/api/admin${path}`, undefined, kt);
    assert.equal(res.status, 200, path);
    assert.ok(!JSON.stringify(res.json).includes(secret), `${path} must not contain the key`);
    assert.ok(!JSON.stringify(res.json).includes(secret.slice(12, 36)), `${path} must not contain part of the key`);
  }

  const cleared = await call('PUT', '/api/admin/ai', { clearKey: true }, kt);
  assert.equal(cleared.json.settings.hasKey, false);
  assert.equal(cleared.json.settings.ready, false);
  const off = await call('PUT', '/api/admin/ai', { provider: 'none', npcChat: false, director: false }, kt);
  assert.equal(off.json.settings.provider, 'none');
});

test('keeper: the password can be changed, which ends every other keeper session', async () => {
  const kt = await keeperToken();
  const other = await keeperToken();
  assert.equal((await call('POST', '/api/admin/password', { current: 'wrong', next: 'a new keeper password 9' }, kt)).status, 403);
  assert.equal((await call('POST', '/api/admin/password', { current: KEEPER_PASSWORD, next: 'short' }, kt)).status, 400);
  const changed = await call('POST', '/api/admin/password', { current: KEEPER_PASSWORD, next: 'a new keeper password 9' }, kt);
  assert.equal(changed.status, 200);
  assert.equal((await call('GET', '/api/admin/overview', undefined, kt)).status, 401);
  assert.equal((await call('GET', '/api/admin/overview', undefined, other)).status, 401);
  assert.equal((await call('GET', '/api/admin/overview', undefined, changed.json.token)).status, 200);
  assert.equal((await call('POST', '/api/admin/login', { password: KEEPER_PASSWORD })).status, 401);
  assert.equal((await call('POST', '/api/admin/login', { password: 'a new keeper password 9' })).status, 200);

  // An in-memory database has no file to copy; the request is refused politely rather than crashing.
  const backup = await call('POST', '/api/admin/backup', {}, changed.json.token);
  assert.equal(backup.status, 400);
});

test('guessing at passwords is slowed to a crawl', async () => {
  forgive();
  const email = 'target@example.test';
  await signUp(email);
  for (let i = 0; i < 8; i++) assert.equal((await call('POST', '/api/login', { email, password: `guess number ${i}` })).status, 401);
  const locked = await call('POST', '/api/login', { email, password: PASSWORD });
  assert.equal(locked.status, 429, 'even the right password has to wait once the limit is reached');
  assert.match(locked.json.error, /minute/);
  clearThrottle(`login:${email}`);
  assert.equal((await call('POST', '/api/login', { email, password: PASSWORD })).status, 200);

  forgive();
  for (let i = 0; i < 8; i++) assert.equal((await call('POST', '/api/admin/login', { password: `guess number ${i}` })).status, 401);
  assert.equal((await call('POST', '/api/admin/login', { password: 'a new keeper password 9' })).status, 429);

  forgive();
  for (let i = 0; i < 5; i++) assert.equal((await call('POST', '/api/register', { email: `crowd${i}@example.test`, password: PASSWORD })).status, 200);
  assert.equal((await call('POST', '/api/register', { email: 'crowd5@example.test', password: PASSWORD })).status, 429);
  forgive();

  // Guessing at invitation codes: good codes cost nothing, wrong ones run out, and then even a good one waits.
  const inviter = await signUp('doorkeeper@example.test');
  const good = codeOf(((await call('POST', '/api/invites', undefined, inviter)).json.invites as Invite[])[0].link);
  forgive();
  for (let i = 0; i < 40; i++) assert.equal((await call('GET', `/api/invite/${good}`)).status, 200);
  for (let i = 0; i < 20; i++) assert.equal((await call('GET', `/api/invite/${'0123456789abcdefghjkmnpq'.slice(0, 23)}${i % 10}`)).status, 404);
  assert.equal((await call('GET', `/api/invite/${good}`)).status, 429);
  assert.equal((await call('POST', '/api/invite/accept', { token: good, email: 'late@example.test', password: PASSWORD })).status, 429);
  forgive();
  assert.equal((await call('GET', `/api/invite/${good}`)).status, 200);
});

test('nothing went wrong behind the scenes', () => {
  assert.deepEqual(engineErrors, []);
});
