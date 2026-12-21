import { audit } from '../../db';
import * as ch from '../character';
import { advanceGameMinutes, clockText, dateText } from '../clock';
import * as combat from '../combat';
import * as events from '../events';
import * as items from '../items';
import { findPlayerByName, players, toAll, type Player } from '../state';
import { STATUSES } from '../statuses';
import { bar, cap, fmtDuration, listJoin, money } from '../text';
import type { AttrKey } from '../types';
import { world } from '../world';
import { relocate } from './movement';
import { allCommands, findCommand, register } from './registry';

/** Knowing yourself and the world: help, the character sheet, standings, news — and the keepers' tools. */

// ─────────────────────────────── Help ───────────────────────────────

const CAT_ORDER = ['Movement', 'Looking', 'Hands & inventory', 'Talking', 'People', 'Trade', 'Quests', 'Fighting', 'Rest', 'Party', 'Vocations', 'Character', 'World', 'General'];

function commandsText(p: Player): string {
  const cats = new Map<string, string[]>();
  for (const cmd of allCommands()) {
    if (!cmd.opts.usage || (cmd.opts.admin && !p.isAdmin)) continue;
    const cat = cmd.opts.admin ? 'Keepers' : cmd.opts.cat ?? 'General';
    if (!cats.has(cat)) cats.set(cat, []);
    (cats.get(cat) as string[]).push(cmd.name.toUpperCase());
  }
  const order = [...CAT_ORDER.filter(c => cats.has(c)), ...[...cats.keys()].filter(c => !CAT_ORDER.includes(c))];
  const lines = order.map(c => `**${c}:** ${(cats.get(c) as string[]).join(', ')}`);
  return `${lines.join('\n')}\n(HELP <command> explains any of these. Most can be shortened: INV for INVENTORY, N for NORTH.)`;
}

function help(p: Player, arg: string): void {
  const q = arg.trim().toLowerCase();
  if (!q) {
    const topics = [...world.help.values()].map(h => h.title);
    p.send('text', `**Help**\nType HELP <topic> to read about: ${topics.length ? listJoin(topics.map(t => `**${t}**`)) : 'the commands below'}.\n\n${commandsText(p)}`,
      { help: [...world.help.values()].map(h => ({ id: h.id, title: h.title })) });
    return;
  }
  // Skills: HELP TRAIN tells how training works; HELP <skill> (or HELP TRAIN <skill>) describes one and names its teacher.
  if (q === 'train' || q === 'training') { trainingHelp(p); return; }
  const sq = q.replace(/^train(?:ing)?\s+/, '').replace(/\s+skill$/, '');
  const bySkill = (text: string) => [...world.skills.values()].find(s => s.id === text.replace(/\s+/g, '_') || s.name.toLowerCase() === text);
  if (sq !== q) {
    const trained = bySkill(sq) ?? [...world.skills.values()].find(s => s.name.toLowerCase().startsWith(sq));
    if (trained) { skillHelp(p, trained); return; }
  }
  const topic = world.help.get(q.replace(/\s+/g, '_'))
    ?? [...world.help.values()].find(h => h.title.toLowerCase() === q || (h.keywords ?? []).includes(q))
    ?? [...world.help.values()].find(h => h.title.toLowerCase().includes(q) || (h.keywords ?? []).some(k => k.startsWith(q)));
  if (topic) {
    // A topic that shares its name with a skill also points the reader at the teacher.
    const twin = bySkill(q);
    const note = twin ? `\n\n${teacherLine(twin)}` : '';
    p.send('text', `**${topic.title}**\n${topic.text}${note}`);
    return;
  }
  const exact = bySkill(sq);
  if (exact) { skillHelp(p, exact); return; }
  const cmd = findCommand(q);
  if (cmd && (!cmd.opts.admin || p.isAdmin)) {
    const also = cmd.names.length > 1 ? `\n(Also: ${cmd.names.slice(1).map(n => n.toUpperCase()).join(', ')})` : '';
    p.send('text', `${cmd.opts.usage ?? `${cmd.name.toUpperCase()} — no further notes.`}${also}`);
    return;
  }
  const near = [...world.skills.values()].find(s => s.name.toLowerCase().startsWith(sq) || s.id.startsWith(sq.replace(/\s+/g, '_')));
  if (near) { skillHelp(p, near); return; }
  p.send('text', `There is no help on "${arg.trim()}". (HELP alone lists the topics; COMMANDS lists everything you can type.)`);
}

const SKILL_KINDS: Record<string, string> = {
  combat: 'a fighting skill', survival: 'a skill of the wild', craft: 'a craft', social: 'a social skill',
};

/** HELP TRAIN: how ranks, practice, points and teachers fit together. */
function trainingHelp(p: Player): void {
  const pts = p.data.trainPoints ?? 0;
  p.send('text', [
    '**Training**',
    'Every skill has a rank from 0 to 100, and rises with use: fish and your fishing grows, fight and your blade-work grows.',
    'Each new level also brings one **training point**. Spend it with a teacher: stand with them and TRAIN <skill>, or TRAIN <skill> WITH <teacher> when several masters share a room. One point buys one rank.',
    'Teachers for every skill keep shop in and about Colombo; HELP <skill> tells what a skill does and names its teacher. Lessons can take a skill to rank ten, and three more for every level; beyond that only practice teaches.',
    `You have ${pts} training point${pts === 1 ? '' : 's'} to spend. (SKILLS shows your ranks.)`,
  ].join('\n'));
}

/** Who teaches a skill, and how to ask them. */
function teacherLine(s: import('../types').SkillDef): string {
  const npcs = require('../npcs') as typeof import('../npcs');
  const t = npcs.trainerFor(s.id);
  if (!t) return `No teacher takes pupils in ${s.name.toLowerCase()}; only practice teaches it.`;
  return `Teacher: **${t.npc.name}**, at ${t.room}. (TRAIN ${s.name.toUpperCase()} WITH ${t.npc.name.split(' ').pop()?.toUpperCase()})`;
}

/** HELP <skill>: what it is, where you stand, and who teaches it. */
function skillHelp(p: Player, s: import('../types').SkillDef): void {
  const rank = ch.baseSkill(p, s.id);
  const eff = ch.skillRank(p, s.id);
  const pts = p.data.trainPoints ?? 0;
  p.send('text', [
    `**${s.name}** — ${SKILL_KINDS[s.category] ?? 'a skill'}, quickened by ${s.attr}.`,
    s.desc,
    `Your rank: ${rank}${eff !== rank ? ` (${eff} with gear)` : ''}. Ranks rise with practice, and a teacher adds one for a training point (you have ${pts}; one comes with each new level).`,
    teacherLine(s),
  ].join('\n'));
}

// ─────────────────────────────── Character sheet ───────────────────────────────

const ATTRS: { key: AttrKey; note: string }[] = [
  { key: 'strength', note: 'harder blows, heavier loads' },
  { key: 'agility', note: 'quicker strikes, surer aim, more stamina' },
  { key: 'endurance', note: 'more health and stamina, faster mending' },
  { key: 'intellect', note: 'more focus; quicker at the learned crafts' },
  { key: 'perception', note: 'telling blows, sharp eyes, finding what is hidden' },
  { key: 'presence', note: 'better bargains, readier welcomes' },
  { key: 'willpower', note: 'more focus; steadier under hardship' },
];

function attrText(p: Player, key: AttrKey): string {
  const base = p.attrs[key];
  const bonus = ch.attr(p, key) - base;
  return `${cap(key)} ${base}${bonus ? ` (${bonus > 0 ? '+' : ''}${bonus})` : ''}`;
}

function score(p: Player): void {
  const bg = ch.listBackgrounds().find(b => b.id === p.background)?.name ?? p.background;
  const mhp = ch.maxHp(p); const msp = ch.maxSp(p); const mfp = ch.maxFp(p);
  const w = combat.wielded(p);
  const lines = [
    `**${p.name}${p.title ? `, ${p.title}` : ''}** — level ${p.level} · ${bg}`,
    `Health  ${bar(p.hp, mhp)} ${Math.round(p.hp)}/${mhp}`,
    `Stamina ${bar(p.sp, msp)} ${Math.round(p.sp)}/${msp}`,
    `Focus   ${bar(p.fp, mfp)} ${Math.round(p.fp)}/${mfp}`,
    p.level >= ch.MAX_LEVEL ? 'Experience: you stand at the height of your powers.' : `Experience: ${p.xp} of ${ch.xpToNext(p.level)} toward level ${p.level + 1}`,
    '',
    ATTRS.slice(0, 4).map(a => attrText(p, a.key)).join(' · '),
    ATTRS.slice(4).map(a => attrText(p, a.key)).join(' · '),
  ];
  if (p.attrPoints > 0) lines.push(`*You have ${p.attrPoints} attribute point${p.attrPoints === 1 ? '' : 's'} to spend. (IMPROVE <attribute>)*`);
  const tpts = p.data.trainPoints ?? 0;
  if (tpts > 0) lines.push(`*You have ${tpts} training point${tpts === 1 ? '' : 's'} for a teacher. (HELP TRAIN)*`);
  lines.push('');
  lines.push(`Fighting: ${w.inst ? items.nameOf(w.inst, { article: '' }) : 'bare hands'} (${w.spec.dmg[0]}–${w.spec.dmg[1]} ${w.spec.type}), ${p.stance} stance, armor ${combat.armorSoak(p)}. You favour your ${p.handed} hand.`);
  lines.push(`Purse ${money(p.coins)}${p.bank ? ` · on deposit ${money(p.bank)}` : ''} · load ${Math.round(items.carriedWeight(p.id))} of ${ch.carryCap(p)} lb.`);
  const st = ch.activeStatuses(p);
  if (st.length) lines.push(`Conditions: ${st.map(s => `${s.name} (${fmtDuration(s.left)})`).join(', ')}.`);
  const kills = Object.values(p.data.kills ?? {}).reduce((s, n) => s + n, 0);
  const count = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;
  const bits = [
    count([...p.quests.values()].filter(q => q.times > 0).length, 'quest done', 'quests done'),
    count(p.journal.size, 'discovery', 'discoveries'),
    count(kills, 'creature slain', 'creatures slain'),
  ];
  if (p.data.duelsWon || p.data.duelsLost) bits.push(`duels ${p.data.duelsWon ?? 0}–${p.data.duelsLost ?? 0} (rating ${p.data.rating ?? 1000})`);
  lines.push(`${cap(bits.join(' · '))}.`);
  lines.push(`Time played: ${fmtDuration(p.playSeconds + (Date.now() - p.loginAt) / 1000)}.   (SKILLS · REPUTATION · TITLE · DISCOVERIES)`);
  p.send('status', lines.join('\n'));
}

function skills(p: Player, arg: string): void {
  const q = arg.trim().toLowerCase();
  const showAll = q === 'all';
  const cats: [string, string][] = [['combat', 'Fighting'], ['survival', 'The wild'], ['craft', 'Crafts'], ['social', 'Dealing with people']];
  const out: string[] = ['**Skills** — ranks rise with use (0–100); a teacher can drill you past a sticking point (TRAIN).'];
  for (const [cat, label] of cats) {
    const list = [...world.skills.values()].filter(s => s.category === cat)
      .filter(s => showAll || !q || q === cat || s.name.toLowerCase().startsWith(q) || label.toLowerCase().startsWith(q))
      .map(s => ({ s, st: p.skills.get(s.id) ?? { rank: 0, xp: 0 } }))
      .filter(x => showAll || q || x.st.rank > 0 || x.st.xp > 0)
      .sort((a, b) => b.st.rank - a.st.rank || a.s.name.localeCompare(b.s.name));
    if (!list.length) continue;
    out.push(`**${label}**`);
    for (const { s, st } of list) {
      const eff = ch.skillRank(p, s.id);
      const pct = Math.floor((st.xp / ch.skillXpToNext(st.rank)) * 100);
      out.push(`  ${s.name.padEnd(16)} ${String(st.rank).padStart(3)}${eff !== st.rank ? ` (${eff} with gear)` : ''}  ${bar(pct, 100, 8)}${q && !showAll ? `  — ${s.desc}` : ''}`);
    }
  }
  if (out.length === 1) out.push('  You have no practised skills yet. Everything you do teaches you something.');
  const pts = p.data.trainPoints ?? 0;
  if (pts > 0) out.push(`You have ${pts} training point${pts === 1 ? '' : 's'} to spend with a teacher. (TRAIN <skill> WITH <teacher> · HELP TRAIN)`);
  out.push('(SKILLS ALL lists every skill; SKILLS <name> describes one.)');
  p.send('status', '```\n' + out.join('\n') + '\n```');
}

function improve(p: Player, arg: string): void {
  const q = arg.trim().toLowerCase();
  if (!q) {
    const lines = ATTRS.map(a => `  ${attrText(p, a.key).padEnd(22)} — ${a.note}`);
    p.send('status', `**Attributes** — you have ${p.attrPoints} point${p.attrPoints === 1 ? '' : 's'} to spend (two are earned with each level).\n${lines.join('\n')}\n(IMPROVE <attribute>)`);
    return;
  }
  const hit = ATTRS.find(a => a.key.startsWith(q));
  if (!hit) { p.send('error', `There is no such attribute. (${ATTRS.map(a => a.key).join(', ')})`); return; }
  if (p.attrPoints <= 0) { p.send('error', 'You have no attribute points to spend. Two are earned with each new level.'); return; }
  if (p.attrs[hit.key] >= ch.MAX_ATTR) { p.send('error', `Your ${hit.key} is already as great as a mortal's can be.`); return; }
  p.attrs[hit.key]++;
  p.attrPoints--;
  p.dirty = true;
  p.send('system', `**Your ${hit.key} rises to ${p.attrs[hit.key]}.** (${hit.note}) ${p.attrPoints ? `${p.attrPoints} point${p.attrPoints === 1 ? '' : 's'} left.` : ''}`);
  ch.savePlayer(p);
}

function title(p: Player, arg: string): void {
  const titles = p.data.titles ?? [];
  const q = arg.trim().toLowerCase();
  if (!q) {
    p.send('status', titles.length
      ? `**Your titles:** ${titles.map((t, i) => `${i + 1}. ${t}${t === p.title ? ' *(shown)*' : ''}`).join(' · ')}\n(TITLE <number or name> to show one; TITLE NONE to go without.)`
      : 'You have earned no titles yet. Deeds, discoveries, mastery and victories all bring them.');
    return;
  }
  if (q === 'none' || q === 'off') { p.title = null; p.dirty = true; p.send('text', 'You go by your name alone.'); return; }
  const n = parseInt(q, 10);
  const chosen = Number.isFinite(n) ? titles[n - 1] : titles.find(t => t.toLowerCase() === q) ?? titles.find(t => t.toLowerCase().includes(q));
  if (!chosen) { p.send('error', 'You have no such title.'); return; }
  p.title = chosen;
  p.dirty = true;
  p.send('text', `You will be known as ${p.name}, ${chosen}.`);
}

function discoveries(p: Player): void {
  if (!p.journal.size) { p.send('status', 'You have recorded no discoveries yet. Explore: the island keeps its best things off the road.'); return; }
  const list = [...p.journal.values()];
  p.send('status', `**Discoveries (${list.length})**\n${list.map(t => `  • ${t}`).join('\n')}`);
}

function reputation(p: Player): void {
  const all = [...world.factions.values()];
  const wide = Math.max(...all.map(f => f.name.length)) + 1;
  const lines = all.map(f => {
    const v = ch.repOf(p, f.id);
    return `  ${f.name.padEnd(wide)} ${ch.repRank(v).padEnd(11)} ${v > 0 ? '+' : ''}${v}`;
  });
  p.send('status', '```\n**How you stand with the powers of the island**\n' + lines.join('\n') + '\n```\n(Deeds for one side are often noticed by its rivals.)');
}

function effects(p: Player): void {
  const st = ch.activeStatuses(p);
  if (!st.length) { p.send('status', 'Nothing in particular ails or aids you.'); return; }
  p.send('status', `**Conditions**\n${st.map(s => `  ${s.good ? '+' : '−'} ${s.name} — ${STATUSES[s.id]?.desc ?? ''} (${fmtDuration(s.left)} left)`).join('\n')}`);
}

function where(p: Player): void {
  const room = world.rooms.get(p.roomId);
  const region = room ? world.regions.get(room.region) : undefined;
  if (!room || !region) return;
  const band = region.level ? ` It suits travellers of level ${region.level[0]}–${region.level[1]}.` : '';
  const seen = (p.data.seen ?? []).filter(id => world.rooms.get(id)?.region === region.id).length;
  const total = world.roomsByRegion.get(region.id)?.length ?? 0;
  const bind = p.bindRoom ? world.rooms.get(p.bindRoom) : undefined;
  p.send('text', `You are at **${room.title}**, in ${region.name}. ${region.desc}${band}\nYou have seen ${seen} of ${total} places here.${bind ? ` Your lodging is at ${bind.title}.` : ''}\nIt is ${clockText()}, ${dateText()}.`);
}

// ─────────────────────────────── Session ───────────────────────────────

function quit(p: Player): void {
  if (p.target) { p.send('error', 'Not in the middle of a fight!'); return; }
  ch.savePlayer(p);
  p.send('system', 'Your journey is saved. Ayubowan — may you live long.', { bye: 'quit' });
  p.session.quit = true;
  const conn = p.conn;
  setTimeout(() => conn?.close(), 150);
}

// ─────────────────────────────── Keepers' tools ───────────────────────────────

function adminHelp(p: Player): void {
  const lines = allCommands().filter(c => c.opts.admin).map(c => `  ${c.opts.usage ?? c.name}`);
  p.send('system', `**Keepers' commands**\n${lines.join('\n')}`);
}

function searchDefs<T extends { id: string }>(map: Map<string, T>, q: string, label: (d: T) => string): string {
  const hits = [...map.values()].filter(d => d.id.includes(q) || label(d).toLowerCase().includes(q)).slice(0, 30);
  return hits.length ? hits.map(d => `  ${d.id} — ${label(d)}`).join('\n') : '  (nothing)';
}

function registerAdmin(): void {
  const A = { admin: true, free: true, cat: 'Keepers' } as const;
  register(['@help'], p => adminHelp(p), { ...A, usage: '@HELP — this list.' });
  register(['@goto'], (p, arg) => {
    const q = arg.trim().toLowerCase();
    const other = findPlayerByName(q);
    const room = world.rooms.get(q) ?? (other ? world.rooms.get(other.roomId) : undefined)
      ?? [...world.rooms.values()].find(r => r.title.toLowerCase() === q) ?? [...world.rooms.values()].find(r => r.title.toLowerCase().includes(q) && q.length > 2);
    if (!room) { p.send('error', 'No such room or player. (@FIND ROOM <text>)'); return; }
    audit('admin_goto', `${p.name} -> ${room.id}`, p.accountId);
    relocate(p, room.id, 'The world blurs and reassembles around you.');
  }, { ...A, usage: '@GOTO <room id | room title | player> — go there.' });
  register(['@find'], (p, arg) => {
    const [kind, ...rest] = arg.trim().toLowerCase().split(/\s+/);
    const q = rest.join(' ');
    if (!q) { p.send('system', '@FIND ROOM|ITEM|NPC|CREATURE|QUEST|EVENT <text>'); return; }
    const out = kind.startsWith('room') ? searchDefs(world.rooms, q, r => `${r.title} [${r.region}]`)
      : kind.startsWith('item') ? searchDefs(world.items, q, i => i.name)
        : kind.startsWith('npc') ? searchDefs(world.npcs, q, n => `${n.name} @ ${n.room}`)
          : kind.startsWith('crea') || kind.startsWith('mob') ? searchDefs(world.creatures, q, c => `${c.name} (level ${c.level})`)
            : kind.startsWith('quest') ? searchDefs(world.quests, q, c => c.name)
              : kind.startsWith('event') ? searchDefs(world.events, q, e => e.name) : '  (unknown kind)';
    p.send('system', out);
  }, { ...A, usage: '@FIND <kind> <text> — search the world definitions.' });
  register(['@give'], (p, arg) => {
    const m = arg.trim().match(/^(?:(\d+)\s+)?(\S+)(?:\s+(?:to\s+)?(\S+))?$/i);
    if (!m) { p.send('system', '@GIVE [qty] <item id> [player]'); return; }
    const def = world.items.get(m[2].toLowerCase());
    const target = m[3] ? findPlayerByName(m[3]) : p;
    if (!def || !target) { p.send('error', !def ? 'No such item id. (@FIND ITEM <text>)' : 'No such player online.'); return; }
    const qty = Math.min(parseInt(m[1] ?? '1', 10) || 1, 500);
    const res = items.giveItem(ch.receiver(target), def.id, qty, items.freshState(def, 60));
    audit('admin_give', `${p.name} gave ${qty} x ${def.id} to ${target.name}`, p.accountId);
    target.send('loot', `The keepers grant you ${res.inst ? items.nameOf(res.inst, { qty }) : def.name}.${items.givePhrase(res)}`);
    if (target !== p) p.send('system', `Given ${qty} × ${def.name} to ${target.name}.`);
  }, { ...A, usage: '@GIVE [qty] <item id> [player] — create items.' });
  register(['@coins'], (p, arg) => {
    const m = arg.trim().match(/^(-?\d+)(?:\s+(\S+))?$/);
    const target = m?.[2] ? findPlayerByName(m[2]) : p;
    if (!m || !target) { p.send('system', '@COINS <duits> [player]'); return; }
    ch.addCoins(target, parseInt(m[1], 10));
    audit('admin_coins', `${p.name} gave ${m[1]} duits to ${target.name}`, p.accountId);
    p.send('system', `${target.name} now has ${money(target.coins)}.`);
  }, { ...A, usage: '@COINS <duits> [player] — add (or with a minus, take) money.' });
  register(['@xp'], (p, arg) => {
    const m = arg.trim().match(/^(\d+)(?:\s+(\S+))?$/);
    const target = m?.[2] ? findPlayerByName(m[2]) : p;
    if (!m || !target) { p.send('system', '@XP <amount> [player]'); return; }
    ch.gainXp(target, parseInt(m[1], 10));
    audit('admin_xp', `${p.name} gave ${m[1]} xp to ${target.name}`, p.accountId);
  }, { ...A, usage: '@XP <amount> [player] — grant experience.' });
  register(['@skill'], (p, arg) => {
    const m = arg.trim().toLowerCase().match(/^(\S+)\s+(\d+)(?:\s+(\S+))?$/);
    const target = m?.[3] ? findPlayerByName(m[3]) : p;
    if (!m || !target || !world.skills.has(m[1])) { p.send('system', '@SKILL <skill id> <rank> [player]'); return; }
    const rank = Math.min(ch.MAX_SKILL, parseInt(m[2], 10));
    ch.setSkill(target, m[1], rank);
    audit('admin_skill', `${p.name} set ${m[1]}=${rank} for ${target.name}`, p.accountId);
    p.send('system', `${target.name}: ${m[1]} set to ${rank}.`);
  }, { ...A, usage: '@SKILL <skill id> <rank> [player] — set a skill rank.' });
  register(['@heal'], (p, arg) => {
    const target = arg.trim() ? findPlayerByName(arg) : p;
    if (!target) { p.send('error', 'No such player online.'); return; }
    if (target.isDown) combat.revive(target, p, 1);
    target.hp = ch.maxHp(target); target.sp = ch.maxSp(target); target.fp = ch.maxFp(target);
    for (const s of ch.activeStatuses(target)) if (!s.good) ch.removeStatus(target, s.id, true);
    target.send('system', 'A great ease comes over you. You are whole.');
    ch.sendVitals(target);
  }, { ...A, usage: '@HEAL [player] — restore fully.' });
  register(['@spawn'], (p, arg) => {
    const m = arg.trim().toLowerCase().match(/^(\S+)(?:\s+(\d+))?$/);
    if (!m || !world.creatures.has(m[1])) { p.send('system', '@SPAWN <creature id> [count] (@FIND CREATURE <text>)'); return; }
    const n = Math.min(parseInt(m[2] ?? '1', 10) || 1, 10);
    for (let i = 0; i < n; i++) combat.spawnMob(m[1], p.roomId, true);
    audit('admin_spawn', `${p.name} spawned ${n} x ${m[1]} in ${p.roomId}`, p.accountId);
  }, { ...A, usage: '@SPAWN <creature id> [count] — summon creatures here.' });
  register(['@event'], (p, arg) => {
    const [sub, id, hours] = arg.trim().toLowerCase().split(/\s+/);
    if (sub === 'start' && id) {
      const ev = events.startEvent(id, hours ? parseFloat(hours) : undefined);
      p.send('system', ev ? `Started ${ev.def.name}.` : 'Could not start that (unknown id, or already running).');
      if (ev) audit('admin_event', `${p.name} started ${id}`, p.accountId);
    } else if (sub === 'stop' && id) {
      const ev = events.activeEvents().find(a => a.def.id === id);
      if (!ev) { p.send('error', 'That event is not running.'); return; }
      events.endEvent(ev);
      audit('admin_event', `${p.name} stopped ${id}`, p.accountId);
      p.send('system', `Ended ${ev.def.name}.`);
    } else {
      const running = events.activeEvents().map(a => a.def.id).join(', ') || 'none';
      p.send('system', `Running: ${running}.\nAll events: ${[...world.events.keys()].join(', ')}\n(@EVENT START <id> [game hours] · @EVENT STOP <id>)`);
    }
  }, { ...A, usage: '@EVENT [START <id> [hours] | STOP <id>] — run world events.' });
  register(['@announce'], (p, arg) => {
    const text = arg.trim().slice(0, 400);
    if (!text) return;
    toAll('event', `**Proclamation:** ${text.replace(/[*`]/g, '')}`);
    audit('admin_announce', `${p.name}: ${text}`, p.accountId);
  }, { ...A, usage: '@ANNOUNCE <text> — a proclamation to everyone.' });
  register(['@rumor'], (p, arg) => {
    const text = arg.trim().slice(0, 300);
    if (!text) return;
    events.addRumor(text.replace(/[*`]/g, ''), 'admin', 48);
    p.send('system', 'The rumor is abroad.');
  }, { ...A, usage: '@RUMOR <text> — start a rumor that NPCs and NEWS will repeat.' });
  register(['@time'], (p, arg) => {
    const hours = parseFloat(arg.trim());
    if (!Number.isFinite(hours) || hours <= 0 || hours > 24 * 28) { p.send('system', `It is ${clockText()}, ${dateText()}. (@TIME <game hours to skip>)`); return; }
    advanceGameMinutes(Math.round(hours * 60));
    audit('admin_time', `${p.name} advanced ${hours}h`, p.accountId);
    toAll('event', '*The sun wheels strangely overhead; time lurches forward.*');
    p.send('system', `It is now ${clockText()}, ${dateText()}.`);
  }, { ...A, usage: '@TIME [hours] — show the game clock, or skip it forward.' });
  register(['@kick'], (p, arg) => {
    const target = findPlayerByName(arg.trim().split(/\s+/)[0] ?? '');
    if (!target) { p.send('error', 'No such player online.'); return; }
    audit('admin_kick', `${p.name} kicked ${target.name}`, p.accountId);
    target.send('system', 'You have been removed from the game by a keeper.');
    const conn = target.conn;
    setTimeout(() => conn?.close(), 100);
    p.send('system', `${target.name} has been removed.`);
  }, { ...A, usage: '@KICK <player> — disconnect someone.' });
  register(['@who'], p => {
    const lines = [...players.values()].map(o => `  ${o.name} (L${o.level}) — ${o.roomId}${o.target ? ' [fighting]' : ''}${o.isDown ? ' [down]' : ''}`);
    p.send('system', `**Online (${lines.length})**\n${lines.join('\n')}`);
  }, { ...A, usage: '@WHO — everyone online, with room ids.' });
}

// ─────────────────────────────── Commands ───────────────────────────────

register(['help', '?', 'h'], (p, arg) => help(p, arg), { cat: 'General', usage: 'HELP [topic or command] — how things work.', free: true });
register(['commands', 'cmds'], p => p.send('text', commandsText(p)), { cat: 'General', usage: 'COMMANDS — everything you can type.', free: true });
register(['score', 'sc', 'stats', 'sheet', 'status'], p => score(p), { cat: 'Character', usage: 'SCORE — your character sheet.', free: true });
register(['skills', 'sk', 'abilities'], (p, arg) => skills(p, arg), { cat: 'Character', usage: 'SKILLS [ALL | name] — what you are good at.', free: true });
register(['improve', 'raise', 'attributes', 'attrs'], (p, arg) => improve(p, arg), { cat: 'Character', usage: 'IMPROVE [attribute] — spend the attribute points earned with each level.', free: true });
register(['title', 'titles'], (p, arg) => title(p, arg), { cat: 'Character', usage: 'TITLE [number|name|NONE] — choose the title shown after your name.', free: true });
register(['discoveries', 'atlas', 'found'], p => discoveries(p), { cat: 'Character', usage: 'DISCOVERIES — the notable things you have found.', free: true });
register(['reputation', 'rep', 'standing', 'factions'], p => reputation(p), { cat: 'Character', usage: 'REPUTATION — how the powers of the island regard you.', free: true });
register(['effects', 'conditions', 'ailments', 'affects'], p => effects(p), { cat: 'Character', usage: 'EFFECTS — what ails or aids you just now.', free: true });
register(['where', 'region', 'whereami'], p => where(p), { cat: 'World', usage: 'WHERE — where you are, and how much of the district you have seen.', free: true });
register(['events', 'calendar', 'festivals'], p => p.send('event', events.eventsText()), { cat: 'World', usage: 'EVENTS — festivals, fairs and competitions running or coming up.', free: true });
register(['scores', 'standings', 'ranking'], (p, arg) => p.send('event', events.scoresText(p, arg)), { cat: 'World', usage: 'SCORES — standings in the competitions now running.', free: true });
register(['records', 'fame', 'hall'], (p, arg) => p.send('event', events.recordsText(p, arg)), { cat: 'World', usage: 'RECORDS [board] — the all-time record boards.', free: true });
register(['news', 'rumors', 'rumours', 'tidings'], p => p.send('event', events.newsText(p)), { cat: 'World', usage: 'NEWS — rumors, recent deeds and the state of the markets.', free: true });
register(['market', 'prices'], p => {
  const region = world.rooms.get(p.roomId)?.region ?? '';
  p.send('text', `**Market talk** — ${events.marketText(region)}\n(Prices differ from district to district. Carrying goods from where they are cheap to where they are dear is an honest living.)`);
}, { cat: 'Trade', usage: 'MARKET — what is dear and what is cheap in this district.', free: true });
register(['save'], p => { ch.savePlayer(p); p.send('system', 'Saved. (Your progress is also saved continually as you play.)'); }, { cat: 'General', usage: 'SAVE — save your character now.', free: true });
register(['brief', 'verbose'], (p, _arg, verb) => {
  p.data.brief = verb === 'brief' ? !p.data.brief : false;
  p.dirty = true;
  p.send('system', p.data.brief ? 'Brief mode: places you have already seen are described by name only. (LOOK shows everything.)' : 'Full descriptions are shown everywhere.');
}, { cat: 'General', usage: 'BRIEF — toggle short descriptions for places you already know.', free: true });
register(['quit', 'logout', 'logoff'], p => quit(p), { cat: 'General', usage: 'QUIT — save and leave the game.', free: true, exact: true });
registerAdmin();
