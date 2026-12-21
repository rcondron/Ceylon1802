import * as ch from '../character';
import { chartFor } from '../chart';
import { artFor } from '../art';
import { clockText, dateText, gameTime, moonText, seasonText, weatherNow, weatherText } from '../clock';
import * as combat from '../combat';
import { check, resolveText } from '../cond';
import * as items from '../items';
import * as npcs from '../npcs';
import * as quests from '../quests';
import { mobs, mobsInRoom, players, playersInRoom, toRoom, type Mob, type Player } from '../state';
import { bareAll, cap, findMatch, fold, listJoin, matchesWholeWords, matchesWords, money, parseTarget, pluralize } from '../text';
import { SLOT_LABEL, WEAR_SLOTS, type ExitDef, type RoomDef, type WearSlot } from '../types';
import * as voc from '../vocations';
import { exitOf, world } from '../world';
import { featureNames, featureText, findFeature, foundFlag, visibleFeatures } from './features';
import { canSee, DIR_ALIASES, findEntryWay, isOutdoors, underCover, visibleExits } from './movement';
import { register } from './registry';
import { attrCheck, conditionOf, findNpc, findPlayerHere, splitOn, stowedItems, visibleFixtures } from './util';

/** Seeing the world: rooms, people, creatures and things. */

/** A player's entry in the room's "Also here" list. */
function playerListing(o: Player): string {
  const title = o.title ? ` (${o.title})` : '';
  let state = '';
  if (o.isDown) state = ' (unconscious)';
  else if (o.target) state = ' (fighting)';
  else if (o.pose === 'sleeping') state = ' (asleep)';
  else if (o.pose === 'resting') state = ' (resting)';
  else if (o.pose === 'sitting') state = ' (sitting)';
  else if (o.session.fishing) state = ' (fishing)';
  else if (o.session.game) state = ' (at a game)';
  return `${o.name}${title}${state}`;
}

function exitsLine(p: Player, room: RoomDef): string {
  const ways = visibleExits(p, room);
  const dirs = ways.filter(w => !w.gate && !w.entry).map(w => w.label);
  const entries = ways.filter(w => w.gate || w.entry).map(w => cap(w.label));
  let line = `**Ways on:** ${dirs.length ? dirs.join(', ') : 'none'}.`;
  if (entries.length) line += ` **Also:** ${entries.join(', ')}.`;
  return line;
}

export function roomData(p: Player, room: RoomDef): unknown {
  const region = world.regions.get(room.region);
  // For the island map: how much of each district this traveller has seen.
  const seen: Record<string, [number, number]> = {};
  const counts = new Map<string, number>();
  for (const id of p.data.seen ?? []) {
    const r = world.rooms.get(id);
    if (r) counts.set(r.region, (counts.get(r.region) ?? 0) + 1);
  }
  // The ground underfoot counts as seen, even before the walk is noted.
  if (!(p.data.seen ?? []).includes(room.id)) counts.set(room.region, (counts.get(room.region) ?? 0) + 1);
  for (const [id, rooms] of world.roomsByRegion) seen[id] = [counts.get(id) ?? 0, rooms.length];
  return {
    room: {
      id: room.id, title: room.title, region: region?.name ?? '',
      exits: visibleExits(p, room).map(w => ({ dir: w.dir, label: w.label, gate: w.gate, entry: w.entry })),
      safe: (room.flags ?? []).includes('safe'),
      art: artFor(room),
      map: { region: room.region, regionName: region?.name ?? '', seen, chart: chartFor(p, room) },
    },
  };
}

/** Describe the room a player stands in. `full` forces the long description even in brief mode. */
export function showRoom(p: Player, full = false): void {
  const room = world.rooms.get(p.roomId);
  if (!room) { p.send('error', 'You are nowhere. (Tell an admin!)'); return; }
  const others = playersInRoom(room.id).filter(o => o !== p && !o.hidden);
  const here = mobsInRoom(room.id);

  if (!canSee(p)) {
    const lines = ['**Darkness**', 'It is pitch dark. You can make out nothing but vague shapes — you need a light. (A torch or lamp: LIGHT it, and hold it or set it down beside you.)'];
    if (here.length) lines.push('Something moves in the blackness nearby.');
    if (others.length) lines.push(`You can hear ${listJoin(others.map(o => o.name))} close by.`);
    const dirs = visibleExits(p, room).filter(w => !w.gate && !w.entry).map(w => w.label);
    if (dirs.length) lines.push(`You could feel your way: ${dirs.join(', ')}.`);
    p.send('room', lines.join('\n'), roomData(p, room));
    return;
  }

  const t = gameTime();
  const night = t.timeOfDay === 'night' && isOutdoors(room);
  const seenBefore = (p.data.seen ?? []).includes(room.id);
  const lines: string[] = [`**${room.title}**`];
  if (full || !p.data.brief || !seenBefore) lines.push((night && resolveText(room.descNight, { p })) || room.desc);
  if (full && isOutdoors(room)) {
    const region = world.regions.get(room.region);
    if (region) lines.push(`*${weatherText(weatherNow(region.climate), t)}*`);
  }

  lines.push(...voc.nodeLines(p, room));
  lines.push(...voc.plotLines(p, room));
  lines.push(...voc.projectLines(p, room));
  lines.push(...voc.structureLines(p, room.id));

  // Only what a player could pick up, each thing named singly; a tied bundle is one thing, its count kept for a closer LOOK.
  const named: string[] = [];
  for (const i of items.looseInRoom(room.id)) {
    if (i.state.tied) named.push(`a bundle of ${i.def.plural ?? pluralize(i.def.name)}`);
    else if (i.qty === 1) named.push(items.nameOf(i, { notes: true }));
    else for (let k = 0; k < i.qty && named.length <= 14; k++) named.push(items.nameOf(i, { qty: 1, notes: true }));
  }
  if (named.length) lines.push(`Items: ${named.slice(0, 14).join(', ')}${named.length > 14 ? ', and more besides' : ''}.`);
  lines.push(exitsLine(p, room));

  // Everyone present, in one line; what they are doing waits for a closer LOOK.
  const folk: string[] = [];
  for (const o of others) folk.push(playerListing(o));
  for (const npc of npcs.npcsInRoom(room.id)) folk.push(cap(npcs.npcLabel(p, npc)));
  const dead = visibleFixtures(p).filter(f => f.state.creature);
  for (const m of here) {
    const foe = m.targetId ? players.get(m.targetId) : undefined;
    const fight = foe && foe.roomId === m.roomId ? ` (fighting ${foe === p ? 'YOU' : foe.name})` : '';
    folk.push(`${combat.mobName(m, 'a')}${fight}`);
  }
  for (const f of dead) folk.push(items.nameOf(f));
  if (folk.length) lines.push(`Also here: ${folk.join(', ')}.`);
  p.send('room', lines.join('\n'), roomData(p, room));
}

// ─────────────────────────────── Describing things ───────────────────────────────

function skillName(id: string): string {
  return world.skills.get(id)?.name ?? id;
}

export function itemDetails(p: Player, inst: items.Inst): string {
  const def = inst.def;
  const out: string[] = [`**${cap(items.nameOf(inst))}**`, items.describe(inst)];
  if (def.weapon) {
    const w = def.weapon;
    const bits = [`${w.dmg[0]}–${w.dmg[1]} ${w.type} damage`, `${w.speed.toFixed(1)}s between blows`, `uses ${skillName(w.skill)}`];
    if (w.twoHanded) bits.push('needs both hands');
    if (w.ranged) bits.push(w.ranged.firearm ? `a firearm (takes ${w.ranged.ammo.replace(/_/g, ' ')}; LOAD before firing)` : `shoots ${w.ranged.ammo.replace(/_/g, ' ')}s`);
    if (w.thrown) bits.push('can be thrown');
    out.push(`Weapon: ${bits.join('; ')}.`);
    if (w.ranged?.firearm) out.push(inst.state.loaded ? 'It is loaded and primed.' : 'It is not loaded.' + ((inst.state.foul ?? 0) >= 4 ? ' The barrel is badly fouled.' : ''));
  }
  if (def.armor) {
    const res = Object.entries(def.armor.resist ?? {}).map(([k, v]) => `${k} ${v}`).join(', ');
    out.push(`Protection: ${def.armor.defense}${def.armor.shield ? ' (a shield — hold it in your off hand)' : ''}${res ? `; turns ${res}` : ''}.`);
  }
  if (def.slot) out.push(`Worn ${SLOT_LABEL[def.slot]}.`);
  if (def.tool?.length) out.push(`Serves as: ${def.tool.map(t => t.replace(/_/g, ' ')).join(', ')}${def.tier && def.tier > 1 ? ` (grade ${def.tier})` : ''}.`);
  if (def.container) {
    const c = def.container;
    if (c.closable !== false) out.push(inst.state.locked ? 'It is locked.' : items.isOpen(inst) ? 'It is open.' : 'It is closed.');
    if (items.isOpen(inst)) {
      const inside = items.contentsOf(inst);
      out.push(inside.length ? `${c.surface ? 'On' : 'In'} it: ${listJoin(inside.map(i => items.nameOf(i, { notes: true })))}.` : `It is empty.`);
      out.push(`(Holds ${Math.round(items.loadOf(inst) * 10) / 10} of ${items.capacityOf(inst)}.)`);
    }
  }
  if (def.light) {
    const left = inst.state.fuel ?? def.light.minutes;
    out.push(inst.state.lit ? `It is alight, with perhaps ${Math.max(1, Math.round(left))} minutes of burning left.` : left > 0 ? `It is not lit. (LIGHT it.)` : 'It is spent.');
  }
  if (items.isBundle(inst)) out.push(`There are ${inst.qty} here, tied together as one bundle. (UNBUNDLE takes one out; BUNDLE, with loose ones in your other hand, adds to it.)`);
  if (def.lot) out.push(`Too cheap to trade singly: traders buy ${def.plural ?? pluralize(def.name)} only by the tied bundle of ${def.lot}.`);
  if (def.consume) out.push(`You could ${def.consume.verb ?? 'eat'} it.`);
  if (def.read) out.push('There is writing on it. (READ it.)');
  if (def.seed) out.push('It can be planted in tilled ground. (PLANT)');
  if (def.bait) out.push('It would serve as bait for fishing.');
  if (def.shelter) out.push(`A shelter for ${def.shelter.capacity}, good for about ${def.shelter.hours} hours once pitched. (PITCH TENT in open country.)`);
  if (def.gem) {
    if (inst.state.known === false) out.push('You cannot judge its quality by eye. (APPRAISE it, or ask a gem merchant.)');
    if (def.gem.cutInto) out.push('It is uncut — a lapidary wheel would bring out what is in it. (CUT)');
    if (def.gem.heatInto) out.push('The old gem-burners say that stones like this can be transformed by fire. (HEAT)');
    const bonus = Object.entries(def.gem.bonus ?? {}).map(([k, v]) => `+${v} ${k}`).join(', ');
    if (bonus) out.push(`Set in jewelry it would lend: ${bonus}.`);
  }
  const bonus = Object.entries(def.bonus ?? {}).map(([k, v]) => `${(v as number) > 0 ? '+' : ''}${v} ${k}`);
  const sbonus = Object.entries(def.skillBonus ?? {}).map(([k, v]) => `${v > 0 ? '+' : ''}${v} ${skillName(k)}`);
  if (bonus.length || sbonus.length) out.push(`While worn or held: ${[...bonus, ...sbonus].join(', ')}.`);
  if (def.req) {
    const r: string[] = [];
    if (def.req.level) r.push(`level ${def.req.level}`);
    if (def.req.skill) r.push(`${skillName(def.req.skill[0])} ${def.req.skill[1]}`);
    if (def.req.attr) r.push(`${def.req.attr[0]} ${def.req.attr[1]}`);
    out.push(`Requires: ${r.join(', ')}.`);
  }
  if (inst.state.maker) out.push(`It bears the mark of its maker, ${inst.state.maker}.`);
  if (def.fixed) return out.join('\n');
  const notes: string[] = [`Weight ${Math.round(items.weightOf(inst) * 10) / 10} lb`];
  if (def.hands === 2) notes.push('takes both hands to carry');
  if (def.bound) notes.push('cannot be given away or sold');
  if (def.value > 0 && !def.nosell && inst.state.known !== false) {
    const v = items.valueOf(inst);
    const rank = ch.skillRank(p, 'appraisal');
    notes.push(rank >= 25 ? `worth about ${money(v)}` : rank >= 5 ? `worth roughly ${money(Math.max(1, Math.round(v / 6) * 6))}` : v >= 720 ? 'clearly valuable' : v >= 144 ? 'worth a fair sum' : v >= 24 ? 'worth a little' : 'worth next to nothing');
  }
  out.push(`(${notes.join('; ')}.)`);
  return out.join('\n');
}

function describeNpc(p: Player, npcId: string): string {
  const npc = world.npcs.get(npcId);
  if (!npc) return '';
  const mem = ch.npcMemory(p, npc.id);
  const lines = [`**${cap(npcs.npcLabel(p, npc))}**`, npc.desc];
  const doing = npcs.npcActivity(npc, p);
  if (doing) lines.push(`${mem.met ? npc.name : cap(npcs.npcLabel(p, npc).replace(/^an? /, 'the '))} ${doing}.`);
  const hints: string[] = [];
  if (npc.shop) hints.push(npcs.shopOpen(npc) ? 'keeps a shop (LIST to see the wares)' : 'keeps a shop, shut just now');
  if (npc.services?.train) hints.push('teaches (TRAIN)');
  if (npc.services?.heal) hints.push('tends the hurt (HEAL)');
  if (npc.services?.inn) hints.push('lets beds (RENT)');
  if (npc.services?.bank) hints.push('keeps money and strongboxes (BANK)');
  if (npc.services?.pawn) hints.push('lends money on pledges (PAWN)');
  if (npc.shop?.backroom) hints.push('keeps a back room for customers who have earned it (BACKROOM)');
  if (npc.services?.transport?.length) hints.push('carries passengers (TRAVEL)');
  if (npc.services?.game) hints.push('is always ready for a game (PLAY)');
  if (hints.length) lines.push(`This one ${listJoin(hints)}.`);
  const pr = npcs.pronouns(npc);
  if (mem.met || mem.affinity || mem.bought) {
    const a = mem.affinity;
    const they = cap(pr.they);
    lines.push(a >= 60 ? `${they} count${pr.s} you a friend.` : a >= 30 ? `${they} seem${pr.s} to like you.` : a >= 20 ? `${they} ${pr.are} on easy terms with you.`
      : a <= -30 ? `${they} ${pr.do} not care for you at all.` : a <= -10 ? `${they} ${pr.are} cool towards you.` : `${they} know${pr.s} you by sight.`);
  }
  const back = npcs.backroomState(p, npc);
  if (back && (back.open || back.bought > 0)) lines.push(back.open ? `${cap(pr.their)} back room is open to you.` : `You have bought ${back.bought} of the ${back.need} things that make a regular customer here.`);
  lines.push(`(TALK to ${pr.them} to start a conversation.)`);
  return lines.join('\n');
}

function relativeLevel(p: Player, level: number): string {
  const d = level - p.level;
  if (d >= 8) return 'far beyond you';
  if (d >= 4) return 'much more seasoned than you';
  if (d >= 2) return 'more seasoned than you';
  if (d <= -8) return 'a novice beside you';
  if (d <= -3) return 'less seasoned than you';
  return 'about your match';
}

/** A ten-cell gauge: "███████░░░ 34/48". */
function gauge(cur: number, max: number): string {
  const cells = max > 0 ? Math.round(Math.max(0, Math.min(1, cur / max)) * 10) : 0;
  return `${'█'.repeat(cells)}${'░'.repeat(10 - cells)} ${Math.max(0, Math.round(cur))}/${Math.round(max)}`;
}

export function describePlayer(p: Player, o: Player): string {
  const self = p === o;
  const lines = [`**${o.name}${o.title ? `, ${o.title}` : ''}**`];
  const bg = ch.listBackgrounds().find(b => b.id === o.background);
  lines.push(self ? `You are a ${bg?.name.toLowerCase() ?? 'traveller'} of level ${o.level}.` : `${o.name} has the look of a ${bg?.name.toLowerCase() ?? 'traveller'}, ${relativeLevel(p, o.level)}.`);
  lines.push(`${self ? 'You are' : 'They are'} ${conditionOf((o.hp / ch.maxHp(o)) * 100)}${o.pose !== 'standing' ? ` and ${o.pose}` : ''}.`);
  const r = items.inHand(o.id, 'right_hand');
  const l = items.inHand(o.id, 'left_hand');
  if (self) {
    lines.push(`Health  ${gauge(o.hp, ch.maxHp(o))}`);
    lines.push(`Stamina ${gauge(o.sp, ch.maxSp(o))}`);
    lines.push(`Focus   ${gauge(o.fp, ch.maxFp(o))}`);
    lines.push(`Level ${o.level}  ${gauge(o.xp, ch.xpToNext(o.level))} experience`);
    lines.push(`Duits: ${Math.max(0, Math.floor(o.coins))}`);
    lines.push(`Right hand: ${r ? items.nameOf(r, { notes: true }) : 'nothing'}`);
    lines.push(`Left hand: ${l ? items.nameOf(l, { notes: true }) : 'nothing'}`);
  } else if (r || l) lines.push(`They hold ${[r ? `${items.nameOf(r, { notes: true })} in the right hand` : '', l ? `${items.nameOf(l, { notes: true })} in the left` : ''].filter(Boolean).join(' and ')}.`);
  else lines.push('Their hands are empty.');
  const worn = items.wornBy(o.id);
  if (worn.length) {
    const bySlot: string[] = [];
    for (const slot of WEAR_SLOTS) {
      const here = worn.filter(i => i.slot === slot);
      if (here.length) bySlot.push(`${listJoin(here.map(i => items.nameOf(i)))} ${SLOT_LABEL[slot as WearSlot].replace('your', self ? 'your' : 'their')}`);
    }
    lines.push(`${self ? 'You wear' : 'They wear'} ${bySlot.join('; ')}.`);
  } else lines.push(`${self ? 'You are' : 'They are'} wearing nothing to speak of.`);
  const st = ch.activeStatuses(o).filter(s => !s.good).map(s => s.name.toLowerCase());
  if (st.length) lines.push(`${self ? 'You look' : 'They look'} ${listJoin(st)}.`);
  return lines.join('\n');
}

function describeMob(p: Player, m: Mob): string {
  const lines = [`**${cap(combat.mobName(m, 'a'))}**`, m.def.desc];
  lines.push(`It is ${conditionOf((m.hp / m.maxHp) * 100)}.`);
  lines.push(combat.considerText(p, m));
  return lines.join('\n');
}

/** Everything a player might be naming with LOOK AT / EXAMINE, nearest first. */
function findThing(p: Player, text: string): items.Inst | undefined {
  const spec = parseTarget(text);
  if (!spec.words.length) return undefined;
  const pools = [items.heldBy(p.id), items.wornBy(p.id), items.looseInRoom(p.roomId), visibleFixtures(p), stowedItems(p)];
  for (const pool of pools) {
    const hit = findMatch(spec, pool, i => items.matchNames(i));
    if (hit) return hit;
  }
  return undefined;
}

/**
 * Does somebody or something here go by exactly these words: a person's name or keyword, a
 * creature's name (or its last word: the "shark" of a bull shark), a thing called just that,
 * a feature's name or keyword? The beginning of a word does not count here, nor its plural.
 */
function namedExactly(p: Player, room: RoomDef, text: string, words: string[]): boolean {
  const typed = fold(words.join(' '));
  const is = (n?: string): boolean => !!n && fold(n) === typed;
  for (const n of npcs.npcsInRoom(p.roomId)) {
    const name = new Set(fold(n.name).split(/[\s\-,.()]+/));
    if (is(n.short) || (n.keywords ?? []).some(is) || words.every(w => name.has(fold(w)))) return true;
  }
  if (findPlayerHere(p, text)) return true;
  for (const m of mobsInRoom(p.roomId)) {
    if (is(m.def.name) || is(m.def.name.split(/\s+/).pop()) || (m.def.keywords ?? []).some(is)) return true;
  }
  const thing = findThing(p, text);
  if (thing && is(thing.def.name)) return true;
  return visibleFeatures(p, room).some(f => is(f.name) || (f.keywords ?? []).some(is));
}

export function lookIn(p: Player, text: string): void {
  if (!canSee(p)) { p.send('error', 'It is too dark to see.'); return; }
  const inst = findThing(p, text);
  if (!inst) { p.send('error', 'You see no such thing to look into.'); return; }
  if (!inst.def.container) { p.send('text', `${cap(items.nameOf(inst, { article: 'the' }))} is not something you can look inside.`); return; }
  if (!items.isOpen(inst)) { p.send('text', `${cap(items.nameOf(inst, { article: 'the' }))} is ${inst.state.locked ? 'locked' : 'closed'}. (${inst.state.locked ? 'UNLOCK' : 'OPEN'} it first.)`); return; }
  const inside = items.contentsOf(inst);
  const c = inst.def.container;
  if (!inside.length) { p.send('inventory', `${cap(items.nameOf(inst, { article: 'the' }))} is empty. (Room for ${items.capacityOf(inst)}.)`); return; }
  const lines = inside.map(i => `  ${items.nameOf(i, { notes: true })}`);
  p.send('inventory', `${c.surface ? 'On' : 'In'} ${items.nameOf(inst, { article: 'the' })} (${Math.round(items.loadOf(inst) * 10) / 10} of ${items.capacityOf(inst)} filled):\n${lines.join('\n')}`);
}

export function lookAt(p: Player, raw: string): void {
  const text = raw.trim().replace(/^at\s+/i, '');
  // LOOK ALL, EXAMINE EVERYTHING: the whole place, which is what LOOK shows.
  if (!text || bareAll(parseTarget(text))) { showRoom(p, true); return; }
  const lower = text.toLowerCase();
  const inside = lower.match(/^(?:in|inside|into|on)\s+(.+)$/);
  if (inside) { lookIn(p, inside[1]); return; }
  if (['me', 'self', 'myself'].includes(lower)) { p.send('player', describePlayer(p, p)); return; }
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  if (!canSee(p)) { p.send('error', 'It is too dark to make anything out.'); return; }

  const dir = DIR_ALIASES[lower];
  if (dir) {
    const ex = exitOf(room, dir);
    const dest = ex ? world.rooms.get(ex.to) : undefined;
    if (!ex || !dest || (ex.hidden && ex.if && !check(ex.if, { p }))) { p.send('text', 'You see nothing special that way.'); return; }
    const there = [...playersInRoom(dest.id).filter(o => !o.hidden).map(o => o.name), ...mobsInRoom(dest.id).map(m => combat.mobName(m, 'a'))];
    p.send('text', `${cap(dir)} lies ${dest.title}.${there.length ? ` You can make out ${listJoin(there.slice(0, 6))} there.` : ''}`);
    return;
  }

  // A thing in the room's own description, asked for by the very word the description uses ("water",
  // "pilgrims", "dhoneys"), is what was meant, though a person, a creature or something carried may
  // answer loosely to the same word: unless one of them goes by exactly that.
  const asked = parseTarget(text).words;
  const typed = fold(asked.join(' '));
  const detail = Object.entries(room.details ?? {}).find(([key]) => key.split('|').some(k => fold(k) === typed))?.[1];
  if (detail !== undefined && !namedExactly(p, room, text, asked)) { p.send('text', detail); return; }

  const npc = findNpc(p, text);
  if (npc) {
    // A person answers to their keywords and to the beginning of any word ("rake" finds the raker,
    // "kavadi" the kavadi-maker), but not ahead of a thing in reach that is called exactly what
    // was typed (the rake in your hand, the kavadi on your shoulder), unless that is also the
    // person's own name or appearance.
    // A thing's full name, typed to the letter ("straw hat"), means the thing even where somebody's
    // appearance mentions one; only the person's own name stands ahead of it.
    const thing = findThing(p, text);
    if (thing) {
      const toTheLetter = fold(thing.def.name) === typed;
      const person = matchesWholeWords(asked, toTheLetter ? [npc.name] : [npc.name, npc.short]);
      if (!person && matchesWholeWords(asked, [thing.def.name])) { p.send('text', itemDetails(p, thing)); return; }
    }
    p.send('text', describeNpc(p, npc.id));
    return;
  }
  const other = findPlayerHere(p, text);
  if (other) {
    p.send('player', describePlayer(p, other));
    other.send('text', `${p.name} looks you over.`);
    return;
  }
  const spec = parseTarget(text);
  const mob = findMatch(spec, mobsInRoom(p.roomId), m => [m.def.name, ...(m.def.keywords ?? [])]);
  if (mob) { p.send('text', describeMob(p, mob)); return; }
  const inst = findThing(p, text);
  if (inst) { p.send('text', itemDetails(p, inst)); return; }
  const feat = findFeature(p, room, spec.words);
  if (feat) {
    const hints: string[] = [];
    if (feat.read) hints.push('READ');
    for (const a of feat.actions ?? []) hints.push(a.verbs[0].toUpperCase());
    if (feat.sequence) hints.push(feat.sequence.verb.toUpperCase());
    if (feat.answer) hints.push('ANSWER');
    p.send('text', `**${cap(feat.name)}**\n${featureText(p, feat)}${hints.length ? `\n(You might: ${[...new Set(hints)].join(', ')}.)` : ''}`);
    // A looking-glass gives back the looker.
    if (/mirror|looking-glass|looking glass/i.test(`${feat.name} ${(feat.keywords ?? []).join(' ')}`)) p.send('player', describePlayer(p, p));
    return;
  }
  for (const [key, desc] of Object.entries(room.details ?? {})) {
    if (matchesWords(spec.words, key.split('|'))) { p.send('text', desc); return; }
  }
  const way = findEntryWay(p, room, lower);
  if (way) {
    const dest = world.rooms.get(way.toId);
    const inward = dest ? underCover(dest) && !underCover(room) : false;
    const there = dest ? [...playersInRoom(dest.id).filter(o => !o.hidden).map(o => o.name), ...mobsInRoom(dest.id).map(m => combat.mobName(m, 'a'))] : [];
    p.send('text', `**${cap(way.label)}** — ${inward ? 'a way leads inside' : dest && underCover(room) ? 'the way out' : 'a way leads through'}. GO ${way.go} to take it.${there.length ? ` You can make out ${listJoin(there.slice(0, 6))} within.` : ''}`);
    return;
  }
  const tent = voc.structuresIn(room.id).find(s => (s.kind === 'tent' && matchesWords(spec.words, ['tent', 'shelter'])) || (s.kind === 'fire' && matchesWords(spec.words, ['fire', 'campfire'])));
  if (tent) { p.send('text', tent.kind === 'tent' ? `A tent, pitched by ${tent.owner_name}. Its flap is tied shut against the weather.` : 'A campfire, burning steadily. You could cook over it.'); return; }
  p.send('text', 'You see nothing like that here.');
}

// ─────────────────────────────── Searching ───────────────────────────────

/** Going over a dead creature turns out whatever it carried; once is enough. */
function searchBody(p: Player, body: items.Inst): void {
  const name = items.nameOf(body, { article: 'the' });
  if (body.state.searched) { p.send('text', `You have been over ${name} already; there is nothing more.`); return; }
  body.state.searched = true;
  const loot = body.state.loot ?? [];
  delete body.state.loot;
  items.saveState(body);
  toRoom(p.roomId, 'text', `${p.name} goes over ${name}.`, p);
  const names: string[] = [];
  for (const d of loot) {
    const idef = world.items.get(d.item);
    if (!idef) continue;
    const inst = items.place(items.createItem(d.item, d.qty, { nowhere: true }, items.freshState(idef)), { room: p.roomId });
    names.push(items.nameOf(inst, { qty: d.qty, notes: true }));
  }
  p.send('loot', names.length ? `You search ${name} and find: ${listJoin(names)}.` : `You search ${name} and find nothing worth taking.`);
}

export function search(p: Player, arg = ''): void {
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  if (!canSee(p)) { p.send('error', 'You grope about in the dark and find nothing. You need a light.'); return; }
  if (p.target) { p.send('error', 'Not while you are fighting!'); return; }
  // SEARCH <dead creature>: go over a body for whatever it carried or grew.
  if (arg.trim()) {
    const bodies = visibleFixtures(p).filter(f => f.state.creature);
    const body = findMatch(parseTarget(arg), bodies, i => items.matchNames(i));
    if (!body) { p.send('error', 'There is no body like that here to search. (SEARCH alone goes over the place itself.)'); return; }
    searchBody(p, body);
    return;
  }
  const left = ch.cooldownLeft(p, `search:${room.id}`);
  if (left > 0) { p.send('text', 'You have only just been over this place. Give it a moment.'); return; }
  if (p.sp < 2) { p.send('error', 'You are too tired to search properly.'); return; }
  p.sp -= 2;
  ch.setCooldown(p, `search:${room.id}`, 8);
  toRoom(room.id, 'text', `${p.name} searches the place carefully.`, p);
  const found: string[] = [];
  for (const f of room.features ?? []) {
    if (!f.hidden || !check(f.if, { p }) || ch.getFlag(p, foundFlag(room, f))) continue;
    if (attrCheck(p, 'perception', f.hidden, 10)) {
      ch.setFlag(p, foundFlag(room, f));
      found.push(`You notice **${f.name}**.`);
      ch.gainXp(p, 6 + f.hidden, true);
    }
  }
  for (const fx of items.fixturesInRoom(room.id)) {
    const diff = fx.state.hidden;
    if (!diff || ch.getFlag(p, `found_${fx.fixtureKey}`)) continue;
    if (attrCheck(p, 'perception', diff, 10)) {
      ch.setFlag(p, `found_${fx.fixtureKey}`);
      found.push(`Hidden away, you find ${items.nameOf(fx, { notes: true })}!`);
      ch.gainXp(p, 6 + diff, true);
    }
  }
  const hiders = playersInRoom(room.id).filter(o => o.hidden && o !== p);
  for (const h of hiders) {
    if (attrCheck(p, 'perception', 8 + ch.skillRank(h, 'stealth') / 4)) {
      h.hidden = false;
      found.push(`You spot ${h.name} lurking in the shadows!`);
      h.send('text', `${p.name} has spotted you!`);
    }
  }
  p.send('text', found.length ? found.join('\n') : 'You search carefully but find nothing you had not already seen.');
}

// ─────────────────────────────── Reading ───────────────────────────────

export function read(p: Player, arg: string): void {
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  if (!arg.trim()) { p.send('text', 'Read what?'); return; }
  if (!canSee(p)) { p.send('error', 'It is too dark to read.'); return; }
  const spec = parseTarget(arg);
  const inst = findThing(p, arg);
  if (inst?.def.read) {
    p.send('text', `You read ${items.nameOf(inst, { article: 'the' })}:\n${inst.def.read}`);
    quests.questEvent(p, 'use', inst.defId, 1, { tags: inst.def.tags });
    return;
  }
  const feat = findFeature(p, room, spec.words) ?? visibleFeatures(p, room).find(f => f.read && matchesWords(spec.words, featureNames(f)));
  if (feat?.read) { p.send('text', resolveText(feat.read, { p })); return; }
  p.send('text', inst || feat ? 'There is nothing written on that.' : 'You see nothing like that to read.');
}

// ─────────────────────────────── Peering ───────────────────────────────

/** A look before a step: PEER EAST, PEER CUSTOMS HOUSE — what lies that way, if anything can be seen. */
export function peer(p: Player, arg: string): void {
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  if (!canSee(p)) { p.send('error', 'It is too dark here to peer anywhere.'); return; }
  const text = arg.trim().toLowerCase().replace(/^(at|into|in|through|to)\s+/, '');
  if (!text) { p.send('text', 'Peer which way? (PEER <direction or place>.)'); return; }

  // Which way is meant: a point of the compass, or a named way.
  let ex: ExitDef | undefined;
  let saidWay = '';
  const dir = DIR_ALIASES[text];
  if (dir) { ex = exitOf(room, dir); saidWay = dir; }
  if (!ex) {
    const way = findEntryWay(p, room, text);
    if (way) {
      ex = way.gate ?? (way.dir ? exitOf(room, way.dir) : undefined);
      saidWay = `into ${way.label}`;
    }
  }
  if (!ex || (ex.hidden && ex.if && !check(ex.if, { p }))) { p.send('text', 'You see no way to peer there.'); return; }

  // A way can be shut against prying eyes.
  if (ex.if && !check(ex.if, { p })) { p.send('text', `You peer ${saidWay} and see: nothing — the way is shut!`); return; }
  const dest = world.rooms.get(ex.to);
  if (!dest) { p.send('text', 'You see no way to peer there.'); return; }

  // Darkness swallows the view: a dark room, a mine, a cave with no light burning.
  const t = gameTime();
  const dark = (dest.flags ?? []).includes('dark') || dest.terrain === 'mine' || dest.terrain === 'cave';
  if (dark) { p.send('text', `You peer ${saidWay} and see: nothing — it is too dark within!`); return; }

  const night = t.timeOfDay === 'night' && isOutdoors(dest);
  const desc = (night && resolveText(dest.descNight, { p })) || dest.desc;
  p.send('text', `You peer ${saidWay} and see: **${dest.title}**\n${desc}`);
}

// ─────────────────────────────── Commands ───────────────────────────────

register(['look', 'l'], (p, arg) => lookAt(p, arg), { cat: 'Looking', usage: 'LOOK — see where you are. LOOK <thing|person|direction>, LOOK IN <container>.', down: false, busy: true });
register(['examine', 'x', 'exa', 'inspect'], (p, arg) => { if (!arg.trim()) p.send('text', 'Examine what?'); else lookAt(p, arg); }, { cat: 'Looking', usage: 'EXAMINE <thing> — look closely at something.', busy: true });
register(['search'], (p, arg) => search(p, arg), { cat: 'Looking', usage: 'SEARCH — look for hidden things where you stand; SEARCH <dead creature> goes over a body.' });
register(['read'], (p, arg) => read(p, arg), { cat: 'Looking', usage: 'READ <thing> — read a notice, book, letter or inscription.' });
register(['peer'], (p, arg) => peer(p, arg), { cat: 'Looking', usage: 'PEER <direction or place> — see what lies that way before you walk.', busy: true });

register(['exits', 'ex'], p => {
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  if (!canSee(p)) { p.send('text', 'You cannot see the ways out in this darkness.'); return; }
  const ways = visibleExits(p, room);
  p.send('text', ways.length ? `**Ways on from here**\n${ways.map(w => `  ${cap(w.label)} — ${w.entry || w.gate ? `GO ${(w.gate ? w.dir : w.label.replace(/^the\s+/i, '')).toUpperCase()}` : w.to}`).join('\n')}` : 'There is no obvious way out.');
}, { cat: 'Looking', usage: 'EXITS — list the ways out and where they lead.', busy: true });

register(['scan'], p => {
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  if (!canSee(p)) { p.send('text', 'You cannot see a thing.'); return; }
  const lines: string[] = [];
  for (const w of visibleExits(p, room)) {
    const ex = w.gate ? room.gates?.find(g => g.key === w.dir) : exitOf(room, w.dir);
    const dest = ex ? world.rooms.get(ex.to) : undefined;
    if (!dest) continue;
    const there = [...playersInRoom(dest.id).filter(o => !o.hidden).map(o => o.name), ...mobsInRoom(dest.id).map(m => combat.mobName(m, 'a'))];
    lines.push(`  ${cap(w.label)} (${dest.title}): ${there.length ? listJoin(there.slice(0, 6)) : 'nobody in sight'}`);
  }
  p.send('text', lines.length ? `You look about in every direction.\n${lines.join('\n')}` : 'There is nowhere to look.');
}, { cat: 'Looking', usage: 'SCAN — see who and what is in the places next to you.' });

register(['time', 'date', 'weather', 'sky'], p => {
  const room = world.rooms.get(p.roomId);
  const region = room ? world.regions.get(room.region) : undefined;
  const t = gameTime();
  const lines = [`It is ${clockText(t)}, ${dateText(t)}: ${seasonText(t.season)}.`, moonText(t)];
  if (room && region) lines.push(isOutdoors(room) ? weatherText(weatherNow(region.climate), t) : 'You are under cover and cannot see the sky.');
  lines.push(`The tide is ${t.tide}.`);
  p.send('text', lines.join(' '));
}, { cat: 'Looking', usage: 'TIME — the hour, the date, the season, the moon and the weather.', free: true });

register(['consider', 'con'], (p, arg) => {
  const spec = parseTarget(arg);
  const mob = spec.words.length ? findMatch(spec, mobsInRoom(p.roomId), m => [m.def.name, ...(m.def.keywords ?? [])])
    : p.target?.kind === 'mob' ? mobs.get(p.target.uid) : mobsInRoom(p.roomId)[0];
  if (mob) { p.send('text', combat.considerText(p, mob)); return; }
  const other = findPlayerHere(p, arg);
  if (other) { p.send('text', `${other.name} looks ${relativeLevel(p, other.level)}.`); return; }
  p.send('text', 'Consider whom?');
}, { cat: 'Fighting', usage: 'CONSIDER <creature> — size up an opponent before you fight.' });

export { splitOn };
