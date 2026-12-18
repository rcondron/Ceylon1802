import db from '../../db';
import * as ch from '../character';
import * as combat from '../combat';
import * as npcs from '../npcs';
import { findPlayerByName, partyOf, players, playersInRoom, toParty, toRoom, type Player } from '../state';
import { cap, fmtDuration } from '../text';
import { world } from '../world';
import { register } from './registry';
import { findNpc, findPlayerHere } from './util';

/** Talking: to the room, to one person, to the island at large — and the small gestures in between. */

/** Tidy player-written text: one line, no markup that could imitate the game's own voice. */
export function cleanChat(raw: string, max = 300): string {
  return raw.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/[*`_~<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
}

/** At most six lines in eight seconds. */
function tooFast(p: Player): boolean {
  const now = Date.now();
  p.chatTimes = p.chatTimes.filter(t => now - t < 8000);
  if (p.chatTimes.length >= 6) { p.send('error', 'You are talking too fast. Draw breath.'); return true; }
  p.chatTimes.push(now);
  return false;
}

function muted(p: Player, channel: string): boolean {
  return (p.data.muted ?? []).includes(channel);
}

function hears(listener: Player, speaker: Player): boolean {
  return !listener.ignores.has(speaker.id);
}

export function say(p: Player, raw: string): void {
  const text = cleanChat(raw);
  if (!text) { p.send('text', 'Say what?'); return; }
  if (tooFast(p)) return;
  const end = /[.!?]$/.test(text) ? '' : '.';
  const verb = text.endsWith('?') ? 'ask' : text.endsWith('!') ? 'exclaim' : 'say';
  p.send('chat', `You ${verb}, "${text}${end}"`);
  for (const o of playersInRoom(p.roomId)) {
    if (o !== p && hears(o, p)) o.send('chat', `${p.name} ${verb}s, "${text}${end}"`);
  }
  combat.chatLog('say', p, text);
  // Someone you are in conversation with takes it as addressed to them.
  if (p.convo && p.convo.until > Date.now()) {
    const npc = npcs.npcsInRoom(p.roomId).find(n => n.id === p.convo?.npcId);
    if (npc) npcs.converse(p, npc, text);
  }
}

function whisper(p: Player, arg: string): void {
  const m = arg.match(/^(?:to\s+)?(\S+)\s+(.+)$/i);
  if (!m) { p.send('text', 'Whisper to whom, and what? (WHISPER <player> <words>)'); return; }
  const other = findPlayerHere(p, m[1]);
  if (!other) { p.send('error', 'You do not see them here.'); return; }
  const text = cleanChat(m[2]);
  if (!text || tooFast(p)) return;
  p.send('chat', `You whisper to ${other.name}, "${text}"`);
  if (hears(other, p)) other.send('chat', `${p.name} whispers to you, "${text}"`);
  toRoom(p.roomId, 'text', `${p.name} whispers something to ${other.name}.`, [p, other]);
  combat.chatLog('whisper', p, `(to ${other.name}) ${text}`);
}

function shout(p: Player, raw: string): void {
  const text = cleanChat(raw);
  if (!text) { p.send('text', 'Shout what?'); return; }
  if (tooFast(p)) return;
  const wait = ch.cooldownLeft(p, 'shout');
  if (wait > 0) { p.send('text', 'You are still getting your breath back from the last one.'); return; }
  ch.setCooldown(p, 'shout', 8);
  const room = world.rooms.get(p.roomId);
  p.send('chat', `You shout, "${text.toUpperCase()}"`);
  toRoom(p.roomId, 'chat', `${p.name} shouts, "${text.toUpperCase()}"`, [p, ...playersInRoom(p.roomId).filter(o => !hears(o, p))]);
  if (room) {
    for (const o of players.values()) {
      if (o.roomId === p.roomId || !hears(o, p)) continue;
      if (world.rooms.get(o.roomId)?.region === room.region) o.send('chat', `From somewhere nearby, ${p.name} shouts, "${text.toUpperCase()}"`);
    }
  }
  combat.chatLog('shout', p, text);
}

function tell(p: Player, arg: string): void {
  const m = arg.match(/^(\S+)\s+(.+)$/);
  if (!m) { p.send('text', 'Tell whom what? (TELL <player> <message>)'); return; }
  const other = findPlayerByName(m[1]);
  if (!other) {
    // "tell" is also how people address the folk around them.
    const npc = findNpc(p, m[1]);
    if (npc) { npcs.converse(p, npc, m[2]); return; }
    p.send('error', `Nobody called "${m[1]}" is in the world just now.`);
    return;
  }
  if (other === p) { p.send('text', 'You mutter to yourself.'); return; }
  const text = cleanChat(m[2]);
  if (!text || tooFast(p)) return;
  p.send('chat', `[To ${other.name}] ${text}`);
  if (hears(other, p) && !muted(other, 'tell')) {
    other.send('chat', `[From ${p.name}] ${text}`);
    other.lastTellFrom = p.id;
  }
  combat.chatLog('tell', p, `(to ${other.name}) ${text}`);
}

function reply(p: Player, arg: string): void {
  const other = p.lastTellFrom ? players.get(p.lastTellFrom) : undefined;
  if (!other) { p.send('text', 'Nobody has sent you word lately (or they have gone).'); return; }
  tell(p, `${other.name} ${arg}`);
}

function channel(p: Player, name: string, label: string, raw: string): void {
  const text = cleanChat(raw);
  if (!text) { p.send('text', `${label} what? (${name.toUpperCase()} <message>; CHANNELS to switch channels on or off.)`); return; }
  if (muted(p, name)) { p.send('text', `You have the ${name} channel switched off. (CHANNELS ${name.toUpperCase()} to switch it on.)`); return; }
  if (tooFast(p)) return;
  const line = `[${label}] ${p.name}: ${text}`;
  for (const o of players.values()) {
    if (muted(o, name) || !hears(o, p)) continue;
    o.send('chat', line, { channel: name });
  }
  combat.chatLog(name, p, text);
}

function emote(p: Player, raw: string): void {
  const text = cleanChat(raw, 200);
  if (!text) { p.send('text', 'Do what? (EMOTE <action>, e.g. EMOTE leans on the rail and watches the harbour.)'); return; }
  if (tooFast(p)) return;
  const line = `${p.name} ${text}${/[.!?]$/.test(text) ? '' : '.'}`;
  for (const o of playersInRoom(p.roomId)) if (o === p || hears(o, p)) o.send('chat', line);
  combat.chatLog('emote', p, text);
}

// ─────────────────────────────── Gestures ───────────────────────────────

/** [to self, to room] and [to self, to target, to room] forms. {n} actor, {t} target. */
const SOCIALS: Record<string, [string, string, string, string, string]> = {
  smile: ['You smile.', '{n} smiles.', 'You smile at {t}.', '{n} smiles at you.', '{n} smiles at {t}.'],
  grin: ['You grin.', '{n} grins.', 'You grin at {t}.', '{n} grins at you.', '{n} grins at {t}.'],
  nod: ['You nod.', '{n} nods.', 'You nod to {t}.', '{n} nods to you.', '{n} nods to {t}.'],
  bow: ['You bow.', '{n} bows.', 'You bow to {t}.', '{n} bows to you.', '{n} bows to {t}.'],
  wave: ['You wave.', '{n} waves.', 'You wave to {t}.', '{n} waves to you.', '{n} waves to {t}.'],
  laugh: ['You laugh.', '{n} laughs.', 'You laugh with {t}.', '{n} laughs with you.', '{n} laughs with {t}.'],
  shrug: ['You shrug.', '{n} shrugs.', 'You shrug at {t}.', '{n} shrugs at you.', '{n} shrugs at {t}.'],
  frown: ['You frown.', '{n} frowns.', 'You frown at {t}.', '{n} frowns at you.', '{n} frowns at {t}.'],
  sigh: ['You sigh.', '{n} sighs.', 'You sigh at {t}.', '{n} sighs at you.', '{n} sighs at {t}.'],
  cheer: ['You cheer!', '{n} cheers!', 'You cheer {t} on!', '{n} cheers you on!', '{n} cheers {t} on!'],
  clap: ['You clap your hands.', '{n} claps.', 'You applaud {t}.', '{n} applauds you.', '{n} applauds {t}.'],
  salute: ['You salute.', '{n} salutes.', 'You salute {t}.', '{n} salutes you.', '{n} salutes {t}.'],
  thank: ['You give thanks.', '{n} gives thanks.', 'You thank {t} warmly.', '{n} thanks you warmly.', '{n} thanks {t} warmly.'],
  greet: ['You press your palms together in greeting. "Ayubowan."', '{n} presses palms together in greeting. "Ayubowan."', 'You greet {t}, palms pressed together. "Ayubowan."', '{n} greets you, palms pressed together. "Ayubowan."', '{n} greets {t}, palms pressed together.'],
  point: ['You point.', '{n} points.', 'You point at {t}.', '{n} points at you.', '{n} points at {t}.'],
  wink: ['You wink.', '{n} winks.', 'You wink at {t}.', '{n} winks at you.', '{n} winks at {t}.'],
  beckon: ['You beckon.', '{n} beckons.', 'You beckon to {t}.', '{n} beckons to you.', '{n} beckons to {t}.'],
  yawn: ['You yawn hugely.', '{n} yawns hugely.', 'You yawn at {t}.', '{n} yawns at you.', '{n} yawns at {t}.'],
  dance: ['You dance a few steps.', '{n} dances a few steps.', 'You dance with {t}.', '{n} dances with you.', '{n} dances with {t}.'],
  kneel: ['You kneel.', '{n} kneels.', 'You kneel before {t}.', '{n} kneels before you.', '{n} kneels before {t}.'],
  stretch: ['You stretch until your joints crack.', '{n} stretches.', 'You stretch.', '{n} stretches.', '{n} stretches.'],
  whistle: ['You whistle a tune.', '{n} whistles a tune.', 'You whistle to {t}.', '{n} whistles to you.', '{n} whistles to {t}.'],
  glare: ['You glare about you.', '{n} glares about.', 'You glare at {t}.', '{n} glares at you.', '{n} glares at {t}.'],
  pray: ['You bow your head in prayer.', '{n} bows their head in prayer.', 'You say a prayer for {t}.', '{n} says a prayer for you.', '{n} says a prayer for {t}.'],
  shiver: ['You shiver.', '{n} shivers.', 'You shiver.', '{n} shivers.', '{n} shivers.'],
  chuckle: ['You chuckle.', '{n} chuckles.', 'You chuckle at {t}.', '{n} chuckles at you.', '{n} chuckles at {t}.'],
  comfort: ['You look about for someone to comfort.', '{n} looks sympathetic.', 'You put a hand on {t}\'s shoulder.', '{n} puts a comforting hand on your shoulder.', '{n} puts a hand on {t}\'s shoulder.'],
};

export function social(p: Player, verb: string, arg: string): boolean {
  const s = SOCIALS[verb];
  if (!s) return false;
  const name = arg.replace(/^(at|to|with|for)\s+/i, '').trim();
  if (!name) {
    p.send('chat', s[0]);
    for (const o of playersInRoom(p.roomId)) if (o !== p && hears(o, p)) o.send('chat', s[1].replace('{n}', p.name));
    return true;
  }
  const other = findPlayerHere(p, name);
  const npc = other ? undefined : findNpc(p, name);
  if (!other && !npc) { p.send('error', 'You do not see them here.'); return true; }
  const tname = other ? other.name : npcs.npcLabel(p, npc as NonNullable<typeof npc>);
  p.send('chat', s[2].replace('{t}', tname));
  if (other && hears(other, p)) other.send('chat', s[3].replace('{n}', p.name));
  for (const o of playersInRoom(p.roomId)) {
    if (o !== p && o !== other && hears(o, p)) o.send('chat', s[4].replace('{n}', p.name).replace('{t}', tname));
  }
  if (npc && ['greet', 'bow', 'smile', 'thank', 'salute'].includes(verb)) {
    const mem = ch.npcMemory(p, npc.id);
    if (ch.cooldownLeft(p, `courtesy:${npc.id}`) <= 0 && mem.affinity < 15) {
      ch.setCooldown(p, `courtesy:${npc.id}`, 1800);
      mem.affinity += 1;
      ch.saveNpcMemory(p, npc.id);
    }
    p.send('npc', `${cap(tname)} returns the courtesy.`);
  }
  return true;
}

export function socialNames(): string[] {
  return Object.keys(SOCIALS);
}

// ─────────────────────────────── Who, ignore, report ───────────────────────────────

function who(p: Player): void {
  const list = [...players.values()].sort((x, y) => y.level - x.level || x.name.localeCompare(y.name));
  const lines = list.map(o => {
    const region = world.regions.get(world.rooms.get(o.roomId)?.region ?? '')?.name ?? '';
    const party = o.partyId && o.partyId === p.partyId && o !== p ? ' [party]' : '';
    return `  ${o.name}${o.title ? `, ${o.title}` : ''} — level ${o.level}${region ? ` — ${region}` : ''}${party}${o.isAdmin ? ' [admin]' : ''}`;
  });
  p.send('text', `**Abroad on the island (${list.length})**\n${lines.join('\n')}`);
}

function ignore(p: Player, arg: string, on: boolean): void {
  const name = arg.trim();
  if (!name) {
    if (!p.ignores.size) { p.send('text', 'You are ignoring nobody. (IGNORE <player>)'); return; }
    const rows = db.prepare(`SELECT name FROM characters WHERE id IN (${[...p.ignores].map(() => '?').join(',')})`).all(...p.ignores) as { name: string }[];
    p.send('text', `You are ignoring: ${rows.map(r => r.name).join(', ')}. (UNIGNORE <player> to stop.)`);
    return;
  }
  const row = db.prepare('SELECT id, name FROM characters WHERE name = ?').get(name) as { id: string; name: string } | undefined;
  if (!row) { p.send('error', 'There is no character of that name.'); return; }
  if (row.id === p.id) { p.send('text', 'You cannot ignore yourself, tempting as it may be.'); return; }
  if (on) {
    p.ignores.add(row.id);
    db.prepare('INSERT OR IGNORE INTO ignores (character_id, ignored_id) VALUES (?, ?)').run(p.id, row.id);
    p.send('text', `You will no longer hear ${row.name}. (UNIGNORE ${row.name} to undo.)`);
  } else {
    p.ignores.delete(row.id);
    db.prepare('DELETE FROM ignores WHERE character_id = ? AND ignored_id = ?').run(p.id, row.id);
    p.send('text', `You will hear ${row.name} again.`);
  }
}

function report(p: Player, arg: string): void {
  const m = arg.match(/^(\S+)\s+(.{5,})$/);
  if (!m) { p.send('text', 'REPORT <player> <what happened> — sends a note to the game\'s keepers. Please say plainly what happened.'); return; }
  const row = db.prepare('SELECT id, name, account_id FROM characters WHERE name = ?').get(m[1]) as { id: string; name: string; account_id: string } | undefined;
  if (!row) { p.send('error', 'There is no character of that name.'); return; }
  const wait = ch.cooldownLeft(p, 'report');
  if (wait > 0) { p.send('text', `You have just sent a report. (Another in ${fmtDuration(wait)}.)`); return; }
  ch.setCooldown(p, 'report', 120);
  db.prepare('INSERT INTO reports (id, reporter_character_id, target_account_id, target_character_name, reason) VALUES (?, ?, ?, ?, ?)')
    .run(`rep_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`, p.id, row.account_id, row.name, cleanChat(m[2], 500));
  p.send('system', `Your report about ${row.name} has been sent. Thank you — you can also IGNORE them.`);
}

function channels(p: Player, arg: string): void {
  const all = ['ooc', 'trade', 'tell'];
  const name = arg.trim().toLowerCase();
  const off = (p.data.muted ??= []);
  if (!name) {
    p.send('text', `**Channels**\n${all.map(c => `  ${c.toUpperCase()} — ${off.includes(c) ? 'off' : 'on'}`).join('\n')}\n(CHANNELS <name> to switch one on or off.)`);
    return;
  }
  if (!all.includes(name)) { p.send('error', `There is no such channel. (${all.join(', ')})`); return; }
  if (off.includes(name)) { p.data.muted = off.filter(c => c !== name); p.send('text', `The ${name} channel is now on.`); }
  else { off.push(name); p.send('text', `The ${name} channel is now off.`); }
  p.dirty = true;
}

// ─────────────────────────────── Commands ───────────────────────────────

register(['say', "'", '"'], (p, arg) => say(p, arg), { cat: 'Talking', usage: "SAY <words> (or ' <words>) — speak to everyone in the room.", free: true });
register(['whisper'], (p, arg) => whisper(p, arg), { cat: 'Talking', usage: 'WHISPER <player> <words> — for their ears only (they must be in the room).', free: true });
register(['shout', 'yell'], (p, arg) => shout(p, arg), { cat: 'Talking', usage: 'SHOUT <words> — heard across the district.', busy: true, asleep: false });
register(['tell', 't', 'msg'], (p, arg) => tell(p, arg), { cat: 'Talking', usage: 'TELL <player> <message> — a private word to anyone in the world.', free: true });
register(['reply', 'r'], (p, arg) => reply(p, arg), { cat: 'Talking', usage: 'REPLY <message> — answer the last TELL you received.', free: true });
register(['ooc', 'chat', 'gossip'], (p, arg) => channel(p, 'ooc', 'OOC', arg), { cat: 'Talking', usage: 'OOC <message> — the out-of-character channel, heard by all players.', free: true });
register(['trade', 'auction'], (p, arg) => channel(p, 'trade', 'Trade', arg), { cat: 'Trade', usage: 'TRADE <message> — the world-wide buying and selling channel.', free: true, exact: true });
register(['emote', 'me', ':', 'pose'], (p, arg) => emote(p, arg), { cat: 'Talking', usage: 'EMOTE <action> — describe something your character does.', busy: true });
register(['who', 'players'], p => who(p), { cat: 'Talking', usage: 'WHO — who else is in the world.', free: true });
register(['ignore'], (p, arg) => ignore(p, arg, true), { cat: 'Talking', usage: 'IGNORE <player> — stop hearing them. IGNORE alone lists whom you ignore.', free: true });
register(['unignore'], (p, arg) => ignore(p, arg, false), { free: true });
register(['report'], (p, arg) => report(p, arg), { cat: 'Talking', usage: 'REPORT <player> <reason> — tell the keepers about bad behaviour.', free: true });
register(['channels', 'channel'], (p, arg) => channels(p, arg), { cat: 'Talking', usage: 'CHANNELS [name] — see or switch chat channels.', free: true });
register(['socials', 'gestures'], p => p.send('text', `**Gestures** (add a name to direct one: BOW ARJUN)\n  ${socialNames().join(', ')}`), { cat: 'Talking', usage: 'SOCIALS — list the gestures you can make.', free: true });

export function partyChat(p: Player, arg: string): void {
  const party = partyOf(p);
  if (!party) { p.send('text', 'You are not in a party.'); return; }
  const text = cleanChat(arg);
  if (!text || tooFast(p)) return;
  toParty(party, 'chat', `[Party] ${p.name}: ${text}`);
  combat.chatLog('party', p, text);
}
register(['pt', 'psay', 'gt'], (p, arg) => partyChat(p, arg), { cat: 'Party', usage: 'PT <message> — speak to your party wherever they are.', free: true });

