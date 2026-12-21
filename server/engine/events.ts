import db, { getWorldState, setWorldState } from '../db';
import * as ch from './character';
import { DAYS_PER_MONTH, DAYS_PER_YEAR, gameMinutes, gameTime, gameTimeAt, MONTHS } from './clock';
import { config } from '../config';
import * as items from './items';
import { mobs, mobsInRoom, players, removeMob, toAll, toRegion, type Player } from './state';
import { cap, chance, clamp, fmtDuration, listJoin, money, pick, pluralize, rand } from './text';
import type { CreatureDef, EventDef, Id, ItemDef, QuestDef } from './types';
import { revertOverride, saveOverride, world } from './world';

/**
 * The evolving world: scheduled festivals and competitions with scoreboards and prizes,
 * all-time record boards, rumors, shifting markets, posted bounties, and the director
 * that keeps things stirring (procedurally, or with an AI model if one is configured).
 */

/* eslint-disable @typescript-eslint/no-var-requires */
const combatMod = () => require('./combat') as typeof import('./combat');
const aiMod = () => require('./ai') as typeof import('./ai');
/* eslint-enable @typescript-eslint/no-var-requires */

interface EventRow { id: number; def_id: string; status: string; started_at: number; ends_at: number; data: string }

interface ActiveEvent { row: EventRow; def: EventDef }
let active: ActiveEvent[] = [];

function msPerGameHour(): number {
  return 60 * config.secondsPerGameMinute * 1000;
}

export function loadEvents(): void {
  const rows = db.prepare("SELECT * FROM events WHERE status = 'active'").all() as EventRow[];
  active = [];
  for (const row of rows) {
    const def = world.events.get(row.def_id);
    if (def) active.push({ row, def });
    else db.prepare("UPDATE events SET status = 'ended' WHERE id = ?").run(row.id);
  }
  ch.setXpBonusHook(() => eventMod('xp'));
}

export function activeEvents(): ActiveEvent[] {
  return active;
}
export function isEventActive(defId: Id): boolean {
  return active.some(a => a.def.id === defId);
}
/** Combined multiplier from all running events for a modifier key. */
export function eventMod(key: 'xp' | 'gather' | 'fish' | 'price' | 'gems' | 'sell'): number {
  let m = 1;
  for (const a of active) m *= a.def.mods?.[key] ?? 1;
  return m;
}

// ─────────────────────────────── Starting and ending ───────────────────────────────


/** Event news travels no further than the ground it concerns: a regional event speaks to its region, an island-wide one to all. */
function announce(def: EventDef, message: string): void {
  const where = def.region ?? (def.score?.region && world.regions.has(def.score.region) ? def.score.region : undefined);
  if (where && world.regions.has(where)) toRegion(where, 'event', message);
  else toAll('event', message);
}

/** While the world is paused, nothing opens and whatever runs is wound up.
 * The island starts quiet: the keeper resumes events from the admin page when ready. */
export function eventsPaused(): boolean {
  return !!getWorldState<boolean>('events_paused', true);
}
export function setEventsPaused(on: boolean): void {
  setWorldState('events_paused', on);
}

export function startEvent(defId: Id, gameHours?: number, key?: string): ActiveEvent | null {
  if (eventsPaused()) return null;
  const def = world.events.get(defId);
  if (!def || isEventActive(defId)) return null;
  const hours = gameHours ?? def.schedule?.hours ?? 6;
  const now = Date.now();
  const ends = now + hours * msPerGameHour();
  const info = db.prepare('INSERT INTO events (def_id, status, started_at, ends_at, data) VALUES (?, ?, ?, ?, ?)')
    .run(defId, 'active', now, ends, JSON.stringify({ key: key ?? null }));
  const row: EventRow = { id: Number(info.lastInsertRowid), def_id: defId, status: 'active', started_at: now, ends_at: ends, data: '{}' };
  const ev = { row, def };
  active.push(ev);
  announce(def, `**${def.name}** — ${def.start}${def.score ? '\n(EVENTS for details, SCORES to see the standings.)' : ''}`);
  ch.logDeed('event', `${def.name} began.`);
  spawnEventCreatures(ev);
  return ev;
}

function deliver(p: Player, prize: { coins?: number; xp?: number; items?: [Id, number][]; title?: string }, message: string): void {
  const got: string[] = [];
  if (prize.coins) { ch.addCoins(p, prize.coins); got.push(money(prize.coins)); }
  for (const [id, qty] of prize.items ?? []) {
    const def = world.items.get(id);
    if (!def) continue;
    const res = items.giveItem(ch.receiver(p), id, qty, items.freshState(def, 75));
    got.push((res.inst ? items.nameOf(res.inst, { qty }) : def.name) + (res.ground ? ' (at your feet)' : ''));
  }
  p.send('event', `${message}${got.length ? ` You receive ${listJoin(got)}.` : ''}`);
  // A prize is worth more to a seasoned hand, but never more than a good part of a level.
  if (prize.xp) ch.gainXp(p, Math.min(Math.round(prize.xp * (1 + p.level / 10)), Math.round(ch.xpToNext(p.level) * 0.6)));
  if (prize.title) ch.addTitle(p, prize.title);
  ch.savePlayer(p);
}

function award(characterId: string, prize: { coins?: number; xp?: number; items?: [Id, number][]; title?: string }, message: string): void {
  const online = players.get(characterId);
  if (online) { deliver(online, prize, message); return; }
  db.prepare('INSERT INTO pending_rewards (character_id, coins, xp, items, title, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(characterId, prize.coins ?? 0, prize.xp ?? 0, JSON.stringify(prize.items ?? []), prize.title ?? null, message, Date.now());
}

/** Hand over anything won while the character was away. */
export function deliverPending(p: Player): void {
  const rows = db.prepare('SELECT * FROM pending_rewards WHERE character_id = ? ORDER BY id').all(p.id) as
    { id: number; coins: number; xp: number; items: string; title: string | null; message: string }[];
  for (const r of rows) {
    let list: [Id, number][] = [];
    try { list = JSON.parse(r.items) as [Id, number][]; } catch { /* none */ }
    db.prepare('DELETE FROM pending_rewards WHERE id = ?').run(r.id);
    deliver(p, { coins: r.coins, xp: r.xp, items: list, title: r.title ?? undefined }, r.message);
  }
}

export function endEvent(ev: ActiveEvent): void {
  active = active.filter(a => a !== ev);
  db.prepare("UPDATE events SET status = 'ended' WHERE id = ?").run(ev.row.id);
  for (const m of [...mobs.values()]) if (m.eventId === ev.row.id && !m.targetId) removeMob(m);

  const def = ev.def;
  let summary = '';
  if (def.score) {
    const scores = db.prepare('SELECT character_id, character_name, score, detail FROM event_scores WHERE event_id = ? AND score > 0 ORDER BY score DESC, updated_at ASC')
      .all(ev.row.id) as { character_id: string; character_name: string; score: number; detail: string | null }[];
    // Only a score that reaches the event's mark can take a prize; the rest are thanked for taking part.
    const mark = def.score.min ?? 0;
    const placed = scores.filter(s => s.score >= mark);
    if (scores.length) {
      const podium = placed.slice(0, 3).map((s, i) => `${['First', 'Second', 'Third'][i]}: ${s.character_name} (${fmtScore(s.score, def)}${s.detail ? `, ${s.detail}` : ''})`);
      summary = placed.length ? `\n${podium.join('  •  ')}` : `\nNo one reached the mark of ${fmtScore(mark, def)}, so the purse is held over.`;
      placed.forEach((s, i) => {
        const prize = (def.prizes ?? []).find(pz => pz.rank === i + 1);
        if (i === 0) setRecord({ id: s.character_id, name: s.character_name }, 'events_won', 1, def.name, 'sum');
        if (prize) award(s.character_id, prize, `**${def.name}:** you placed ${ordinal(i + 1)}!`);
        else if (def.participation) award(s.character_id, def.participation, `**${def.name}:** thank you for taking part.`);
      });
      if (def.participation) for (const s of scores) if (s.score < mark) award(s.character_id, def.participation, `**${def.name}:** thank you for taking part.`);
      if (placed.length) {
        ch.logDeed('event', `${placed[0].character_name} won ${def.name}.`);
        addRumor(`${placed[0].character_name} carried off the honours at ${def.name}.`, 'event');
      }
    } else {
      summary = '\nNo one took part this time.';
    }
  }
  announce(def, `**${def.name}** — ${def.end}${summary}`);
}

function ordinal(n: number): string {
  return n === 1 ? 'first' : n === 2 ? 'second' : n === 3 ? 'third' : `${n}th`;
}

function fmtScore(score: number, def: EventDef): string {
  const n = Math.round(score * 10) / 10;
  const label = def.score?.label ?? 'points';
  // Labels are written in the plural ("bouts won", "stones washed"); one of them drops the s.
  return `${n} ${n === 1 ? label.replace(/^(\w+[^s\W])s\b/, '$1') : label}`;
}

function spawnEventCreatures(ev: ActiveEvent): void {
  for (const s of ev.def.spawns ?? []) {
    const here = mobsInRoom(s.room).filter(m => m.eventId === ev.row.id && m.def.id === s.creature).length;
    for (let i = here; i < s.max; i++) combatMod().spawnMob(s.creature, s.room, true, null, ev.row.id);
  }
}

// ─────────────────────────────── Schedule ───────────────────────────────

function hashChance(defId: string, day: number): number {
  let h = day * 2654435761;
  for (let i = 0; i < defId.length; i++) h = (h ^ defId.charCodeAt(i)) * 16777619;
  return ((h >>> 0) % 10000) / 10000;
}

function scheduledOn(def: EventDef, dayIndex: number): boolean {
  const s = def.schedule;
  if (!s || dayIndex < 0) return false;
  const t = gameTimeAt(dayIndex * 1440);
  if (s.months && !s.months.includes(t.month)) return false;
  if (s.days) { if (!s.days.includes(t.day)) return false; }
  else if (s.everyDays) { if ((dayIndex - (s.offset ?? 0)) % s.everyDays !== 0) return false; }
  else return false;
  if (s.chance !== undefined && hashChance(def.id, dayIndex) >= s.chance) return false;
  return true;
}

/** Runs every half minute: open scheduled events whose window covers now, close finished ones. */
export function tickEvents(): void {
  const now = Date.now();
  if (eventsPaused()) {
    for (const ev of [...active]) endEvent(ev);
    return;
  }
  for (const ev of [...active]) {
    if (now >= ev.row.ends_at) endEvent(ev);
    else spawnEventCreatures(ev);
  }
  const minutes = gameMinutes();
  const today = Math.floor(minutes / 1440);
  const started = getWorldState<Record<string, number>>('event_started', {});
  let changed = false;
  for (const def of world.events.values()) {
    const s = def.schedule;
    if (!s || isEventActive(def.id)) continue;
    const span = Math.ceil(s.hours / 24);
    for (let back = 0; back <= span; back++) {
      const day = today - back;
      if (!scheduledOn(def, day)) continue;
      const startMin = day * 1440 + s.hour * 60;
      const endMin = startMin + s.hours * 60;
      if (minutes < startMin || minutes >= endMin) continue;
      if (started[def.id] === day) break;
      started[def.id] = day;
      changed = true;
      startEvent(def.id, (endMin - minutes) / 60, `${def.id}:${day}`);
      break;
    }
  }
  if (changed) setWorldState('event_started', started);
}

/** The next few scheduled events, for the EVENTS command. */
export function upcomingEvents(limit = 6): { def: EventDef; inGameHours: number }[] {
  const minutes = gameMinutes();
  const today = Math.floor(minutes / 1440);
  const out: { def: EventDef; inGameHours: number }[] = [];
  for (const def of world.events.values()) {
    const s = def.schedule;
    if (!s || isEventActive(def.id)) continue;
    for (let d = today; d < today + DAYS_PER_YEAR; d++) {
      if (!scheduledOn(def, d)) continue;
      const startMin = d * 1440 + s.hour * 60;
      if (startMin <= minutes) continue;
      out.push({ def, inGameHours: (startMin - minutes) / 60 });
      break;
    }
  }
  out.sort((a, b) => a.inGameHours - b.inGameHours);
  return out.slice(0, limit);
}

function whenText(gameHours: number): string {
  const real = gameHours * 60 * config.secondsPerGameMinute;
  if (gameHours < 24) return `in ${Math.max(1, Math.round(gameHours))} hour${Math.round(gameHours) === 1 ? '' : 's'} (about ${fmtDuration(real)} from now)`;
  const days = Math.round(gameHours / 24);
  return `in ${days} day${days === 1 ? '' : 's'} (about ${fmtDuration(real)} from now)`;
}

export function eventsText(): string {
  const lines: string[] = [];
  if (eventsPaused()) return 'The island is quiet: no festivals, fairs or competitions are being held for the present.';
  if (active.length) {
    lines.push('**Happening now**');
    for (const a of active) {
      const left = Math.max(0, (a.row.ends_at - Date.now()) / 1000);
      lines.push(`  **${a.def.name}** — ${a.def.desc} *(ends in about ${fmtDuration(left)})*`);
    }
  } else {
    lines.push('Nothing out of the ordinary is afoot just now.');
  }
  const next = upcomingEvents();
  if (next.length) {
    lines.push('**Coming up**');
    for (const n of next) lines.push(`  ${n.def.name} — ${whenText(n.inGameHours)}`);
  }
  lines.push('(SCORES shows competition standings; RECORDS shows the all-time boards; NEWS for the talk of the island.)');
  return lines.join('\n');
}

// ─────────────────────────────── Scores and records ───────────────────────────────

function upsertScore(eventId: number, p: Player, value: number, mode: 'sum' | 'max', detail?: string): void {
  const row = db.prepare('SELECT score FROM event_scores WHERE event_id = ? AND character_id = ?').get(eventId, p.id) as { score: number } | undefined;
  const now = Date.now();
  if (!row) {
    db.prepare('INSERT INTO event_scores (event_id, character_id, character_name, score, detail, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(eventId, p.id, p.name, value, detail ?? null, now);
    return;
  }
  if (mode === 'sum') {
    db.prepare('UPDATE event_scores SET score = score + ?, character_name = ?, updated_at = ? WHERE event_id = ? AND character_id = ?').run(value, p.name, now, eventId, p.id);
  } else if (value > row.score) {
    db.prepare('UPDATE event_scores SET score = ?, detail = ?, character_name = ?, updated_at = ? WHERE event_id = ? AND character_id = ?').run(value, detail ?? null, p.name, now, eventId, p.id);
  }
}

/** Add points directly to a running event (used by scripted effects). */
export function addScore(p: Player, eventDefId: Id, points: number, mode: 'sum' | 'max'): void {
  const ev = active.find(a => a.def.id === eventDefId);
  if (!ev) return;
  upsertScore(ev.row.id, p, points, mode);
  p.send('event', `*${ev.def.name}: +${points} ${ev.def.score?.label ?? 'points'}.*`);
}

/** Report a scorable deed; any running competition that counts it updates its board. */
export function scoreEvent(p: Player, type: NonNullable<EventDef['score']>['type'], targetId: string, amount: number, tags?: string[], detail?: string): void {
  for (const ev of active) {
    const s = ev.def.score;
    if (!s || s.type !== type) continue;
    if (s.target) {
      const ok = s.target.startsWith('tag:') ? (tags ?? []).includes(s.target.slice(4)) : s.target === targetId;
      if (!ok) continue;
    }
    if (s.region && world.rooms.get(p.roomId)?.region !== s.region) continue;
    upsertScore(ev.row.id, p, amount, s.mode, detail);
    if (s.mode === 'sum' || amount > 0) p.send('event', `*${ev.def.name}: ${s.mode === 'max' ? `entered — ${Math.round(amount * 10) / 10}` : `+${Math.round(amount * 10) / 10}`} ${s.label}.*`);
  }
}

export function setRecord(p: { id: string; name: string }, board: string, score: number, detail: string, mode: 'max' | 'set' | 'sum'): boolean {
  const row = db.prepare('SELECT score FROM records WHERE board = ? AND character_id = ?').get(board, p.id) as { score: number } | undefined;
  const now = Date.now();
  if (!row) {
    db.prepare('INSERT INTO records (board, character_id, character_name, score, detail, updated_at) VALUES (?, ?, ?, ?, ?, ?)').run(board, p.id, p.name, score, detail, now);
    return true;
  }
  if (mode === 'max' && score <= row.score) return false;
  const value = mode === 'sum' ? row.score + score : score;
  db.prepare('UPDATE records SET score = ?, detail = ?, character_name = ?, updated_at = ? WHERE board = ? AND character_id = ?').run(value, detail, p.name, now, board, p.id);
  return true;
}

export function topRecord(board: string): { character_name: string; score: number; detail: string | null } | undefined {
  return db.prepare('SELECT character_name, score, detail FROM records WHERE board = ? ORDER BY score DESC LIMIT 1').get(board) as
    { character_name: string; score: number; detail: string | null } | undefined;
}

export const BOARDS: Record<string, { title: string; unit: string }> = {
  biggest_fish: { title: 'Heaviest fish landed', unit: 'lb' },
  duel_rating: { title: 'Duelling', unit: 'rating' },
  gems_found: { title: 'Gems washed from the gravel', unit: 'gems' },
  finest_gem: { title: 'Finest gem cut', unit: 'value' },
  crafts: { title: 'Things made by hand', unit: 'made' },
  events_won: { title: 'Competitions won', unit: 'wins' },
  discoveries: { title: 'Discoveries', unit: 'found' },
  pearls: { title: 'Pearls brought up', unit: 'pearls' },
};

export function scoresText(p: Player, arg: string): string {
  const q = arg.trim().toLowerCase();
  if (!active.some(a => a.def.score)) {
    return 'No competition is running at the moment. (EVENTS shows what is coming; RECORDS shows the all-time boards.)';
  }
  const out: string[] = [];
  for (const ev of active) {
    if (!ev.def.score) continue;
    if (q && !ev.def.name.toLowerCase().includes(q)) continue;
    const rows = db.prepare('SELECT character_id, character_name, score, detail FROM event_scores WHERE event_id = ? AND score > 0 ORDER BY score DESC, updated_at ASC LIMIT 10')
      .all(ev.row.id) as { character_id: string; character_name: string; score: number; detail: string | null }[];
    out.push(`**${ev.def.name}** — ends in about ${fmtDuration(Math.max(0, (ev.row.ends_at - Date.now()) / 1000))}`);
    if (!rows.length) out.push('  No scores yet. The field is wide open.');
    rows.forEach((r, i) => out.push(`  ${i + 1}. ${r.character_name}${r.character_id === p.id ? ' (you)' : ''} — ${fmtScore(r.score, ev.def)}${r.detail ? ` (${r.detail})` : ''}`));
    const prizes = (ev.def.prizes ?? []).map(pz => `${ordinal(pz.rank)}: ${[pz.coins ? money(pz.coins) : '', ...(pz.items ?? []).map(([id]) => world.items.get(id)?.name ?? id), pz.title ? `title "${pz.title}"` : ''].filter(Boolean).join(', ')}`);
    if (prizes.length) out.push(`  Prizes — ${prizes.join('; ')}`);
    if (ev.def.score.min) out.push(`  (To take a prize you must reach at least ${fmtScore(ev.def.score.min, ev.def)}.)`);
  }
  return out.join('\n');
}

export function recordsText(p: Player, arg: string): string {
  const q = arg.trim().toLowerCase().replace(/\s+/g, '_');
  const boards = Object.keys(BOARDS).filter(b => !q || b.includes(q) || BOARDS[b].title.toLowerCase().includes(arg.trim().toLowerCase()));
  if (!boards.length) return `There is no such record board. Boards: ${Object.values(BOARDS).map(b => b.title).join(', ')}.`;
  const out: string[] = [];
  for (const b of boards) {
    const rows = db.prepare('SELECT character_id, character_name, score, detail FROM records WHERE board = ? ORDER BY score DESC LIMIT ?')
      .all(b, boards.length === 1 ? 10 : 3) as { character_id: string; character_name: string; score: number; detail: string | null }[];
    out.push(`**${BOARDS[b].title}**`);
    if (!rows.length) out.push('  No one has made their mark yet.');
    rows.forEach((r, i) => out.push(`  ${i + 1}. ${r.character_name}${r.character_id === p.id ? ' (you)' : ''} — ${Math.round(r.score * 10) / 10} ${BOARDS[b].unit}${r.detail ? ` (${r.detail})` : ''}`));
  }
  return out.join('\n');
}

// ─────────────────────────────── Rumors and markets ───────────────────────────────

export function addRumor(text: string, source: string, gameHours = 36): void {
  const now = Date.now();
  db.prepare('INSERT INTO rumors (text, source, created_at, expires_at) VALUES (?, ?, ?, ?)').run(text.slice(0, 400), source, now, now + gameHours * msPerGameHour());
  db.prepare('DELETE FROM rumors WHERE expires_at < ? OR id NOT IN (SELECT id FROM rumors ORDER BY id DESC LIMIT 40)').run(now);
}
export function currentRumors(limit = 6): string[] {
  return (db.prepare('SELECT text FROM rumors WHERE expires_at > ? ORDER BY id DESC LIMIT ?').all(Date.now(), limit) as { text: string }[]).map(r => r.text);
}
export function randomRumor(): string | null {
  const all = currentRumors(12);
  return all.length ? pick(all) : null;
}

/** Trade-good tags whose prices drift from town to town. */
export const MARKET_TAGS = ['spice', 'gem', 'fish', 'cloth', 'liquor', 'grain', 'salt', 'ironware', 'hide', 'timber', 'pearl', 'herb'];

type Market = Record<string, Record<string, number>>;
let market: Market | null = null;
function marketState(): Market {
  if (!market) market = getWorldState<Market>('market', {});
  return market;
}
/** Price multiplier for an item's tags in a region (1 = normal). */
export function marketFactor(regionId: Id, tags: string[] | undefined): number {
  if (!tags?.length) return 1;
  const r = marketState()[regionId];
  if (!r) return 1;
  let m = 1;
  for (const t of tags) if (r[t]) m *= r[t];
  return clamp(m, 0.5, 2);
}
export function setMarket(regionId: Id, tag: string, factor: number): void {
  const m = marketState();
  (m[regionId] ??= {})[tag] = clamp(Math.round(factor * 100) / 100, 0.5, 2);
  if (Math.abs(m[regionId][tag] - 1) < 0.05) delete m[regionId][tag];
  setWorldState('market', m);
}
export function marketText(regionId: Id): string {
  const r = marketState()[regionId] ?? {};
  const high = Object.entries(r).filter(([, v]) => v > 1.1).map(([k]) => goods(k)[0]);
  const low = Object.entries(r).filter(([, v]) => v < 0.9).map(([k]) => goods(k)[0]);
  if (!high.length && !low.length) return 'Prices here are steady.';
  return [high.length ? `Dear here just now: ${listJoin(high)}.` : '', low.length ? `Cheap here just now: ${listJoin(low)}.` : ''].filter(Boolean).join(' ');
}

// ─────────────────────────────── Bounties (posted, time-limited quests) ───────────────────────────────

type Bounties = Record<string, number>;

export function activeBounties(): QuestDef[] {
  const b = getWorldState<Bounties>('bounties', {});
  return Object.keys(b).map(id => world.quests.get(id)).filter((q): q is QuestDef => !!q);
}

export function postBounty(quest: QuestDef, gameHours: number, source: string): void {
  const b = getWorldState<Bounties>('bounties', {});
  b[quest.id] = Date.now() + gameHours * msPerGameHour();
  setWorldState('bounties', b);
  saveOverride('quests', quest.id, quest, source);
  world.quests.set(quest.id, quest);
  toAll('event', `*A new notice goes up on the boards:* **${quest.name}** — ${quest.desc} (BOUNTIES to read them, ACCEPT to take one.)`);
}

function expireBounties(): void {
  const b = getWorldState<Bounties>('bounties', {});
  const now = Date.now();
  let changed = false;
  for (const [id, until] of Object.entries(b)) {
    if (until > now) continue;
    delete b[id];
    changed = true;
    revertOverride('quests', id);
    world.quests.delete(id);
    for (const p of players.values()) {
      if (p.quests.get(id)?.status === 'active') {
        p.quests.delete(id);
        ch.saveQuest(p, id);
        p.send('quest', '*A notice you had taken up has been torn down — too late.*');
      }
    }
    db.prepare("DELETE FROM character_quests WHERE quest_id = ? AND status = 'active'").run(id);
  }
  if (changed) setWorldState('bounties', b);
}

export function bountyTimeLeft(id: Id): number {
  const b = getWorldState<Bounties>('bounties', {});
  return Math.max(0, ((b[id] ?? 0) - Date.now()) / 1000);
}

let bountySeq = 0;

/** Build a bounty from simple parameters, checking everything against the live world. Returns null if invalid. */
export function makeBounty(spec: { kind: 'hunt' | 'supply'; target: string; qty: number; title?: string; blurb?: string }): QuestDef | null {
  const qty = clamp(Math.round(spec.qty), 2, 20);
  const stamp = `${Math.floor(gameMinutes() / 60)}_${bountySeq++}`;
  if (spec.kind === 'hunt') {
    const c = world.creatures.get(spec.target);
    // Not the protected, not a boss, and not a creature with a name of its own: there is only one Grey Boar.
    // Nor one that is abroad only by night, in a storm or while some event lasts: a hunter must be able to find it.
    if (!c || c.protected || c.behavior === 'boss' || c.article === '' || !spawnedCreatureIds().includes(c.id)) return null;
    const many = pluralize(c.name);
    // Beasts are put down; robbers and deserters are beaten and driven off, which is what a fight with them comes to.
    const person = !!c.tags?.includes('human');
    const name = (spec.title ?? `Wanted: ${cap(many)}`).slice(0, 60);
    return {
      id: `bounty_${c.id}_${stamp}`, name, level: c.level, category: 'bounty',
      desc: (spec.blurb ?? (person ? `The magistrates will pay for ${qty} ${many} beaten and driven off the roads.` : `The headmen will pay for ${qty} ${many} put down.`)).slice(0, 240),
      offer: '', complete: 'The bounty is paid without quibble.',
      objectives: [{ id: 'hunt', type: 'kill', target: c.id, qty, text: person ? `Drive off ${qty} ${many}` : `Put down ${qty} ${many}` }],
      rewards: { xp: Math.round(c.xp * qty * 0.6), coins: Math.round((12 + c.level * 6) * qty) },
    };
  }
  const item = world.items.get(spec.target);
  if (!item || item.bound || item.unique || item.fixed || item.value <= 0 || item.value > 400 || item.tags?.includes('contraband')) return null;
  const many = items.refLabel(item.id, 2);
  const name = (spec.title ?? `Wanted: ${cap(many)}`).slice(0, 60);
  // The garrison's commissary buys what can be eaten; anything else is wanted by the merchants.
  const buyer = item.type === 'food' ? 'The commissariat is short of' : 'The merchants of the Pettah are short of';
  return {
    id: `bounty_${item.id}_${stamp}`, name, level: Math.max(1, item.level ?? 1), category: 'bounty',
    desc: (spec.blurb ?? `${buyer} ${many}: ${qty} wanted, and good prices paid.`).slice(0, 240),
    offer: '', complete: 'A runner from the buyers finds you out, counts the goods and pays over the money.',
    objectives: [{ id: 'supply', type: 'have', target: item.id, qty, text: `Get together ${qty} ${many}` }],
    rewards: { xp: 30 + qty * 12, coins: Math.round(item.value * qty * 1.8) + 24 },
  };
}

// ─────────────────────────────── The director ───────────────────────────────

function onlineLevels(): number[] {
  return [...players.values()].map(p => p.level);
}

/** Creatures to be met with in the ordinary way: somewhere they turn up whatever the hour, the weather or the state of a quest. */
function spawnedCreatureIds(): Id[] {
  const ids = new Set<Id>();
  for (const r of world.rooms.values()) for (const s of r.spawns ?? []) if (!s.if) ids.add(s.creature);
  return [...ids];
}

/**
 * Creatures a reward might be posted for. The headmen pay for what troubles people: beasts that
 * attack, robbers, vermin. Nobody posts a reward for herons.
 */
export function huntCandidates(): CreatureDef[] {
  const nuisance = (c: CreatureDef) => ['territorial', 'aggressive', 'pack'].includes(c.behavior) || !!c.tags?.includes('vermin');
  return spawnedCreatureIds().map(id => world.creatures.get(id))
    .filter((c): c is CreatureDef => !!c && !c.protected && c.behavior !== 'boss' && c.article !== '' && nuisance(c));
}

/** Goods a buyer might post a notice for: cheap, plentiful, and nothing the law would ask about. */
export function supplyCandidates(): ItemDef[] {
  return [...world.items.values()].filter(i => ['material', 'food'].includes(i.type) && i.value > 0 && i.value <= 60
    && !i.bound && !i.unique && !i.fixed && (i.stack ?? 1) > 1 && !i.tags?.includes('contraband'));
}

/** A market tag as people speak of it, and whether it takes a plural verb. */
const GOODS: Record<string, [string, boolean]> = { gem: ['gems', true], hide: ['hides', true], pearl: ['pearls', true], herb: ['herbs', true] };
function goods(tag: string): [string, boolean] {
  return GOODS[tag] ?? [tag, false];
}

/** A region's name as it falls in the middle of a sentence: "the Kelani Valley", "Rajarata". */
function inSentence(regionName: string): string {
  return regionName.split(',')[0].replace(/^The\b/, 'the');
}

const RUMOR_TEMPLATES = [
  'They say the {good} merchants of {town} are {mood} this week.',
  'A fisherman swears he saw lights moving on the water at the dark of the moon.',
  'The elephants are restless in the low country. The old people say rain is coming.',
  'A pedlar from the hills says the King\'s men are counting muskets again.',
  'Someone has been digging by night near the old ruins. Treasure-hunters, or worse.',
  'The price of salt is the talk of every market from here to the hills.',
  'A Company clerk let slip that an Indiaman is overdue from Madras.',
  'They say a leopard has been taking goats on the edge of the cinnamon gardens.',
  'An astrologer in the Pettah is telling everyone that this is an auspicious season for new ventures.',
  'The toddy tappers say the palms have never given so freely.',
];

/** One procedural "beat": a rumor, a market shift, perhaps a bounty or a surprise event. */
export function proceduralBeat(): void {
  const regions = [...world.regions.values()];
  if (!regions.length) return;
  const region = pick(regions);
  const tag = pick(MARKET_TAGS);
  const up = chance(0.5);
  const applied: string[] = [];
  const [good, plural] = goods(tag);
  const where = inSentence(region.name);
  setMarket(region.id, tag, up ? 1 + rand(15, 45) / 100 : 1 - rand(15, 35) / 100);
  addRumor(up ? `${cap(good)} ${plural ? 'are' : 'is'} fetching high prices in ${where} — the buyers cannot get enough.`
    : `The markets of ${where} are glutted with ${good}; ${plural ? 'they are' : 'it is'} going for a song.`, 'market');
  applied.push(`market: ${good} ${up ? 'dear' : 'cheap'} in ${where}`);

  if (chance(0.6)) {
    const deeds = ch.recentDeeds(5).filter(d => d.kind !== 'event');
    if (deeds.length && chance(0.5)) addRumor(`People are talking: ${pick(deeds).text}`, 'deeds');
    else addRumor(pick(RUMOR_TEMPLATES).replace('{town}', where).replace('{good}', tag).replace('{mood}', pick(['grumbling', 'prospering', 'feuding', 'hoarding'])), 'world');
    applied.push('a new rumour');
  }

  if (activeBounties().length < 3 && chance(0.7)) {
    const levels = onlineLevels();
    const avg = levels.length ? levels.reduce((a, b) => a + b, 0) / levels.length : 3;
    let quest: QuestDef | null = null;
    if (chance(0.6)) {
      const pool = huntCandidates().filter(c => Math.abs(c.level - avg) <= 5);
      if (pool.length) quest = makeBounty({ kind: 'hunt', target: pick(pool).id, qty: rand(4, 8) });
    } else {
      const pool = supplyCandidates();
      if (pool.length) quest = makeBounty({ kind: 'supply', target: pick(pool).id, qty: rand(4, 10) });
    }
    if (quest) { postBounty(quest, 24, 'director'); applied.push(`bounty: ${quest.name}`); }
  }

  const surprises = [...world.events.values()].filter(e => e.director && !isEventActive(e.id));
  if (surprises.length && chance(0.2) && !active.some(a => a.def.director)) {
    const surprise = pick(surprises);
    if (startEvent(surprise.id)) applied.push(`event: ${surprise.name}`);
  }

  // The keeper's page shows what the director has been doing, whichever director it was.
  const log = getWorldState<{ at: number; applied: string[]; summary: string }[]>('director_log', []);
  log.push({ at: Date.now(), applied, summary: `Built-in director — ${applied.join('; ')}.` });
  setWorldState('director_log', log.slice(-30));
}

/** What the director has lately done, oldest first: the keeper's page shows it. */
export function directorLog(): { at: number; applied: string[]; summary: string }[] {
  return getWorldState<{ at: number; applied: string[]; summary: string }[]>('director_log', []);
}

let lastBeat = 0;

/** Called every minute. Stirs the world every so often while anyone is playing. */
export function directorTick(): void {
  expireBounties();
  if (eventsPaused() || players.size === 0) return;
  const every = Number(getWorldState<number>('director_minutes', 12)) * 60000;
  const now = Date.now();
  if (lastBeat === 0) { lastBeat = now - every + 90000; return; }
  if (now - lastBeat < every) return;
  lastBeat = now;
  aiMod().directorBeat().then(done => { if (!done) proceduralBeat(); }).catch(() => proceduralBeat());
}

/** A snapshot of the world for the news command and the AI director. */
export function worldSummary(): {
  date: string; season: string; active: string[]; upcoming: string[]; rumors: string[]; deeds: string[]; online: number;
} {
  const t = gameTime();
  return {
    date: `${t.day} ${MONTHS[t.month - 1]} ${t.year}, ${String(t.hour).padStart(2, '0')}:00, moon ${t.moon}${t.day === DAYS_PER_MONTH ? ' (dark)' : ''}`,
    season: t.season,
    active: active.map(a => a.def.name),
    upcoming: upcomingEvents(4).map(u => `${u.def.name} in ${Math.round(u.inGameHours)} game hours`),
    rumors: currentRumors(6),
    deeds: ch.recentDeeds(8).map(d => d.text),
    online: players.size,
  };
}

export function newsText(p: Player): string {
  const rumors = currentRumors(6);
  const deeds = ch.recentDeeds(5);
  const region = world.rooms.get(p.roomId)?.region ?? '';
  const out: string[] = ['**The talk of the island**'];
  if (active.length) out.push(`  Now: ${active.map(a => a.def.name).join(', ')}.`);
  if (rumors.length) for (const r of rumors) out.push(`  • ${r}`);
  else out.push('  Nothing much is being said. A quiet season.');
  if (deeds.length) { out.push('**Lately**'); for (const d of deeds) out.push(`  • ${d.text}`); }
  out.push(`**Market** — ${marketText(region)}`);
  return out.join('\n');
}
