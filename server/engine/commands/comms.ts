import db from '../../db';
import * as ch from '../character';
import * as combat from '../combat';
import * as npcs from '../npcs';
import { findPlayerByName, partyOf, players, playersInRoom, toParty, toRoom, type Player } from '../state';
import { cap, fmtDuration } from '../text';
import { world } from '../world';
import { register } from './registry';
import { findFeature } from './features';
import { findMatch, parseTarget } from '../text';
import * as items from '../items';
import { findMob, findNpc, findPlayerHere, visibleGround } from './util';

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

/** [to you, to the target, to the room]. {n} is the actor, {t} the target. */
type TForm = [string, string, string];

interface Social {
  /** To you, with nobody named. */
  self: string;
  /** To the room, with nobody named ({n} is you). */
  room: string;
  /** Directed at someone or something (after a leading at/to/with/for is dropped). */
  at?: TForm;
  /** Directed forms that hang on their preposition: JUMP OVER, LEAN AGAINST, COWER BEHIND. */
  preps?: Record<string, TForm>;
}

/** The common shape: "You smile at {t}." / "{n} smiles at you." / "{n} smiles at {t}." */
const f = (you: string, they: string): TForm => [`You ${you} {t}.`, `{n} ${they} you.`, `{n} ${they} {t}.`];

const SOCIALS: Record<string, Social> = {
  // Courtesies and faces
  smile: { self: 'You smile.', room: '{n} smiles.', at: f('smile at', 'smiles at') },
  grin: { self: 'You grin.', room: '{n} grins.', at: f('grin at', 'grins at') },
  smirk: { self: 'You smirk.', room: '{n} smirks.', at: f('smirk at', 'smirks at') },
  beam: { self: 'You beam.', room: '{n} beams.', at: f('beam at', 'beams at') },
  nod: { self: 'You nod.', room: '{n} nods.', at: f('nod to', 'nods to') },
  bow: { self: 'You bow.', room: '{n} bows.', at: f('bow to', 'bows to'), preps: { before: f('bow low before', 'bows low before') } },
  curtsy: { self: 'You drop a curtsy.', room: '{n} drops a curtsy.', at: f('curtsy to', 'curtsies to') },
  wave: { self: 'You wave.', room: '{n} waves.', at: f('wave to', 'waves to') },
  greet: { self: 'You press your palms together in greeting. "Ayubowan."', room: '{n} presses palms together in greeting. "Ayubowan."', at: ['You greet {t}, palms pressed together. "Ayubowan."', '{n} greets you, palms pressed together. "Ayubowan."', '{n} greets {t}, palms pressed together.'] },
  salute: { self: 'You salute.', room: '{n} salutes.', at: f('salute', 'salutes') },
  thank: { self: 'You give thanks.', room: '{n} gives thanks.', at: ['You thank {t} warmly.', '{n} thanks you warmly.', '{n} thanks {t} warmly.'] },
  wink: { self: 'You wink.', room: '{n} winks.', at: f('wink at', 'winks at') },
  frown: { self: 'You frown.', room: '{n} frowns.', at: f('frown at', 'frowns at') },
  scowl: { self: 'You scowl.', room: '{n} scowls.', at: f('scowl at', 'scowls at') },
  glare: { self: 'You glare about you.', room: '{n} glares about.', at: f('glare at', 'glares at') },
  blush: { self: 'You blush to the ears.', room: '{n} blushes to the ears.', at: f('blush at', 'blushes at') },
  pout: { self: 'You pout.', room: '{n} pouts.', at: f('pout at', 'pouts at') },
  grimace: { self: 'You pull a face.', room: '{n} pulls a face.', at: f('grimace at', 'grimaces at') },
  blink: { self: 'You blink.', room: '{n} blinks.', at: f('blink at', 'blinks at') },
  squint: { self: 'You squint.', room: '{n} squints.', at: f('squint at', 'squints at') },
  stare: { self: 'You stare into the distance.', room: '{n} stares into the distance.', at: f('stare at', 'stares at') },
  gape: { self: 'You gape.', room: '{n} gapes.', at: f('gape at', 'gapes at') },
  eye: { self: 'You look about with a narrowed eye.', room: '{n} looks about with a narrowed eye.', at: ['You eye {t} narrowly.', '{n} eyes you narrowly.', '{n} eyes {t} narrowly.'] },

  // Sounds
  laugh: { self: 'You laugh.', room: '{n} laughs.', at: f('laugh with', 'laughs with'), preps: { 'at': f('laugh at', 'laughs at') } },
  chuckle: { self: 'You chuckle.', room: '{n} chuckles.', at: f('chuckle at', 'chuckles at') },
  giggle: { self: 'You giggle.', room: '{n} giggles.', at: f('giggle at', 'giggles at') },
  snicker: { self: 'You snicker.', room: '{n} snickers.', at: f('snicker at', 'snickers at') },
  cheer: { self: 'You cheer!', room: '{n} cheers!', at: ['You cheer {t} on!', '{n} cheers you on!', '{n} cheers {t} on!'] },
  clap: { self: 'You clap your hands.', room: '{n} claps.', at: ['You applaud {t}.', '{n} applauds you.', '{n} applauds {t}.'] },
  sigh: { self: 'You sigh.', room: '{n} sighs.', at: f('sigh at', 'sighs at') },
  groan: { self: 'You groan.', room: '{n} groans.', at: f('groan at', 'groans at') },
  grumble: { self: 'You grumble under your breath.', room: '{n} grumbles under their breath.', at: f('grumble at', 'grumbles at') },
  mutter: { self: 'You mutter darkly.', room: '{n} mutters darkly.', at: f('mutter at', 'mutters at') },
  gasp: { self: 'You gasp.', room: '{n} gasps.', at: f('gasp at', 'gasps at') },
  hum: { self: 'You hum a tune.', room: '{n} hums a tune.', at: f('hum a tune to', 'hums a tune to') },
  sing: { self: 'You sing a snatch of song.', room: '{n} sings a snatch of song.', at: f('sing to', 'sings to') },
  whistle: { self: 'You whistle a tune.', room: '{n} whistles a tune.', at: f('whistle to', 'whistles to') },
  cough: { self: 'You cough.', room: '{n} coughs.', at: f('cough pointedly at', 'coughs pointedly at') },
  sneeze: { self: 'You sneeze.', room: '{n} sneezes.' },
  sniff: { self: 'You sniff.', room: '{n} sniffs.', at: f('sniff at', 'sniffs at') },
  snort: { self: 'You snort.', room: '{n} snorts.', at: f('snort at', 'snorts at') },
  hiccup: { self: 'You hiccup.', room: '{n} hiccups.' },
  belch: { self: 'You belch like a boatman.', room: '{n} belches like a boatman.' },
  yawn: { self: 'You yawn hugely.', room: '{n} yawns hugely.', at: f('yawn at', 'yawns at') },
  tut: { self: 'You tut.', room: '{n} tuts.', at: f('tut at', 'tuts at') },
  scoff: { self: 'You scoff.', room: '{n} scoffs.', at: f('scoff at', 'scoffs at') },
  sob: { self: 'You sob.', room: '{n} sobs.', at: f('sob on the shoulder of', 'sobs on the shoulder of') },
  weep: { self: 'You weep.', room: '{n} weeps.', at: f('weep for', 'weeps for') },
  whimper: { self: 'You whimper.', room: '{n} whimpers.', at: f('whimper at', 'whimpers at') },
  growl: { self: 'You growl.', room: '{n} growls.', at: f('growl at', 'growls at') },

  // The whole body
  jump: { self: 'You jump up and down.', room: '{n} jumps up and down.', at: f('jump on', 'jumps on'), preps: { over: f('jump over', 'jumps over'), 'away from': f('jump away from', 'jumps away from'), off: f('jump off', 'jumps off'), 'at': f('jump at', 'jumps at') } },
  hop: { self: 'You lightly hop up and down.', room: '{n} lightly hops up and down.', at: f('hop onto', 'hops onto'), preps: { over: f('hop over', 'hops over'), off: f('hop off', 'hops off') } },
  lean: { self: 'You lean from side to side.', room: '{n} leans from side to side.', at: f('lean on', 'leans on'), preps: { against: f('lean against', 'leans against'), 'away from': f('lean away from', 'leans away from'), toward: f('lean toward', 'leans toward'), towards: f('lean toward', 'leans toward') } },
  bounce: { self: 'You bounce on your toes.', room: '{n} bounces on their toes.', at: f('bounce toward', 'bounces toward') },
  skip: { self: 'You skip a few light steps.', room: '{n} skips a few light steps.', at: f('skip around', 'skips around') },
  spin: { self: 'You spin on your heel.', room: '{n} spins on their heel.', at: f('spin toward', 'spins toward') },
  twirl: { self: 'You twirl about.', room: '{n} twirls about.', at: f('twirl', 'twirls') },
  sway: { self: 'You sway gently where you stand.', room: '{n} sways gently where they stand.' },
  stomp: { self: 'You stomp your foot.', room: '{n} stomps their foot.', at: f('stomp toward', 'stomps toward'), preps: { on: f('stomp on', 'stomps on') } },
  pace: { self: 'You pace up and down.', room: '{n} paces up and down.', preps: { around: f('pace around', 'paces around') } },
  fidget: { self: 'You fidget.', room: '{n} fidgets.', at: f('fidget under the gaze of', 'fidgets under the gaze of') },
  slouch: { self: 'You slouch.', room: '{n} slouches.', at: f('slouch against', 'slouches against'), preps: { against: f('slouch against', 'slouches against') } },
  stretch: { self: 'You stretch until your joints crack.', room: '{n} stretches until their joints crack.' },
  shiver: { self: 'You shiver.', room: '{n} shivers.' },
  tremble: { self: 'You tremble.', room: '{n} trembles.', at: f('tremble before', 'trembles before'), preps: { before: f('tremble before', 'trembles before') } },
  shudder: { self: 'You shudder.', room: '{n} shudders.', at: f('shudder at', 'shudders at') },
  flinch: { self: 'You flinch.', room: '{n} flinches.', at: f('flinch away from', 'flinches away from'), preps: { 'away from': f('flinch away from', 'flinches away from') } },
  cower: { self: 'You cower.', room: '{n} cowers.', at: f('cower away from', 'cowers away from'), preps: { behind: f('cower behind', 'cowers behind'), before: f('cower before', 'cowers before') } },
  strut: { self: 'You strut about.', room: '{n} struts about.', preps: { past: f('strut past', 'struts past') } },
  swagger: { self: 'You swagger.', room: '{n} swaggers.', preps: { past: f('swagger past', 'swaggers past') } },
  flex: { self: 'You flex your arms.', room: '{n} flexes their arms.', at: f('flex at', 'flexes at') },
  preen: { self: 'You preen.', room: '{n} preens.', at: f('preen at', 'preens at') },
  dance: { self: 'You dance a few steps.', room: '{n} dances a few steps.', at: f('dance with', 'dances with'), preps: { around: f('dance around', 'dances around') } },
  kneel: { self: 'You kneel.', room: '{n} kneels.', at: f('kneel before', 'kneels before'), preps: { before: f('kneel before', 'kneels before') } },
  grovel: { self: 'You grovel.', room: '{n} grovels.', at: f('grovel before', 'grovels before'), preps: { before: f('grovel before', 'grovels before') } },
  wince: { self: 'You wince.', room: '{n} winces.', at: f('wince at', 'winces at') },
  gulp: { self: 'You gulp.', room: '{n} gulps.', at: f('gulp at', 'gulps at') },

  // Hands upon things (and people)
  point: { self: 'You point.', room: '{n} points.', at: f('point at', 'points at') },
  beckon: { self: 'You beckon.', room: '{n} beckons.', at: f('beckon to', 'beckons to') },
  shake: { self: 'You shake your head.', room: '{n} shakes their head.', at: f('shake hands with', 'shakes hands with'), preps: { 'at': ['You shake your head at {t}.', '{n} shakes their head at you.', '{n} shakes their head at {t}.'] } },
  pat: { self: 'You pat the air soothingly.', room: '{n} pats the air soothingly.', at: ['You pat {t} on the shoulder.', '{n} pats you on the shoulder.', '{n} pats {t} on the shoulder.'] },
  poke: { self: 'You poke at nothing in particular.', room: '{n} pokes at nothing in particular.', at: f('poke', 'pokes') },
  nudge: { self: 'You nudge the air.', room: '{n} elbows the air.', at: f('nudge', 'nudges') },
  tickle: { self: 'You wiggle your fingers menacingly.', room: '{n} wiggles their fingers menacingly.', at: f('tickle', 'tickles') },
  hug: { self: 'You hug yourself.', room: '{n} hugs themself.', at: f('hug', 'hugs') },
  kiss: { self: 'You blow a kiss.', room: '{n} blows a kiss.', at: ["You kiss {t}'s hand.", '{n} kisses your hand.', "{n} kisses {t}'s hand."] },
  comfort: { self: 'You look about for someone to comfort.', room: '{n} looks sympathetic.', at: ["You put a hand on {t}'s shoulder.", '{n} puts a comforting hand on your shoulder.', "{n} puts a hand on {t}'s shoulder."] },
  drum: { self: 'You drum your fingers.', room: '{n} drums their fingers.', preps: { on: ['You drum your fingers on {t}.', '{n} drums their fingers on you.', '{n} drums their fingers on {t}.'] } },
  scratch: { self: 'You scratch your head.', room: '{n} scratches their head.' },
  wipe: { self: 'You wipe your brow.', room: '{n} wipes their brow.' },
  fan: { self: 'You fan yourself.', room: '{n} fans themself.', at: f('fan', 'fans') },
  crack: { self: 'You crack your knuckles.', room: '{n} cracks their knuckles.' },
  twiddle: { self: 'You twiddle your thumbs.', room: '{n} twiddles their thumbs.' },
  toast: { self: 'You raise an imaginary glass.', room: '{n} raises an imaginary glass.', at: ['You raise a toast to {t}.', '{n} raises a toast to you.', '{n} raises a toast to {t}.'] },

  // The inner life
  ponder: { self: 'You ponder.', room: '{n} ponders.', at: f('ponder', 'ponders') },
  pray: { self: 'You bow your head in prayer.', room: '{n} bows their head in prayer.', at: ['You say a prayer for {t}.', '{n} says a prayer for you.', '{n} says a prayer for {t}.'] },
  despair: { self: 'You despair.', room: '{n} despairs.', at: f('despair of', 'despairs of') },
  shrug: { self: 'You shrug.', room: '{n} shrugs.', at: f('shrug at', 'shrugs at') },
};

/** Gestures the island's people take kindly to. */
const COURTESIES = new Set(['greet', 'bow', 'smile', 'thank', 'salute', 'curtsy', 'wave']);

/** The label put into a gesture for something that is not a person. */
function thingLabel(name: string): string {
  return /^(the|a|an|some|your)\s/i.test(name) ? name : `the ${name}`;
}

export function social(p: Player, verb: string, arg: string): boolean {
  const s = SOCIALS[verb];
  if (!s) return false;

  // A leading preposition can pick a form of its own: JUMP OVER CRATE, LEAN AGAINST WALL.
  let form = s.at;
  let name = arg.trim();
  if (s.preps) {
    for (const prep of Object.keys(s.preps).sort((a, b) => b.length - a.length)) {
      const re = new RegExp(`^${prep}\\s+`, 'i');
      if (re.test(name)) { form = s.preps[prep]; name = name.replace(re, ''); break; }
    }
  }
  if (form === s.at) name = name.replace(/^(at|to|with|for|on|upon)\s+/i, '').trim();

  const bare = (): void => {
    p.send('chat', s.self);
    for (const o of playersInRoom(p.roomId)) if (o !== p && hears(o, p)) o.send('chat', s.room.replace('{n}', p.name));
  };
  if (!name || !form) { bare(); return true; }

  // Who or what is named: a player, one of the island's people, a creature, a thing carried or lying about, or part of the room itself.
  const other = findPlayerHere(p, name);
  const npc = other ? undefined : findNpc(p, name);
  let tname = other ? other.name : npc ? npcs.npcLabel(p, npc) : '';
  if (!tname) {
    const mob = findMob(p, name);
    if (mob) tname = thingLabel(mob.def.name);
  }
  if (!tname) {
    const spec = parseTarget(name);
    const item = findMatch(spec, [...items.heldBy(p.id), ...items.wornBy(p.id), ...visibleGround(p)], i => items.matchNames(i));
    if (item) tname = thingLabel(item.def.name);
  }
  if (!tname) {
    const room = world.rooms.get(p.roomId);
    const feat = room ? findFeature(p, room, name.toLowerCase().split(/\s+/).filter(Boolean)) : undefined;
    if (feat) tname = thingLabel(feat.name);
  }
  if (!tname) { p.send('error', 'You do not see that here.'); return true; }

  p.send('chat', form[0].replace('{t}', tname));
  if (other && hears(other, p)) other.send('chat', form[1].replace('{n}', p.name));
  for (const o of playersInRoom(p.roomId)) {
    if (o !== p && o !== other && hears(o, p)) o.send('chat', form[2].replace('{n}', p.name).replace('{t}', tname));
  }
  if (npc && COURTESIES.has(verb)) {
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

export function hasSocial(verb: string): boolean {
  return verb in SOCIALS;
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
register(['socials', 'gestures'], p => p.send('text', `**Gestures** (add a name to direct one: BOW ARJUN)\n  ${socialNames().sort().join(', ')}`), { cat: 'Talking', usage: 'SOCIALS — list the gestures you can make.', free: true });

export function partyChat(p: Player, arg: string): void {
  const party = partyOf(p);
  if (!party) { p.send('text', 'You are not in a party.'); return; }
  const text = cleanChat(arg);
  if (!text || tooFast(p)) return;
  toParty(party, 'chat', `[Party] ${p.name}: ${text}`);
  combat.chatLog('party', p, text);
}
register(['pt', 'psay', 'gt'], (p, arg) => partyChat(p, arg), { cat: 'Party', usage: 'PT <message> — speak to your party wherever they are.', free: true });

