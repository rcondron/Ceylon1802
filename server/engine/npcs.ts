import * as ch from './character';
import { apply, check, fillText, resolveText } from './cond';
import { gameTime } from './clock';
import * as events from './events';
import * as items from './items';
import * as quests from './quests';
import { occupiedRooms, playersInRoom, toRoom, type Player } from './state';
import { cap, chance, clamp, fold, listJoin, matchScore, matchesWords, money, pick, pluralize, rand } from './text';
import type { Id, ItemDef, NpcDef, QuestDef, ShopEntry, Text, TopicDef, TransportDef } from './types';
import { world } from './world';

/**
 * Non-player characters: where they are (schedules), what they say (topics, memory,
 * gifts, ambient talk) and the services they offer (shops, training, healing, banking…).
 */

/* eslint-disable @typescript-eslint/no-var-requires */
const aiMod = () => require('./ai') as typeof import('./ai');
/* eslint-enable @typescript-eslint/no-var-requires */

// ─────────────────────────────── Presence and schedules ───────────────────────────────

const location = new Map<Id, Id>();
const doing = new Map<Id, Text | undefined>();
const byRoom = new Map<Id, Set<Id>>();
type Shift = NonNullable<NpcDef['schedule']>[number];
/** The schedule entry each NPC is currently following (none = at their usual post). */
const shift = new Map<Id, Shift | undefined>();

function scheduledSpot(npc: NpcDef, hour: number): { room: Id; doing?: Text; entry?: Shift } {
  for (const s of npc.schedule ?? []) {
    const within = s.from <= s.to ? hour >= s.from && hour < s.to : hour >= s.from || hour < s.to;
    if (within) return { room: s.room, doing: s.doing ?? (s.room === npc.room ? npc.doing : undefined), entry: s };
  }
  return { room: npc.room, doing: npc.doing };
}

function setLocation(npc: NpcDef, room: Id, activity?: Text): void {
  const prev = location.get(npc.id);
  if (prev) byRoom.get(prev)?.delete(npc.id);
  location.set(npc.id, room);
  doing.set(npc.id, activity);
  if (room) {
    let set = byRoom.get(room);
    if (!set) { set = new Set(); byRoom.set(room, set); }
    set.add(npc.id);
  }
}

export function initNpcs(): void {
  location.clear(); doing.clear(); byRoom.clear(); shift.clear();
  const hour = gameTime().hour;
  for (const npc of world.npcs.values()) {
    const spot = scheduledSpot(npc, hour);
    shift.set(npc.id, spot.entry);
    setLocation(npc, spot.room, spot.doing);
  }
}

export function npcsInRoom(roomId: Id): NpcDef[] {
  const out: NpcDef[] = [];
  for (const id of byRoom.get(roomId) ?? []) {
    const n = world.npcs.get(id);
    if (n) out.push(n);
  }
  return out;
}
export function npcLocation(npcId: Id): Id | undefined {
  return location.get(npcId) || undefined;
}
/** What the NPC is seen doing just now, as this onlooker sees it. */
export function npcActivity(npc: NpcDef, p: Player): string | undefined {
  return resolveText(doing.get(npc.id), { p, npcId: npc.id }) || undefined;
}

/** How a player sees an NPC: by name once introduced, otherwise by description. */
export function npcLabel(p: Player, npc: NpcDef): string {
  if (!npc.short) return npc.name;
  return ch.npcMemory(p, npc.id).met ? npc.name : npc.short;
}
export function npcNames(npc: NpcDef): string[] {
  return [npc.name, npc.short ?? '', ...(npc.keywords ?? [])];
}

// ─────────────────────────────── Ambient life ───────────────────────────────

const lastBark = new Map<Id, number>();
const lastHail = new Map<string, number>();

export interface Pronouns { they: string; them: string; their: string; s: string; are: string; do: string }
const PRONOUNS: Record<'he' | 'she' | 'they', Pronouns> = {
  he: { they: 'he', them: 'him', their: 'his', s: 's', are: 'is', do: 'does' },
  she: { they: 'she', them: 'her', their: 'her', s: 's', are: 'is', do: 'does' },
  they: { they: 'they', them: 'them', their: 'their', s: '', are: 'are', do: 'do' },
};
/** The words narration uses for this person; `s`, `are` and `do` make the verb agree ("he counts", "they count"). */
export function pronouns(npc: NpcDef): Pronouns {
  return PRONOUNS[npc.pronoun ?? 'they'];
}

/** Runs every 20 seconds: move NPCs along their schedules and let them talk. */
export function tickNpcs(): void {
  const hour = gameTime().hour;
  for (const npc of world.npcs.values()) {
    if (!npc.schedule?.length) continue;
    const spot = scheduledSpot(npc, hour);
    const prev = location.get(npc.id) ?? '';
    const was = shift.get(npc.id);
    shift.set(npc.id, spot.entry);
    if (spot.room === prev) { doing.set(npc.id, spot.doing); continue; }
    if (prev) toRoom(prev, 'text', spot.entry?.leave ?? `${npc.name} ${spot.room ? 'heads off' : `takes ${pronouns(npc).their} leave for the day`}.`);
    setLocation(npc, spot.room, spot.doing);
    // Someone coming back from an absence (an entry with no room) is announced by that entry's `arrive` line.
    if (spot.room) toRoom(spot.room, 'text', spot.entry?.arrive ?? (was && !was.room ? was.arrive : undefined) ?? `${npc.name} arrives.`);
  }

  const now = Date.now();
  for (const roomId of occupiedRooms()) {
    const here = npcsInRoom(roomId);
    if (!here.length) continue;
    if (now - (lastBark.get(roomId) ?? 0) < 70000 || !chance(0.3)) continue;
    const npc = pick(here);
    const audience = playersInRoom(roomId);
    if (!audience.length) continue;
    const ctx = { p: audience[0], npcId: npc.id };
    let line: string | undefined;
    if (chance(0.15)) {
      const rumor = events.randomRumor();
      if (rumor) line = `${npc.name} remarks, "${rumor}"`;
    }
    if (!line && events.activeEvents().length && chance(0.2)) {
      const g = events.activeEvents().flatMap(a => a.def.gossip ?? []);
      if (g.length) line = `${npc.name} says, "${pick(g)}"`;
    }
    if (!line) {
      const pool = (npc.barks ?? []).filter(b => typeof b === 'string' || check(b.if, ctx));
      if (!pool.length) continue;
      const b = pick(pool);
      const text = fillText(typeof b === 'string' ? b : b.text, ctx);
      line = /^["“]/.test(text) ? `${npc.name} says, ${text}` : text.includes(npc.name) ? text : `${npc.name} ${text}`;
    }
    lastBark.set(roomId, now);
    for (const pl of audience) pl.send('npc', line);
  }
}

/** Called when a player walks into a room: people who know them may say hello; some object to bare steel. */
export function onPlayerEnter(p: Player): void {
  const now = Date.now();
  const room = world.rooms.get(p.roomId);
  for (const npc of npcsInRoom(p.roomId)) {
    const key = `${npc.id}:${p.id}`;
    if (now - (lastHail.get(key) ?? 0) < 300000) continue;
    const armed = items.heldBy(p.id).some(i => i.def.weapon && !i.def.tool?.length);
    if (armed && npc.react?.weapon && (room?.flags ?? []).some(f => f === 'safe' || f === 'sacred' || f === 'indoors')) {
      lastHail.set(key, now);
      p.send('npc', `${cap(npcLabel(p, npc))} eyes your drawn weapon. "${npc.react.weapon}"`);
      continue;
    }
    const mem = p.npc.get(npc.id);
    if (!mem?.met || !chance(0.35)) continue;
    lastHail.set(key, now);
    const line = mem.affinity <= -20 && npc.react?.disliked ? npc.react.disliked
      : mem.affinity >= 30 && npc.react?.friend ? npc.react.friend
        : npc.react?.returning;
    if (line) p.send('npc', `${npc.name} looks up. "${fillText(line, { p, npcId: npc.id })}"`);
    else p.send('npc', `${npc.name} ${pick(['nods to you', 'raises a hand in greeting', 'glances up and gives you a nod of recognition'])}.`);
  }
}

// ─────────────────────────────── Conversation ───────────────────────────────

export function say(p: Player, npc: NpcDef, text: string, data?: unknown): void {
  // Whatever is spoken may address the listener by name, wherever in the content it was written.
  p.send('npc', `**${npc.name}** says, "${fillText(text, { p, npcId: npc.id })}"`, data);
}

function visibleTopics(p: Player, npc: NpcDef): TopicDef[] {
  const ctx = { p, npcId: npc.id };
  const seen = new Set<string>();
  const out: TopicDef[] = [];
  for (const t of npc.topics) {
    if (t.hidden || seen.has(t.keys[0]) || !check(t.if, ctx)) continue;
    seen.add(t.keys[0]);
    out.push(t);
  }
  return out;
}

function serviceHints(npc: NpcDef): string[] {
  const s = npc.services;
  const out: string[] = [];
  if (npc.shop) out.push('LIST to see goods, BUY and SELL to trade');
  if (s?.train) out.push('TRAIN to learn');
  if (s?.heal) out.push('HEAL to be tended');
  if (s?.inn) out.push('RENT a bed');
  if (s?.bank) out.push('DEPOSIT, WITHDRAW, BALANCE and VAULT');
  if (s?.pawn) out.push('PAWN a thing for ready money, REDEEM it later');
  if (s?.appraise) out.push('APPRAISE an item');
  if (s?.transport?.length) out.push('TRAVEL to see where they can take you');
  if (s?.game) out.push('PLAY for a game');
  if (s?.recipes?.length) out.push('LEARN to see what they can teach');
  return out;
}

function topicData(p: Player, npc: NpcDef): { npc: string; topics: string[] } {
  return { npc: npc.name, topics: visibleTopics(p, npc).map(t => t.label ?? t.keys[0]) };
}

/** Hand in every finished quest this NPC accepts. Returns true if anything was completed or is awaiting a choice. */
function turnInQuests(p: Player, npc: NpcDef): boolean {
  let any = false;
  for (const quest of quests.readyFor(p, npc.id)) {
    any = true;
    if (quest.rewards.choice?.length) {
      p.pendingChoice = { questId: quest.id, npcId: npc.id };
      say(p, npc, resolveText(quest.complete, { p, npcId: npc.id }));
      const opts = quest.rewards.choice.map((id, i) => `${i + 1}. ${world.items.get(id)?.name ?? id}`).join('   ');
      p.send('quest', `Choose your reward for **${quest.name}**: ${opts}\n(CHOOSE <number>)`);
      return true;
    }
    say(p, npc, resolveText(quest.complete, { p, npcId: npc.id }));
    quests.completeQuest(p, quest);
    const mem = ch.npcMemory(p, npc.id);
    mem.affinity = clamp(mem.affinity + 5, -100, 100);
    ch.saveNpcMemory(p, npc.id);
    if (quest.next && world.quests.has(quest.next)) {
      const next = world.quests.get(quest.next) as QuestDef;
      if (quests.canOffer(p, next) && next.giver === npc.id) {
        p.send('quest', `${npc.name} has more work for you: **${next.name}**. (ACCEPT ${next.name.toUpperCase()})`);
        // A plain ACCEPT now means this, whatever else is on offer in the room.
        p.session.offered = next.id;
      }
    }
  }
  return any;
}

export function chooseReward(p: Player, arg: string): void {
  const pending = p.pendingChoice;
  if (!pending) { p.send('error', 'You have no reward waiting to be chosen.'); return; }
  const quest = world.quests.get(pending.questId);
  const npc = world.npcs.get(pending.npcId);
  if (!quest || !npc || npcLocation(npc.id) !== p.roomId) { p.send('error', 'You need to be with the person rewarding you.'); return; }
  const options = quest.rewards.choice ?? [];
  const n = parseInt(arg, 10);
  let choice = Number.isFinite(n) ? options[n - 1] : undefined;
  if (!choice) choice = options.find(id => (world.items.get(id)?.name ?? '').toLowerCase().includes(arg.trim().toLowerCase()) && arg.trim());
  if (!choice) { p.send('error', `Choose one of: ${options.map((id, i) => `${i + 1}. ${world.items.get(id)?.name ?? id}`).join(', ')}.`); return; }
  p.pendingChoice = null;
  quests.completeQuest(p, quest, choice);
}

/** The greeting that fits, and whether it is the general one (said to anybody) rather than one written for a circumstance. */
function chooseGreeting(npc: NpcDef, ctx: { p: Player; npcId: Id }): { text: string; general: boolean } {
  const g = npc.greeting;
  if (!g) return { text: '', general: true };
  if (typeof g === 'string') return { text: fillText(g, ctx), general: true };
  for (const v of g) if (check(v.if, ctx)) return { text: fillText(v.text, ctx), general: v.if === undefined };
  return { text: '', general: true };
}

/** TALK: greet an NPC, settle finished business, and hear what they can talk about. */
export function greet(p: Player, npc: NpcDef): void {
  const ctx = { p, npcId: npc.id };
  const mem = ch.npcMemory(p, npc.id);
  const first = !mem.met;
  p.convo = { npcId: npc.id, until: Date.now() + 180000 };
  toRoom(p.roomId, 'text', `${p.name} speaks with ${npc.name}.`, p);

  const turnedIn = turnInQuests(p, npc);
  if (!turnedIn) {
    const chosen = chooseGreeting(npc, ctx);
    let greeting = chosen.text;
    if (!first && mem.affinity >= 30 && npc.react?.friend) greeting = fillText(npc.react.friend, ctx);
    else if (!first && mem.affinity <= -20 && npc.react?.disliked) greeting = fillText(npc.react.disliked, ctx);
    // An introduction is made once. A face already known gets the shorter word kept for it,
    // unless there is something particular to say (a greeting written for the circumstances).
    else if (!first && chosen.general && npc.react?.returning) greeting = fillText(npc.react.returning, ctx);
    say(p, npc, greeting || '...');
  }
  if (first) {
    mem.met = true;
    if (npc.short) p.send('text', `*You now know ${npc.short} as ${npc.name}.*`);
  }
  mem.talks = (mem.talks ?? 0) + 1;
  mem.lastDay = gameTime().dayIndex;
  ch.saveNpcMemory(p, npc.id);
  quests.questEvent(p, 'talk', npc.id, 1, {});
  showPrompts(p, npc);
}

/** What a person has for this character just now: work, subjects of conversation, services. */
export function showPrompts(p: Player, npc: NpcDef): void {
  const lines: string[] = [];
  const offers = quests.availableFrom(p, npc.id);
  if (offers.length) lines.push(`**Work on offer:** ${offers.map(q => `${q.name} (level ${q.level})`).join(', ')} — ASK ABOUT WORK, or ACCEPT <name>.`);
  // Someone with one piece of work, just spoken to: a plain ACCEPT means theirs, whoever else in the room has work.
  if (offers.length === 1) p.session.offered = offers[0].id;
  else if (offers.length > 1 && p.session.offered && !offers.some(q => q.id === p.session.offered)) delete p.session.offered;
  const inHand = quests.activeWith(p, npc.id).filter(q => !quests.isReady(p, q.id));
  for (const q of inHand) if (q.progress) lines.push(`*About ${q.name}:* "${q.progress}"`);
  const topics = visibleTopics(p, npc);
  if (topics.length) lines.push(`You could ask about: ${topics.map(t => `**${t.label ?? t.keys[0]}**`).join(', ')}.`);
  const hints = serviceHints(npc);
  if (hints.length) lines.push(`(${hints.join('; ')}.)`);
  if (lines.length) p.send('text', lines.join('\n'), topicData(p, npc));
  else p.send('text', `${npc.name} has nothing more to say just now.`);
}

function findTopic(p: Player, npc: NpcDef, text: string): TopicDef | undefined {
  const ctx = { p, npcId: npc.id };
  const q = text.toLowerCase().replace(/[?.!,]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!q) return undefined;
  const usable = npc.topics.filter(t => check(t.if, ctx));
  const words = q.split(' ');
  return usable.find(t => t.keys.some(k => k === q || (t.label ?? '').toLowerCase() === q))
    ?? usable.find(t => t.keys.some(k => words.includes(k)))
    ?? usable.find(t => t.keys.some(k => k.length > 3 && q.includes(k)));
}

const WORK_WORDS = ['work', 'job', 'jobs', 'quest', 'quests', 'task', 'tasks', 'errand', 'help', 'employment'];

/** ASK / say-to: put a question or remark to an NPC. */
export function converse(p: Player, npc: NpcDef, text: string): void {
  const ctx = { p, npcId: npc.id };
  const mem = ch.npcMemory(p, npc.id);
  p.convo = { npcId: npc.id, until: Date.now() + 180000 };
  if (!mem.met) { greet(p, npc); if (!text.trim()) return; }
  toRoom(p.roomId, 'text', `${p.name} talks with ${npc.name}.`, p);
  const clean = text.trim();
  const lower = clean.toLowerCase().replace(/[?.!]/g, '').trim();

  if (turnInQuests(p, npc)) return;

  // Offers of work.
  const offers = quests.availableFrom(p, npc.id);
  const named = offers.find(q => lower.includes(q.name.toLowerCase()));
  const wantsWork = lower.split(/\s+/).some(w => WORK_WORDS.includes(w));
  if (named || (offers.length && wantsWork && !findTopicExact(p, npc, lower))) {
    const quest = named ?? offers[0];
    say(p, npc, quest.offer);
    p.send('quest', `${quests.questDetail(p, quest)}\n(ACCEPT ${quest.name.toUpperCase()} to take it on.)`);
    p.session.offered = quest.id;
    return;
  }
  // Asked for work, and there is none: say why, rather than answer as if the question were strange.
  if (wantsWork && !findTopic(p, npc, lower)) {
    p.send('text', quests.noWorkNote(p, npc.id, npc.name));
    return;
  }

  const topic = findTopic(p, npc, lower);
  if (topic) {
    const key = topic.keys[0];
    say(p, npc, resolveText(topic.text, ctx), topicData(p, npc));
    const heard = (mem.topics ??= []);
    const firstTime = !heard.includes(key);
    if (firstTime) { heard.push(key); if (heard.length > 60) heard.shift(); }
    apply(topic.do, ctx);
    quests.questEvent(p, 'talk', npc.id, 1, { topic: key });
    if (topic.leads?.length) p.send('text', `(You might also ask about: ${topic.leads.map(l => `**${l}**`).join(', ')}.)`, topicData(p, npc));
    if (firstTime && mem.affinity < 20 && chance(0.5)) mem.affinity += 1;
    ch.saveNpcMemory(p, npc.id);
    return;
  }

  if (['bye', 'goodbye', 'farewell', 'thanks', 'thank you'].includes(lower)) {
    say(p, npc, pick(['Go well.', 'Until next time.', 'Mind how you go.']));
    p.convo = null;
    return;
  }

  // Nothing scripted fits: let the AI answer in character if it is enabled, otherwise fall back.
  const fallback = () => {
    const lines = npc.fallback?.length ? npc.fallback : ["I couldn't tell you anything about that.", 'You would have to ask someone else about that.', "That's not something I know much about."];
    const topics = visibleTopics(p, npc);
    say(p, npc, pick(lines), topicData(p, npc));
    if (topics.length) p.send('text', `(Try asking about: ${topics.slice(0, 8).map(t => `**${t.label ?? t.keys[0]}**`).join(', ')}.)`);
  };
  const ai = aiMod();
  if (!ai.npcChatAvailable(p)) { fallback(); return; }
  const roomId = p.roomId;
  ai.npcReply(p, npc, clean).then(reply => {
    if (p.roomId !== roomId) return;
    if (!reply) { fallback(); return; }
    say(p, npc, reply, topicData(p, npc));
    const chat = (mem.chat ??= []);
    chat.push({ q: clean.slice(0, 200), a: reply.slice(0, 400) });
    while (chat.length > 4) chat.shift();
    ch.saveNpcMemory(p, npc.id);
  }).catch(() => fallback());
}

function findTopicExact(p: Player, npc: NpcDef, q: string): TopicDef | undefined {
  const ctx = { p, npcId: npc.id };
  return npc.topics.find(t => check(t.if, ctx) && t.keys.includes(q));
}

/** ACCEPT: take a quest that an NPC here is offering (or a posted bounty). */
export function acceptQuest(p: Player, arg: string): void {
  const here = npcsInRoom(p.roomId);
  const pool: QuestDef[] = [];
  for (const npc of here) pool.push(...quests.availableFrom(p, npc.id));
  for (const b of events.activeBounties()) if (quests.canOffer(p, b)) pool.push(b);
  if (!pool.length) { p.send('error', 'Nobody here has work for you just now.'); return; }
  let quest: QuestDef | undefined;
  if (arg.trim()) quest = quests.findQuestByName(p, arg, pool);
  else quest = pool.find(q => q.id === p.session.offered) ?? (pool.length === 1 ? pool[0] : undefined);
  if (!quest) { p.send('error', `Accept which? ${pool.map(q => q.name).join(', ')}.`); return; }
  const giver = quest.giver ? world.npcs.get(quest.giver) : undefined;
  if (giver) {
    const elsewhere = quest.turnIn && quest.turnIn !== quest.giver ? world.npcs.get(quest.turnIn) : undefined;
    p.send('npc', elsewhere
      ? `**${giver.name}** nods. "Good. When it's done, it is ${elsewhere.name} you will want."`
      : `**${giver.name}** nods. "Good. I'll be here when it's done."`);
  }
  quests.startQuest(p, quest.id);
  delete p.session.offered;
}

// ─────────────────────────────── Gifts and deliveries ───────────────────────────────

/** Would this NPC take the item, as a quest delivery or as a gift? Things a character cannot otherwise part with may only go to someone who wants them. */
export function wantsItem(p: Player, npc: NpcDef, inst: items.Inst): boolean {
  for (const [questId, state] of p.quests) {
    if (state.status !== 'active') continue;
    const quest = world.quests.get(questId);
    for (const o of quest?.objectives ?? []) {
      if (o.type === 'deliver' && o.to === npc.id && items.matchesRef(inst, o.target) && (o.qty ?? 1) > (state.progress[o.id] ?? 0)
        && quests.unlocked(p, quest as QuestDef, o)) return true;
    }
  }
  return Object.keys(npc.gifts ?? {}).some(k => items.matchesRef(inst, k));
}

/** GIVE <item> TO <npc>. Returns true if the NPC took it. */
/** How many of this thing the person is still waiting for, on an errand the player has in hand (0 if none). */
export function deliveryNeed(p: Player, npc: NpcDef, inst: items.Inst): number {
  for (const [questId, state] of p.quests) {
    if (state.status !== 'active') continue;
    const quest = world.quests.get(questId);
    if (!quest) continue;
    for (const o of quest.objectives) {
      if (o.type !== 'deliver' || o.to !== npc.id || !items.matchesRef(inst, o.target) || !quests.unlocked(p, quest, o)) continue;
      const need = (o.qty ?? 1) - (state.progress[o.id] ?? 0);
      if (need > 0) return need;
    }
  }
  return 0;
}

export function giveToNpc(p: Player, npc: NpcDef, inst: items.Inst, qty: number): boolean {
  const ctx = { p, npcId: npc.id };
  // Quest deliveries come first.
  for (const [questId, state] of p.quests) {
    if (state.status !== 'active') continue;
    const quest = world.quests.get(questId);
    if (!quest) continue;
    for (const o of quest.objectives) {
      if (o.type !== 'deliver' || o.to !== npc.id || !items.matchesRef(inst, o.target) || !quests.unlocked(p, quest, o)) continue;
      const need = (o.qty ?? 1) - (state.progress[o.id] ?? 0);
      if (need <= 0) continue;
      const n = Math.min(need, qty, inst.qty);
      const name = items.nameOf(inst, { qty: n });
      const tags = inst.def.tags;
      const defId = inst.defId;
      items.setQty(inst, inst.qty - n);
      p.send('text', `You hand ${name} to ${npc.name}.`);
      toRoom(p.roomId, 'text', `${p.name} hands something to ${npc.name}.`, p);
      quests.questEvent(p, 'deliver', defId, n, { tags, npc: npc.id });
      turnInQuests(p, npc);
      return true;
    }
  }
  // What this person particularly cares for comes first; failing that, the small courtesies of the island are welcome anywhere.
  const gifts = { ...COMMON_GIFTS, ...npc.gifts };
  const key = Object.keys(npc.gifts ?? {}).find(k => items.matchesRef(inst, k)) ?? Object.keys(COMMON_GIFTS).find(k => items.matchesRef(inst, k));
  if (!key) {
    p.send('npc', `**${npc.name}** shakes ${pronouns(npc).their} head. "Keep it. I've no use for that."`);
    return false;
  }
  const g = gifts[key];
  const name = items.nameOf(inst, { qty: 1 });
  items.setQty(inst, inst.qty - 1);
  p.send('text', `You offer ${name} to ${npc.name}.`);
  toRoom(p.roomId, 'text', `${p.name} offers something to ${npc.name}.`, p);
  say(p, npc, fillText(g.text, ctx));
  const mem = ch.npcMemory(p, npc.id);
  const today = gameTime().dayIndex;
  // Affection cannot simply be bought: a gift counts once a day.
  if (mem.giftDay !== today) {
    mem.giftDay = today;
    mem.affinity = clamp(mem.affinity + g.affinity, -100, 100);
    mem.gifts = (mem.gifts ?? 0) + 1;
    if (g.affinity > 0 && npc.faction) ch.changeRep(p, npc.faction, 1, true);
  }
  ch.saveNpcMemory(p, npc.id);
  apply(g.do, ctx);
  showThrough(p, npc);
  return true;
}

/** Offered to anyone at all, these are taken kindly: a little liking, once a day, where nothing better is known of a person's tastes. */
const COMMON_GIFTS: NonNullable<NpcDef['gifts']> = {
  betel_quid: { affinity: 1, text: 'A chew of betel. That is kindly thought of; thank you.' },
  cheroot: { affinity: 1, text: 'A cheroot! Thank you. I shall keep it for the evening.' },
  jaggery: { affinity: 1, text: 'Jaggery. You are kind; that will sweeten the day.' },
  king_coconut: { affinity: 1, text: 'A king coconut, and I was dry. Thank you.' },
  coffee: { affinity: 1, text: 'Coffee. Now that is a civil thing to bring a person.' },
};

// ─────────────────────────────── Shops ───────────────────────────────

const stock = new Map<string, { qty: number; at: number }>();
const glut = new Map<string, { n: number; at: number }>();

function shopEntries(p: Player, npc: NpcDef): ShopEntry[] {
  const ctx = { p, npcId: npc.id };
  return (npc.shop?.sells ?? []).map(s => (typeof s === 'string' ? { item: s } : s)).filter(s => check(s.if, ctx) && world.items.has(s.item));
}

function stockKey(npc: NpcDef, e: ShopEntry, back = false): string {
  return `${npc.id}:${back ? 'back:' : ''}${e.item}`;
}

function stockOf(npc: NpcDef, e: ShopEntry, back = false): number {
  if (e.stock === undefined) return Infinity;
  const key = stockKey(npc, e, back);
  const now = Date.now();
  let s = stock.get(key);
  if (!s) { s = { qty: e.stock, at: now }; stock.set(key, s); }
  const per = (e.restock ?? 600) * 1000;
  const gained = Math.floor((now - s.at) / per);
  if (gained > 0) { s.qty = Math.min(e.stock, s.qty + gained); s.at += gained * per; }
  return s.qty;
}

// ── Back rooms ──

/** Things a customer must have bought, and how well they must be liked, before a trader shows them the back room. */
export const BACKROOM_BOUGHT = 50;
export const BACKROOM_AFFINITY = 20;

function backEntries(p: Player, npc: NpcDef): ShopEntry[] {
  const ctx = { p, npcId: npc.id };
  return (npc.shop?.backroom?.sells ?? []).map(s => (typeof s === 'string' ? { item: s } : s)).filter(s => check(s.if, ctx) && world.items.has(s.item));
}

export interface BackroomState { need: number; bought: number; liked: boolean; open: boolean }

/** Where this character stands with a trader's back room (null: the shop has none). */
export function backroomState(p: Player, npc: NpcDef): BackroomState | null {
  const b = npc.shop?.backroom;
  if (!b) return null;
  const mem = ch.npcMemory(p, npc.id);
  const need = b.bought ?? BACKROOM_BOUGHT;
  const bought = mem.bought ?? 0;
  const liked = mem.affinity >= (b.affinity ?? BACKROOM_AFFINITY);
  // Once shown through, a customer keeps the run of it — until the trader has cause to dislike them.
  return { need, bought, liked, open: (bought >= need && liked) || (!!mem.backroom && mem.affinity >= 0) };
}

function backroomProgress(npc: NpcDef, st: BackroomState): string {
  const pr = pronouns(npc);
  const custom = st.bought >= st.need ? `You have bought ${st.bought} things here, which is custom enough` : `You have bought ${st.bought} of the ${st.need} things it takes`;
  const liking = st.liked ? `${pr.they} like${pr.s} you well enough` : `${pr.they} ${pr.do} not know you well enough yet (talk with ${pr.them}, be civil, bring a gift ${pr.they} would care for, do ${pr.them} a service)`;
  return `${custom}, and ${liking}.`;
}

/** The first time a customer qualifies, the trader says so. */
function showThrough(p: Player, npc: NpcDef): void {
  const st = backroomState(p, npc);
  const mem = ch.npcMemory(p, npc.id);
  if (!st || mem.backroom || !(st.bought >= st.need && st.liked)) return;
  mem.backroom = true;
  ch.saveNpcMemory(p, npc.id);
  say(p, npc, fillText(npc.shop?.backroom?.intro ?? 'You have been a good customer, and I think by now a friend. Come through to the back. What I keep there I do not show to the street.', { p, npcId: npc.id }));
  p.send('quest', `**${npc.name}'s back room is open to you.** (BACKROOM lists what is kept there; BUY works on it as on anything else.)`);
}

export function listBackroom(p: Player, npc: NpcDef): void {
  if (!shopOpen(npc)) { say(p, npc, 'We are shut. Come back in trading hours.'); return; }
  if (!npc.shop?.backroom) { say(p, npc, 'A back room? What you see is what I have.'); return; }
  showThrough(p, npc);
  const st = backroomState(p, npc) as BackroomState;
  if (!st.open) {
    const mem = ch.npcMemory(p, npc.id);
    say(p, npc, mem.backroom ? 'The back? No. You and I are not on those terms any more.'
      : st.bought < st.need && !st.liked ? 'The back is for people I know. Buy from me a while, and we shall see.'
        : st.bought < st.need ? 'You I like. But the back is for my regular customers, and you are not one yet.'
          : 'You buy, yes, and I thank you. But I do not know you. The back is for friends of the house.');
    p.send('text', `*(${backroomProgress(npc, st)})*`);
    return;
  }
  const entries = backEntries(p, npc);
  const lines = entries.map(e => {
    const def = world.items.get(e.item) as ItemDef;
    const left = stockOf(npc, e, true);
    const tail = left === Infinity ? '' : left <= 0 ? ' — *gone for now*' : ` — ${left} left`;
    return `  ${cap(def.name)}${wornNote(def)} — ${money(askingPrice(p, npc, def, e))}${tail}`;
  });
  p.send('text', `**${npc.name}'s back room**\n${lines.length ? lines.join('\n') : '  Nothing put by just now.'}\n(BUY <item>. You have ${money(p.coins)}.)`,
    { shop: npc.name, goods: entries.map(e => (world.items.get(e.item) as ItemDef).name) });
}

/** Does this NPC do business with this character at all? Says why not when they will not. */
export function willServe(p: Player, npc: NpcDef): boolean {
  if (serves(p, npc)) return true;
  say(p, npc, (npc.serve as { else: string }).else);
  return false;
}
/** The same question, asked silently. */
export function serves(p: Player, npc: NpcDef): boolean {
  return !npc.serve || check(npc.serve.if, { p, npcId: npc.id });
}

/** Does this trader sell something answering to these words — on the counter or in the back? */
export function sellsNamed(p: Player, npc: NpcDef, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return [...shopEntries(p, npc), ...backEntries(p, npc)].some(e => {
    const def = world.items.get(e.item) as ItemDef;
    return matchesWords(words, [def.name, def.plural, ...(def.keywords ?? [])]);
  });
}

export function shopOpen(npc: NpcDef): boolean {
  const h = npc.shop?.hours;
  if (!h) return true;
  const hour = gameTime().hour;
  return h[0] <= h[1] ? hour >= h[0] && hour < h[1] : hour >= h[0] || hour < h[1];
}

function discount(p: Player, npc: NpcDef): number {
  const mem = ch.npcMemory(p, npc.id);
  let d = 0;
  if (mem.haggleDay === gameTime().dayIndex) d += mem.discount ?? 0;
  if (npc.faction) { const r = ch.repOf(p, npc.faction); d += r >= 75 ? 0.1 : r >= 40 ? 0.05 : r <= -15 ? -0.15 : 0; }
  if (mem.affinity >= 30) d += 0.03;
  return clamp(d, -0.3, 0.3);
}

function regionOf(p: Player): Id {
  return world.rooms.get(p.roomId)?.region ?? '';
}

/** What the player pays for one unit. */
export function askingPrice(p: Player, npc: NpcDef, def: ItemDef, e?: ShopEntry): number {
  const base = e?.price ?? def.value * (npc.shop?.sellRate ?? 1);
  const m = events.marketFactor(regionOf(p), def.tags) * events.eventMod('price') * (1 - discount(p, npc));
  return Math.max(1, Math.round(base * m));
}

function buysItem(npc: NpcDef, def: ItemDef): boolean {
  const buys = npc.shop?.buys;
  if (!buys?.length || def.bound || def.nosell || def.fixed) return false;
  const tags = def.tags ?? [];
  if (tags.includes('contraband') && !buys.includes('contraband')) return false;
  return buys.includes('all') || buys.includes(def.type) || buys.some(b => tags.includes(b));
}

/** Whether this trader deals in such a thing at all. */
export function dealsIn(npc: NpcDef, inst: items.Inst): boolean {
  return buysItem(npc, inst.def);
}

/** What the NPC pays for a number of units of an instance (small things are priced by the handful). */
export function offerPrice(p: Player, npc: NpcDef, inst: items.Inst, n = 1): number {
  const def = inst.def;
  let v = items.valueOf(inst) / inst.qty;
  let rate = npc.shop?.buyRate ?? 0.4;
  for (const [tag, mult] of Object.entries(npc.shop?.wants ?? {})) if ((def.tags ?? []).includes(tag)) rate *= mult;
  rate *= 1 + ch.skillRank(p, 'bartering') * 0.003;
  const g = glut.get(`${npc.id}:${def.id}`);
  if (g) {
    const recovered = Math.floor((Date.now() - g.at) / 120000);
    g.n = Math.max(0, g.n - recovered); g.at += recovered * 120000;
    rate *= clamp(1 - g.n * 0.02, 0.5, 1);
  }
  v *= rate * events.marketFactor(regionOf(p), def.tags) * events.eventMod('sell') * (1 + Math.max(0, discount(p, npc)));
  return Math.max(0, Math.floor(v * n + 1e-9));
}

export function shopkeepersHere(p: Player): NpcDef[] {
  return npcsInRoom(p.roomId).filter(n => n.shop);
}

function wornNote(def: ItemDef): string {
  const bits: string[] = [];
  if (def.weapon) bits.push(`${def.weapon.dmg[0]}–${def.weapon.dmg[1]} ${def.weapon.type}`);
  if (def.armor) bits.push(`armor ${def.armor.defense}`);
  if (def.container) bits.push(`holds ${def.container.capacity}`);
  if (def.tool?.length) bits.push(def.tool[0].replace(/_/g, ' '));
  return bits.length ? ` *(${bits.join(', ')})*` : '';
}

/** What a trader buys, in the words a trader would use. */
const BUY_WORDS: Record<string, string> = {
  material: 'raw stuff of every kind', gem: 'stones', treasure: 'curiosities', jewelry: 'jewellery', trophy: 'trophies', meat: 'meat', hide: 'hides', horn: 'horn',
  feather: 'feathers', herb: 'herbs', rough_gem: 'rough stones', cut_gem: 'cut stones', curio: 'curios', coin: 'old coin', pearl: 'pearls', shell: 'shells', spice: 'spices',
  timber: 'timber', fine_wood: 'fine woods', fibre: 'fibre', precious: 'gold and silver', fish: 'fish', food: 'food', fruit: 'fruit', weapon: 'weapons', armor: 'armour',
  clothing: 'clothes', container: 'bags and boxes', tool: 'tools', light: 'lamps', drink: 'drink', medicine: 'medicines', bait: 'bait', seed: 'seed', book: 'books',
  ammo: 'shot and arrows', misc: 'odds and ends', contraband: 'goods no questions are asked about',
  firearm: 'firearms', cartridge: 'cartridges', shield: 'shields', vegetable: 'vegetables', root: 'roots', oyster: 'oysters', tile: 'tiles', brick: 'bricks',
  plank: 'planks', arrowhead: 'arrow-heads', chank: 'chank shells', liquor: 'liquor', cane: 'cane', dye: 'dye-stuffs',
};
function buyWord(b: string): string {
  return BUY_WORDS[b] ?? b.replace(/_/g, ' ');
}

export function listShop(p: Player, npc: NpcDef): void {
  if (!shopOpen(npc)) { say(p, npc, 'We are shut. Come back in trading hours.'); return; }
  const entries = shopEntries(p, npc);
  const lines = entries.map(e => {
    const def = world.items.get(e.item) as ItemDef;
    const left = stockOf(npc, e);
    const tail = left === Infinity ? '' : left <= 0 ? ' — *sold out*' : ` — ${left} left`;
    return `  ${cap(def.name)}${wornNote(def)} — ${money(askingPrice(p, npc, def, e))}${tail}`;
  });
  const buys = npc.shop?.buys?.length ? `\nBuys: ${npc.shop.buys.includes('all') ? 'most things' : listJoin(npc.shop.buys.map(buyWord))}.` : '';
  showThrough(p, npc);
  const st = backroomState(p, npc);
  const back = !st ? '' : st.open ? `\n**The back room is open to you.** (BACKROOM shows what is kept there.)`
    : `\n*There is a back room here, for customers the house knows and trusts. ${backroomProgress(npc, st)}*`;
  p.send('text', `**${npc.name}'s goods**\n${lines.length ? lines.join('\n') : '  Nothing for sale just now.'}${buys}${back}\n(BUY <item>, SELL <item>, HAGGLE to try for a better price. You have ${money(p.coins)}.)`,
    { shop: npc.name, goods: entries.map(e => (world.items.get(e.item) as ItemDef).name) });
}

export function buy(p: Player, npc: NpcDef, query: string, qty: number): void {
  if (!shopOpen(npc)) { say(p, npc, 'We are shut. Come back in trading hours.'); return; }
  showThrough(p, npc);
  const st = backroomState(p, npc);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const named = (def: ItemDef) => matchesWords(words, [def.name, def.plural, ...(def.keywords ?? [])]);
  const offers = [...shopEntries(p, npc).map(e => ({ e, back: false })), ...backEntries(p, npc).map(e => ({ e, back: true }))]
    .map(x => ({ ...x, def: world.items.get(x.e.item) as ItemDef })).filter(x => named(x.def));
  const scored = offers.filter(x => !x.back || st?.open);
  const exact = scored.find(x => fold(x.def.name) === fold(query.trim())) ?? scored.find(x => matchScore(words, x.def.name) > 1);
  const hit = exact ?? scored[0];
  if (!hit) {
    if (offers.length && st) {
      say(p, npc, 'That is not a thing I keep on the counter.');
      p.send('text', `*(It is kept in the back room. ${backroomProgress(npc, st)})*`);
      return;
    }
    say(p, npc, "I don't sell that. LIST will show you what I have.");
    return;
  }
  const { e, def, back } = hit;
  const left = stockOf(npc, e, back);
  if (left <= 0) { say(p, npc, `I'm out of ${def.plural ?? def.name + 's'} for now. Come back later.`); return; }
  const n = Math.min(qty, left, 100);
  const each = askingPrice(p, npc, def, e);
  const total = each * n;
  if (p.coins < total) { say(p, npc, `That comes to ${money(total)}, and you have ${money(p.coins)}.`); return; }
  if (items.carriedWeight(p.id) + def.weight * n > ch.carryCap(p)) { p.send('error', 'You could not carry that much.'); return; }
  ch.addCoins(p, -total);
  if (e.stock !== undefined) { const s = stock.get(stockKey(npc, e, back)); if (s) s.qty -= n; }
  const res = items.giveItem(ch.receiver(p), def.id, n, items.freshState(def, 50));
  const name = res.inst ? items.nameOf(res.inst, { qty: n }) : def.name;
  p.send('loot', `You buy ${name} from ${npc.name} for ${money(total)}.${items.givePhrase(res)}`);
  toRoom(p.roomId, 'text', `${p.name} buys something from ${npc.name}.`, p);
  ch.gainSkill(p, 'bartering', 1 + Math.min(4, Math.floor(total / 60)), 10);
  quests.questEvent(p, 'have', def.id, 0, { tags: def.tags });
  // Custom is remembered: it is half of what opens a back room, and a steady customer is a little better liked.
  const mem = ch.npcMemory(p, npc.id);
  const before = mem.bought ?? 0;
  mem.bought = before + n;
  const warmth = Math.floor(Math.min(mem.bought, 100) / 10) - Math.floor(Math.min(before, 100) / 10);
  if (warmth > 0) mem.affinity = clamp(mem.affinity + warmth, -100, 100);
  ch.saveNpcMemory(p, npc.id);
  showThrough(p, npc);
  ch.savePlayer(p);
}

/** Sell instances the player carries. Returns total paid. */
export function sell(p: Player, npc: NpcDef, list: items.Inst[], qty: number): void {
  if (!shopOpen(npc)) { say(p, npc, 'We are shut. Come back in trading hours.'); return; }
  let total = 0;
  const sold: string[] = [];
  let refused = 0;
  let worthless = 0;
  let full = 0;
  let left = qty;
  /** Something offered loose (or in the wrong count) that is only bought by the tied lot; and a true lot asked to be broken. */
  let unlotted: items.Inst | undefined;
  let partLot: items.Inst | undefined;
  for (const inst of list) {
    if (left <= 0) break;
    if (!buysItem(npc, inst.def)) { refused++; continue; }
    if (inst.def.container && items.contentsOf(inst).length) { full++; continue; }
    const lot = inst.def.lot;
    if (lot && !(inst.state.tied && inst.qty === lot)) { unlotted = unlotted ?? inst; continue; }
    if (lot && left < inst.qty) { partLot = partLot ?? inst; continue; }
    const n = Math.min(left, inst.qty);
    const pay = offerPrice(p, npc, inst, n);
    if (pay <= 0) { worthless++; continue; }
    left -= n;
    total += pay;
    sold.push(items.nameOf(inst, { qty: n }));
    const key = `${npc.id}:${inst.defId}`;
    const g = glut.get(key) ?? { n: 0, at: Date.now() };
    // Goods that trade by the lot crowd the market by the lot, not by the piece.
    g.n += lot ? 2 : n; glut.set(key, g);
    quests.questEvent(p, 'sell', inst.defId, n, { tags: inst.def.tags, npc: npc.id });
    events.scoreEvent(p, 'sell', inst.defId, n, inst.def.tags);
    items.setQty(inst, inst.qty - n);
  }
  const odd = unlotted ?? partLot;
  const lotNote = (): void => {
    if (!odd) return;
    const lot = odd.def.lot as number;
    const plural = odd.def.plural ?? pluralize(odd.def.name);
    say(p, npc, !unlotted ? `${cap(plural)} I buy by the bundle of ${lot}, and the bundle whole. I do not pick them over.`
      : unlotted.state.tied ? `${cap(plural)} I take by the bundle of ${lot}, counted and tied. That one holds ${unlotted.qty}.`
        : `${cap(plural)} I do not buy by the piece. Tie them in bundles of ${lot} and I will take every bundle you bring.`);
    p.send('text', !unlotted ? '*(SELL BUNDLE sells the whole bundle.)*'
      : `*(${cap(plural)} sell only in tied bundles of ${lot}. With some in your hands, BUNDLE ${lot} ${plural.toUpperCase()} counts out a bundle; then SELL BUNDLE.)*`);
  };
  if (!sold.length) {
    if (odd) { lotNote(); return; }
    say(p, npc, full ? 'Empty it first. I buy the bag, not what is in it.'
      : worthless ? 'That is not worth a duit to me. Bring me more of it, or bring me better.'
        : refused ? "That's not something I deal in." : 'You have nothing of the kind to sell.');
    return;
  }
  ch.addCoins(p, total);
  p.send('loot', `You sell ${listJoin(sold)} to ${npc.name} for ${money(total)}.`);
  toRoom(p.roomId, 'text', `${p.name} sells something to ${npc.name}.`, p);
  lotNote();
  ch.gainSkill(p, 'bartering', 1 + Math.min(5, Math.floor(total / 60)), 10);
  ch.savePlayer(p);
}

export function haggle(p: Player, npc: NpcDef): void {
  const mem = ch.npcMemory(p, npc.id);
  const today = gameTime().dayIndex;
  if (mem.haggleDay === today) {
    say(p, npc, mem.discount ? 'We have agreed a price already. Do not try my patience.' : 'I have told you my price. It has not changed since this morning.');
    return;
  }
  mem.haggleDay = today;
  const res = ch.skillCheck(p, 'bartering', 18 + (npc.shop?.sellRate ?? 1) * 6 - mem.affinity / 5, (ch.attr(p, 'presence') - 10));
  if (res.success) {
    mem.discount = clamp(0.04 + res.margin / 500, 0.04, 0.18);
    say(p, npc, pick(['You drive a hard bargain. Very well — for today, a little off.', 'Aiyo, you will ruin me. All right. A better price, today only.', 'For you, then. But tell no one.']));
    p.send('text', `*You have talked ${npc.name} down by ${Math.round(mem.discount * 100)}% for the rest of the day.*`);
    ch.gainSkill(p, 'bartering', 8, 20);
  } else {
    mem.discount = 0;
    mem.affinity = clamp(mem.affinity - 1, -100, 100);
    say(p, npc, pick(['The price is the price.', 'I have children to feed. No.', 'Go and try that in the Pettah and see what it gets you.']));
    ch.gainSkill(p, 'bartering', 3, 20);
  }
  ch.saveNpcMemory(p, npc.id);
}

// ─────────────────────────────── Other services ───────────────────────────────

export function train(p: Player, npc: NpcDef, arg: string): void {
  const t = npc.services?.train;
  if (!t) { p.send('error', `${npc.name} is not a teacher.`); return; }
  const pts = p.data.trainPoints ?? 0;
  const skills = t.skills.map(id => world.skills.get(id)).filter((s): s is NonNullable<typeof s> => !!s);
  const q = arg.trim().toLowerCase();
  if (!q) {
    const lines = skills.map(s => {
      const rank = ch.baseSkill(p, s.id);
      return rank >= t.max ? `  ${s.name} — you have learned all ${npc.name} can teach (rank ${rank})`
        : rank >= ch.lessonCap(p) ? `  ${s.name} — rank ${rank}: as far as lessons can take you at level ${p.level}; practise, or come back with more experience`
          : `  ${s.name} — rank ${rank} → ${rank + 1} for one training point`;
    });
    p.send('text', `**${npc.name} can teach** (up to rank ${t.max}):\n${lines.join('\n')}\n(TRAIN <skill> — you have ${pts} training point${pts === 1 ? '' : 's'}; one comes with each new level.)`);
    return;
  }
  const skill = skills.find(s => s.name.toLowerCase().startsWith(q) || s.id.startsWith(q.replace(/\s+/g, '_')));
  if (!skill) { say(p, npc, `I can't teach that. I teach ${listJoin(skills.map(s => s.name.toLowerCase()))}.`); return; }
  const rank = ch.baseSkill(p, skill.id);
  if (rank >= t.max) { say(p, npc, 'You already know all I can show you. Find a better master, or practise.'); return; }
  if (rank >= ch.lessonCap(p)) {
    say(p, npc, 'I could show you, but it would not stay with you. You have not seen enough yet to have anywhere to put it. Go and use what you know; then come back.');
    p.send('text', `*(Lessons can take a skill as far as rank ${ch.lessonCap(p)} at level ${p.level}: ten, and three more for every level. Beyond that, only practice teaches.)*`);
    return;
  }
  if (pts <= 0) {
    say(p, npc, 'Willing enough, I see. But a lesson wants something to hang on: go and season yourself a little, and come back when you have grown.');
    p.send('text', '*(A lesson costs one training point, and a training point comes with each new level. HELP TRAIN.)*');
    return;
  }
  p.data.trainPoints = pts - 1;
  const s = p.skills.get(skill.id) ?? { rank: 0, xp: 0 };
  p.skills.set(skill.id, s);
  p.send('text', `${npc.name} drills you patiently in ${skill.name.toLowerCase()}. *(One training point spent; ${pts - 1} remain${pts - 1 === 1 ? 's' : ''}.)*`);
  ch.gainSkill(p, skill.id, ch.skillXpToNext(s.rank) - s.xp);
  ch.savePlayer(p);
}

/** The teacher to send a student to for a skill: a Colombo master first, the best max after that. */
export function trainerFor(skillId: Id): { npc: NpcDef; room: string } | null {
  let best: { npc: NpcDef; room: string; max: number; colombo: boolean } | null = null;
  for (const npc of world.npcs.values()) {
    const t = npc.services?.train;
    if (!t?.skills.includes(skillId)) continue;
    const room = world.rooms.get(npc.room);
    if (!room) continue;
    const colombo = room.id.startsWith('colombo');
    if (!best || (colombo && !best.colombo) || (colombo === best.colombo && t.max > best.max)) {
      best = { npc, room: room.title, max: t.max, colombo };
    }
  }
  return best ? { npc: best.npc, room: best.room } : null;
}

export function heal(p: Player, npc: NpcDef): void {
  const h = npc.services?.heal;
  if (!h) { p.send('error', `${npc.name} is no healer.`); return; }
  const hurt = p.hp < ch.maxHp(p) || ['poison', 'bleeding', 'fever', 'leeches', 'burning', 'weakened'].some(s => ch.hasStatus(p, s));
  if (!hurt) { say(p, npc, 'There is nothing the matter with you that a meal would not mend.'); return; }
  const cost = h.cost * Math.max(1, Math.ceil(p.level / 5));
  if (p.coins < cost) { say(p, npc, `My fee is ${money(cost)}. But sit — I will not turn away the truly desperate.`); if (p.hp > ch.maxHp(p) * 0.3) return; }
  else ch.addCoins(p, -cost);
  p.hp = ch.maxHp(p);
  for (const s of ['poison', 'bleeding', 'fever', 'leeches', 'burning', 'weakened']) ch.removeStatus(p, s, true);
  p.send('text', `${npc.name} cleans and binds your hurts, and doses you with something bitter. You feel whole again.`);
  ch.savePlayer(p);
}

export function rentBed(p: Player, npc: NpcDef): void {
  const inn = npc.services?.inn;
  if (!inn) { p.send('error', `${npc.name} has no beds to let.`); return; }
  if (p.coins < inn.cost) { say(p, npc, `A bed is ${money(inn.cost)} the night.`); return; }
  ch.addCoins(p, -inn.cost);
  p.bindRoom = p.roomId;
  p.hp = ch.maxHp(p); p.sp = ch.maxSp(p); p.fp = ch.maxFp(p);
  for (const s of ['drenched', 'chilled', 'weakened', 'sunstruck', 'drunk']) ch.removeStatus(p, s, true);
  ch.addStatus(p, 'rested', 1800, 1, true);
  p.send('text', `You pay ${money(inn.cost)}. ${npc.name} shows you to a clean mat and a mosquito net, and you sleep like the dead.\n*You wake rested. If you are struck down, this is where you will be brought.*`);
  ch.savePlayer(p);
}

/** The fares of one carrier, or of everybody on the landing who carries passengers. */
export function transportOptions(p: Player, carriers: NpcDef | NpcDef[]): string {
  const blocks = (Array.isArray(carriers) ? carriers : [carriers]).map(npc => {
    const ctx = { p, npcId: npc.id };
    const lines = (npc.services?.transport ?? []).map(o => `  ${o.label} — ${o.cost ? money(o.cost) : 'no charge'}${check(o.if, ctx) ? '' : ' *(not available to you yet)*'}`);
    return `**${npc.name} can take you:**\n${lines.join('\n')}`;
  });
  return `${blocks.join('\n')}\n(TRAVEL <place>)`;
}

/** The passage this carrier sells that answers to the place a traveller names, if there is one. */
export function findPassage(npc: NpcDef, arg: string): TransportDef | undefined {
  const t = npc.services?.transport ?? [];
  const q = arg.trim().toLowerCase().replace(/^to\s+/, '');
  if (!q) return undefined;
  // "galle" is the passage whose label begins so; a word that fits two passages picks neither, and the fares are read out instead.
  const one = (hits: TransportDef[]): TransportDef | undefined => (hits.length === 1 ? hits[0] : undefined);
  const starts = t.filter(o => o.label.toLowerCase().startsWith(q));
  if (starts.length) return one(starts);
  const within = t.filter(o => o.label.toLowerCase().includes(q));
  if (within.length) return one(within);
  return one(t.filter(o => (world.rooms.get(o.to)?.title ?? '').toLowerCase().includes(q)));
}

/** TRAVEL <place>: returns the destination room if the fare was paid, for the movement code to act on. */
export function bookPassage(p: Player, npc: NpcDef, arg: string): { to: Id; msg: string } | null {
  const ctx = { p, npcId: npc.id };
  const opt = findPassage(npc, arg);
  if (!opt) { p.send('text', transportOptions(p, npc)); return null; }
  if (!check(opt.if, ctx)) { say(p, npc, (opt.blocked && resolveText(opt.blocked, ctx)) || 'I cannot take you there. Not yet.'); return null; }
  if (opt.sea) {
    const region = world.regions.get(regionOf(p));
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { weatherNow } = require('./clock') as typeof import('./clock');
    if (region && weatherNow(region.climate) === 'storm') { say(p, npc, 'In this? Look at that sea. Nobody is putting out until the storm blows through.'); return null; }
  }
  if (p.coins < opt.cost) { say(p, npc, `The fare is ${money(opt.cost)}.`); return null; }
  if (opt.cost) ch.addCoins(p, -opt.cost);
  return { to: opt.to, msg: opt.msg ?? `You pay ${npc.name}${opt.cost ? ` ${money(opt.cost)}` : ''} and set out. Some hours later, you arrive.` };
}

export function learnFrom(p: Player, npc: NpcDef, arg: string): void {
  const list = (npc.services?.recipes ?? []).filter(r => world.recipes.has(r.recipe));
  if (!list.length) { p.send('error', `${npc.name} has nothing of that kind to teach.`); return; }
  const ctx = { p, npcId: npc.id };
  const q = arg.trim().toLowerCase();
  if (!q) {
    const lines = list.map(r => {
      const rec = world.recipes.get(r.recipe)!;
      const known = p.recipes.has(r.recipe);
      return `  ${rec.name} (${world.skills.get(rec.skill)?.name ?? rec.skill} ${rec.rank}) — ${known ? 'known' : r.cost ? money(r.cost) : 'for the asking'}${known || check(r.if, ctx) ? '' : ' *(not yet)*'}`;
    });
    p.send('text', `**${npc.name} can show you how to make:**\n${lines.join('\n')}\n(LEARN <name>)`);
    return;
  }
  // "vedda bow" asks for the Vedda long bow: the words need not stand together.
  const words = q.split(/\s+/).filter(Boolean);
  const r = list.find(x => world.recipes.get(x.recipe)!.name.toLowerCase().includes(q))
    ?? list.find(x => matchesWords(words, [world.recipes.get(x.recipe)!.name]));
  if (!r) { say(p, npc, "That's not one of mine."); return; }
  const rec = world.recipes.get(r.recipe)!;
  if (p.recipes.has(r.recipe)) { say(p, npc, 'I showed you that already.'); return; }
  if (!check(r.if, ctx)) { say(p, npc, r.refuse ?? 'I do not share that with just anyone. Earn my trust first.'); return; }
  if (p.coins < r.cost) { say(p, npc, `That knowledge is worth ${money(r.cost)}.`); return; }
  ch.addCoins(p, -r.cost);
  p.send('text', `${r.cost ? `You pay ${money(r.cost)}. ` : ''}${npc.name} walks you through it step by step until you have it.`);
  ch.learnRecipe(p, r.recipe);
  if (ch.baseSkill(p, rec.skill) < rec.rank) p.send('text', `*(You will need ${world.skills.get(rec.skill)?.name ?? rec.skill} ${rec.rank} before you can make it yourself.)*`);
}

export function randomNpcId(): Id | undefined {
  const all = [...world.npcs.keys()];
  return all.length ? all[rand(0, all.length - 1)] : undefined;
}
