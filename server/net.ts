import type { IncomingMessage, Server } from 'http';
import { WebSocket, WebSocketServer } from 'ws';
import { accountForToken, purgeExpiredSessions, type AccountRow } from './auth';
import db from './db';
import * as ch from './engine/character';
import { gameTime, weatherNow, weatherText } from './engine/clock';
import * as combat from './engine/combat';
import { handleCommand } from './engine/commands';
import { allCommands } from './engine/commands/registry';
import { leaveParty } from './engine/commands/fight';
import { socialNames } from './engine/commands/comms';
import { showRoom } from './engine/commands/look';
import { isOutdoors, noteRoom } from './engine/commands/movement';
import * as events from './engine/events';
import * as games from './engine/games';
import * as items from './engine/items';
import * as npcs from './engine/npcs';
import { mobsInRoom, occupiedRooms, players, removePlayer, toRoom, type Conn, type Player } from './engine/state';
import { chance, pick } from './engine/text';
import type { GameMessage, Weather } from './engine/types';
import * as voc from './engine/vocations';
import { world } from './engine/world';
import { purgeStaleInvites } from './invites';

/** Connections, the heartbeat of the world, and everything that happens on a timer. */

interface Client {
  ws: WebSocket;
  conn: Conn | null;
  player: Player | null;
  /** Token bucket for commands. */
  tokens: number;
  refilledAt: number;
  alive: boolean;
  warnedAt: number;
}

const BUCKET = 12;
const REFILL_PER_SEC = 4;
const LINGER_MS = 20_000;

/** The library of commands, for the page's drawer of quick actions: everything but the keepers' own and plain walking. */
let library: { name: string; cat: string; usage: string; arg: boolean }[] | null = null;
function commandLibrary(): typeof library {
  if (library) return library; // built once; appending again would double the gestures
  const commands = allCommands()
    .filter(c => !c.opts.admin && c.opts.cat && c.opts.cat !== 'Keepers' && c.opts.usage)
    .map(c => {
      const usage = c.opts.usage as string;
      // A command that cannot be used without naming something is put in the command box to be finished, not sent.
      const bare = new RegExp(`(^|[.,;—] *)${c.name}( —|[.,;]|$)`, 'i').test(usage);
      return { name: c.name, cat: c.opts.cat as string, usage, arg: !bare && /</.test(usage) };
    });
  const gestures = socialNames().map(n => ({ name: n, cat: 'Gestures', usage: `${n.toUpperCase()} [someone or something] — a gesture; name someone to direct it.`, arg: false }));
  library = [...commands, ...gestures].sort((a, b) => a.name.localeCompare(b.name));
  return library;
}

/** Every character's name, and every name and description by which the island's people are known. */
function namesList(): { players: string[]; npcs: string[] } {
  const chars = (db.prepare('SELECT name FROM characters').all() as { name: string }[]).map(r => r.name);
  const npcNames = new Set<string>();
  for (const n of world.npcs.values()) {
    npcNames.add(n.name);
    if (n.short) { npcNames.add(n.short); npcNames.add(npcs.shortLabel(n.short)); }
  }
  return { players: chars, npcs: [...npcNames] };
}

function raw(ws: WebSocket, msg: GameMessage): void {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
}

// ─────────────────────────────── Entering and leaving ───────────────────────────────

const WELCOME_NEW = [
  '**Ceylon, 1802.**',
  'The Dutch are three years gone from the forts. The English hold the coast and its cinnamon; in the hills, the King of Kandy holds everything else. Between them lies an island of pearls and gems, elephants and leopards, temples older than Rome — and room for someone with quick wits to make a name.',
  'You have just come ashore with little more than the clothes you stand in.',
  '*New here? Type HELP START. LOOK shows where you are; TALK to people; INVENTORY shows what you carry and what is in your hands.*',
].join('\n');

function enterGame(client: Client, account: AccountRow, characterId: string): void {
  let p = players.get(characterId);
  let fresh = false;
  if (p) {
    // Reconnecting, or opening a second window: the newest connection takes over.
    const old = p.conn;
    p.conn = null;
    if (old) {
      // `bye` tells the page that the connection was closed on purpose, so that it does not try to come back.
      try { old.send({ type: 'system', content: 'This character has been opened from another window. This connection is now closed.', data: { bye: 'moved' } }); old.close(); } catch { /* gone */ }
    }
  } else {
    const loaded = ch.loadPlayer(characterId);
    if (!loaded) { raw(client.ws, { type: 'error', content: 'That character could not be loaded.' }); return; }
    p = loaded;
    ch.enterWorld(p);
    fresh = true;
  }
  const conn: Conn = {
    send: msg => raw(client.ws, msg),
    close: () => { try { client.ws.close(); } catch { /* gone */ } },
  };
  p.isAdmin = !!account.is_admin;
  p.conn = conn;
  client.conn = conn;
  client.player = p;
  raw(client.ws, { type: 'system', content: '', data: { ready: true, character: { id: p.id, name: p.name } } });
  // The page colours the names of players and of the island's people, so it is told who is who.
  raw(client.ws, { type: 'system', content: '', data: { names: namesList() } });
  raw(client.ws, { type: 'system', content: '', data: { commands: commandLibrary() } });
  if (fresh) {
    for (const o of players.values()) if (o !== p) o.conn?.send({ type: 'system', content: '', data: { names: { players: [p.name], add: true } } });
  }

  if (fresh) {
    const firstTime = p.playSeconds === 0 && !(p.data.seen ?? []).length;
    p.send('system', firstTime ? WELCOME_NEW : `Welcome back, **${p.name}**.`);
    if (ch.getFlag(p, 'legacy_note')) {
      ch.clearFlag(p, 'legacy_note');
      p.send('system', '*The island has been remade around you. Your level, skills and belongings have come with you: what you wore is still on you, the rest is in your pack — or, if it would not fit, in your strongbox at any counting-house (BANK). You stand again where every newcomer lands. Type HELP to see what has changed.*');
    }
    db.prepare("UPDATE characters SET last_active = datetime('now') WHERE id = ?").run(p.id);
    if (!p.hidden) toRoom(p.roomId, 'text', `${p.name} has arrived.`, p);
    combat.ensureSpawns(p.roomId);
    showRoom(p, true);
    noteRoom(p);
    events.deliverPending(p);
    const running = events.activeEvents();
    if (running.length) p.send('event', `*Happening now: ${running.map(a => a.def.name).join(', ')}. (EVENTS)*`);
    npcs.onPlayerEnter(p);
  } else {
    p.send('system', 'Connection restored.');
    showRoom(p, true);
  }
  ch.sendVitals(p);
}

/** Take a character out of the world, saving it. */
export function depart(p: Player, note = 'has left'): void {
  if (players.get(p.id) !== p) return;
  if (p.duel) combat.cancelDuel(p, `${p.name} has gone; the duel is over.`);
  games.leaveGame(p, true);
  voc.cancelWork(p);
  voc.stopFishing(p);
  leaveParty(p, true);
  combat.stopFighting(p);
  for (const o of players.values()) {
    if (o === p) continue;
    if (o.following === p.id) o.following = null;
    if (o.offer?.fromId === p.id) o.offer = null;
    if (o.target?.kind === 'player' && o.target.id === p.id) combat.stopFighting(o);
  }
  for (const m of mobsInRoom(p.roomId)) {
    if (m.targetId === p.id) m.targetId = null;
    m.threat.delete(p.id);
    m.noticed.delete(p.id);
  }
  // Nobody is left lying senseless in the road: they wake at a refuge next time.
  if (p.isDown) combat.recover(p);
  ch.savePlayer(p);
  if (!p.hidden) toRoom(p.roomId, 'text', `${p.name} ${note}.`, p);
  const conn = p.conn;
  p.conn = null;
  removePlayer(p);
  if (conn) { try { conn.close(); } catch { /* gone */ } }
}

/** Disconnect a character (deleted, kicked, account blocked). */
export function dropCharacter(characterId: string, reason: string): boolean {
  const p = players.get(characterId);
  if (!p) return false;
  p.send('system', reason, { bye: 'removed' });
  depart(p, 'is gone');
  return true;
}

export function dropAccount(accountId: string, reason: string): number {
  let n = 0;
  for (const p of [...players.values()]) {
    if (p.accountId === accountId && dropCharacter(p.id, reason)) n++;
  }
  return n;
}

export function isOnline(characterId: string): boolean {
  return players.has(characterId);
}

function onClose(client: Client): void {
  const p = client.player;
  client.player = null;
  if (!p || p.conn !== client.conn) return; // superseded by a newer connection
  p.conn = null;
  if (p.session.quit || !p.inCombat) { depart(p); return; }
  // Pulling the plug does not end a fight: the character stays where it stands for a little while.
  toRoom(p.roomId, 'text', `${p.name} stares blankly, lost to the world.`, p);
  p.later(LINGER_MS, () => { if (!p.conn) depart(p); });
}

// ─────────────────────────────── The socket server ───────────────────────────────

function allow(client: Client): boolean {
  const now = Date.now();
  client.tokens = Math.min(BUCKET, client.tokens + ((now - client.refilledAt) / 1000) * REFILL_PER_SEC);
  client.refilledAt = now;
  if (client.tokens < 1) {
    if (now - client.warnedAt > 3000) { client.warnedAt = now; raw(client.ws, { type: 'error', content: 'Slow down — you are sending commands faster than you can act.' }); }
    return false;
  }
  client.tokens -= 1;
  return true;
}

function onMessage(client: Client, data: unknown): void {
  if (typeof data !== 'object' || data === null) return;
  const msg = data as { type?: unknown; token?: unknown; characterId?: unknown; input?: unknown };

  if (msg.type === 'auth') {
    if (client.player) return;
    const account = accountForToken(msg.token);
    if (!account || typeof msg.characterId !== 'string') {
      raw(client.ws, { type: 'error', content: 'Your session has expired. Please sign in again.', data: { auth: false } });
      client.ws.close();
      return;
    }
    const row = db.prepare('SELECT id FROM characters WHERE id = ? AND account_id = ?').get(msg.characterId, account.id);
    if (!row) {
      raw(client.ws, { type: 'error', content: 'That character does not belong to this account.', data: { auth: false } });
      client.ws.close();
      return;
    }
    enterGame(client, account, msg.characterId);
    return;
  }

  if (msg.type === 'command' && client.player && typeof msg.input === 'string') {
    if (client.player.conn !== client.conn) return;
    if (!allow(client)) return;
    handleCommand(client.player, msg.input);
  }
}

let wss: WebSocketServer | null = null;
let heartbeat: NodeJS.Timeout | null = null;
const clients = new Set<Client>();

export function attachGame(server: Server): WebSocketServer {
  wss = new WebSocketServer({ server, path: '/ws', maxPayload: 8 * 1024 });
  wss.on('connection', (ws: WebSocket, _req: IncomingMessage) => {
    const client: Client = { ws, conn: null, player: null, tokens: BUCKET, refilledAt: Date.now(), alive: true, warnedAt: 0 };
    clients.add(client);
    // A connection that never signs in is not kept open.
    const authTimer = setTimeout(() => { if (!client.player) ws.close(); }, 20_000);
    ws.on('pong', () => { client.alive = true; });
    ws.on('message', (buf: Buffer) => {
      let data: unknown;
      try { data = JSON.parse(buf.toString('utf8')); } catch { return; }
      try { onMessage(client, data); } catch (e) { console.error('[net] message handling failed:', e); }
    });
    ws.on('close', () => {
      clearTimeout(authTimer);
      clients.delete(client);
      try { onClose(client); } catch (e) { console.error('[net] close handling failed:', e); }
    });
    ws.on('error', () => { /* 'close' follows */ });
  });
  heartbeat = setInterval(() => {
    for (const c of clients) {
      if (!c.alive) { c.ws.terminate(); continue; }
      c.alive = false;
      try { c.ws.ping(); } catch { /* closing */ }
    }
  }, 30_000);
  return wss;
}

// ─────────────────────────────── The world's pulse ───────────────────────────────

let lastTod = '';
const lastWeather = new Map<string, Weather>();

const TOD_LINES: Record<string, string> = {
  dawn: 'The eastern sky pales. Birds start up all at once; another day begins.',
  day: 'The sun climbs clear of the palms and the heat begins to build.',
  dusk: 'The sun drops fast, as it does in these latitudes. Lamps are being lit.',
  night: 'Night comes down. The crickets take up where the birds left off.',
};

/** Dawn and dusk, changes in the weather, and the small sounds of a place. */
function tickAmbience(): void {
  const t = gameTime();
  const outdoors = (p: Player): boolean => {
    const room = world.rooms.get(p.roomId);
    return !!room && isOutdoors(room) && !p.isDown && p.pose !== 'sleeping';
  };
  if (t.timeOfDay !== lastTod) {
    if (lastTod) for (const p of players.values()) if (outdoors(p)) p.send('text', `*${TOD_LINES[t.timeOfDay]}*`);
    lastTod = t.timeOfDay;
  }
  for (const region of world.regions.values()) {
    const w = weatherNow(region.climate);
    const prev = lastWeather.get(region.id);
    lastWeather.set(region.id, w);
    if (!prev || prev === w) continue;
    for (const p of players.values()) {
      if (outdoors(p) && world.rooms.get(p.roomId)?.region === region.id) p.send('text', `*The weather turns. ${weatherText(w, t)}*`);
    }
  }
  for (const roomId of occupiedRooms()) {
    if (!chance(0.12)) continue;
    const room = world.rooms.get(roomId);
    if (!room) continue;
    const pool = [...(room.ambient ?? []), ...(isOutdoors(room) ? world.regions.get(room.region)?.ambient ?? [] : [])];
    if (pool.length) toRoom(roomId, 'text', `*${pick(pool)}*`);
  }
}

const timers: NodeJS.Timeout[] = [];

function every(ms: number, name: string, fn: () => void): void {
  timers.push(setInterval(() => {
    try { fn(); } catch (e) { console.error(`[tick:${name}]`, e); }
  }, ms));
}

export function startTicks(): void {
  if (timers.length) return;
  every(500, 'combat', () => combat.combatTick());
  every(5_000, 'slow', () => { combat.slowTick(); voc.tickBreath(); });
  every(20_000, 'npcs', () => npcs.tickNpcs());
  every(30_000, 'events', () => events.tickEvents());
  every(45_000, 'ambience', () => tickAmbience());
  every(60_000, 'minute', () => {
    events.directorTick();
    items.upkeepItems();
    voc.tickStructures();
    voc.tickExposure();
    voc.tickLights();
  });
  every(600_000, 'sessions', () => { purgeExpiredSessions(); purgeStaleInvites(); });
  events.tickEvents();
}

/** Stop timers, save everyone and close every connection. */
export function shutdownGame(): void {
  for (const t of timers) clearInterval(t);
  timers.length = 0;
  if (heartbeat) { clearInterval(heartbeat); heartbeat = null; }
  for (const p of [...players.values()]) {
    p.send('system', 'The server is going down for a little while. Your journey is saved.');
    try { depart(p, 'fades from sight'); } catch (e) { console.error('[net] could not save a character on shutdown:', e); }
  }
  for (const c of clients) { try { c.ws.close(); } catch { /* gone */ } }
  clients.clear();
  wss?.close();
  wss = null;
}
