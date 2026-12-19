import * as ch from '../character';
import * as events from '../events';
import * as games from '../games';
import * as items from '../items';
import * as npcs from '../npcs';
import * as quests from '../quests';
import { toRoom, type Player } from '../state';
import { findAll, findMatch, fmtDuration, listJoin, money, parseMoney, parseTarget } from '../text';
import type { NpcDef } from '../types';
import * as voc from '../vocations';
import { world } from '../world';
import { handFor } from './inventory';
import { relocate } from './movement';
import { register } from './registry';
import { findHeld, findNpc, findPlayerHere, notWhileFighting, splitOn, stowedItems } from './util';

/** Dealing with the people of the island: talk, trade, lessons, lodging, banking, passage and work. */

/**
 * The NPC a command is aimed at: the one named; else whoever the player is already talking to
 * (if they fit); else the first person present who offers the service.
 */
function pickNpc(p: Player, name: string, want?: (n: NpcDef) => boolean): NpcDef | undefined {
  if (name.trim()) return findNpc(p, name);
  const here = npcs.npcsInRoom(p.roomId);
  const partner = p.convo && p.convo.until > Date.now() ? here.find(n => n.id === p.convo?.npcId) : undefined;
  if (partner && (!want || want(partner))) return partner;
  return want ? here.find(want) : here[0];
}

// ─────────────────────────────── Conversation ───────────────────────────────

function talk(p: Player, arg: string): void {
  const name = arg.replace(/^(to|with)\s+/i, '').trim();
  const npc = pickNpc(p, name);
  if (!npc) {
    if (name && findPlayerHere(p, name)) { p.send('text', 'To speak with other travellers, just SAY something (or TELL them privately).'); return; }
    p.send('error', name ? 'You see nobody like that to talk to.' : 'There is nobody here to talk to.');
    return;
  }
  npcs.greet(p, npc);
}

function ask(p: Player, arg: string): void {
  let who = '';
  let what = arg.trim();
  const m = what.match(/^(.*?)\s*\babout\b\s*(.*)$/i);
  if (m) { who = m[1].trim(); what = m[2].trim(); }
  let npc = who ? findNpc(p, who) : undefined;
  if (who && !npc) { p.send('error', 'You see nobody like that to ask.'); return; }
  if (!npc && !m) {
    // "ask perera cinnamon" — the first word may name someone here.
    const [first, ...rest] = what.split(/\s+/);
    const guess = first ? findNpc(p, first) : undefined;
    if (guess) { npc = guess; what = rest.join(' '); }
  }
  npc ??= pickNpc(p, '');
  if (!npc) { p.send('error', 'There is nobody here to ask.'); return; }
  if (!what) { npcs.greet(p, npc); return; }
  npcs.converse(p, npc, what);
}

// ─────────────────────────────── Buying and selling ───────────────────────────────

const NO_SHOP = 'Nobody here is buying or selling. (Look for traders in markets and bazaars.)';

function shopkeeper(p: Player, name: string): NpcDef | null {
  const npc = pickNpc(p, name, n => !!n.shop);
  if (!npc || !npc.shop) { p.send('error', name ? 'They are not a trader.' : NO_SHOP); return null; }
  return npcs.willServe(p, npc) ? npc : null;
}

function list(p: Player, arg: string): void {
  const npc = shopkeeper(p, arg.replace(/^(from|of|at)\s+/i, ''));
  if (npc) npcs.listShop(p, npc);
}

function buy(p: Player, arg: string): void {
  if (!arg.trim()) { p.send('text', 'Buy what? (LIST shows what is for sale here.)'); return; }
  const parts = splitOn(arg, ['from']);
  const npc = shopkeeper(p, parts ? parts[1] : '');
  if (!npc) return;
  const spec = parseTarget(parts ? parts[0] : arg);
  if (spec.all || !spec.words.length) { p.send('error', 'Say what you want, and how many: BUY 3 ARROWS.'); return; }
  npcs.buy(p, npc, spec.words.join(' '), spec.hasQty ? spec.qty : 1);
}

function sell(p: Player, arg: string): void {
  if (!arg.trim()) { p.send('text', 'Sell what? (SELL <item>, SELL 3 <item>, SELL ALL <item>. VALUE <item> asks what it would fetch.)'); return; }
  const parts = splitOn(arg, ['to']);
  const npc = shopkeeper(p, parts ? parts[1] : '');
  if (!npc) return;
  const spec = parseTarget(parts ? parts[0] : arg);
  if (!spec.words.length) { p.send('error', 'Sell all of what? Name the goods.'); return; }
  const pool = [...items.heldBy(p.id), ...stowedItems(p)];
  const matches = findAll(spec, pool, i => items.matchNames(i));
  if (!matches.length) { p.send('error', 'You have nothing like that in your hands or your open packs.'); return; }
  // Goods that sell only by the lot: a counted, tied bundle is offered before loose ones.
  const ready = (i: items.Inst) => Number(!!i.def.lot && !!i.state.tied && i.qty === i.def.lot);
  matches.sort((x, y) => ready(y) - ready(x));
  // SELL 2 BUNDLES counts bundles, not the things in them.
  if (spec.hasQty && !spec.all && spec.words.some(w => /^bundles?$/.test(w)) && matches.every(i => i.state.tied)) {
    npcs.sell(p, npc, matches.slice(0, spec.qty), Infinity);
    return;
  }
  const qty = spec.all ? Infinity : spec.hasQty ? spec.qty : matches[0].qty;
  npcs.sell(p, npc, spec.all || spec.hasQty ? matches : [matches[0]], qty);
}

function value(p: Player, arg: string): void {
  if (!arg.trim()) { p.send('text', 'Value what? (VALUE <item you carry>)'); return; }
  const spec = parseTarget(arg);
  const inst = findHeld(p, spec) ?? findMatch(spec, stowedItems(p), i => items.matchNames(i)) ?? findMatch(spec, items.wornBy(p.id), i => items.matchNames(i));
  if (!inst) { p.send('error', 'You are not carrying anything like that.'); return; }
  const expert = pickNpc(p, '', n => !!n.services?.appraise);
  if (inst.state.known === false && expert) {
    const fee = Math.max(6, Math.round(items.valueOf(inst) * 0.02));
    if (p.coins < fee) { p.send('npc', `**${expert.name}** glances at it. "My eye is worth ${money(fee)}. Come back with it."`); return; }
    ch.addCoins(p, -fee);
    p.send('npc', `**${expert.name}** takes ${money(fee)}, screws a glass into one eye and turns the thing to the light...`);
    voc.appraise(p, inst, true);
    return;
  }
  voc.appraise(p, inst, false);
  const trader = pickNpc(p, '', n => !!n.shop);
  if (trader && npcs.shopOpen(trader)) {
    const lot = inst.def.lot;
    if (lot && npcs.dealsIn(trader, inst) && !(inst.state.tied && inst.qty === lot)) {
      const each = npcs.offerPrice(p, trader, inst, lot);
      p.send('text', `${trader.name} buys these only by the tied bundle of ${lot}${each > 0 ? ` — about ${money(each)} the bundle` : ''}. (BUNDLE ${lot} of them, then SELL BUNDLE.)`);
      return;
    }
    const all = npcs.dealsIn(trader, inst) ? npcs.offerPrice(p, trader, inst, inst.qty) : 0;
    p.send('text', all > 0 ? `${trader.name} would give you ${money(all)} for ${inst.qty > 1 ? 'the lot' : 'it'}.` : `${trader.name} has no use for ${inst.qty > 1 ? 'them' : 'it'}.`);
  }
}

// ─────────────────────────────── Services ───────────────────────────────

function service(p: Player, name: string, want: (n: NpcDef) => boolean, none: string): NpcDef | null {
  const npc = pickNpc(p, name, want);
  if (!npc || !want(npc)) { p.send('error', none); return null; }
  return npcs.willServe(p, npc) ? npc : null;
}

function travel(p: Player, arg: string): void {
  const npc = service(p, '', n => !!n.services?.transport?.length, 'Nobody here is offering passage. (Boatmen, carters and bearers wait at landings, gates and resthouses.)');
  if (!npc) return;
  if (!arg.trim()) { p.send('text', npcs.transportOptions(p, npc)); return; }
  if (notWhileFighting(p)) return;
  const booked = npcs.bookPassage(p, npc, arg);
  if (!booked) return;
  toRoom(p.roomId, 'text', `${p.name} sets out with ${npc.name}.`, p);
  relocate(p, booked.to, booked.msg);
  ch.savePlayer(p);
}

// ─────────────────────────────── Banking ───────────────────────────────

function banker(p: Player): { name: string } | null {
  const npc = npcs.npcsInRoom(p.roomId).find(n => n.services?.bank);
  if (npc) return { name: npc.name };
  if ((world.rooms.get(p.roomId)?.flags ?? []).includes('bank')) return { name: 'The clerk' };
  p.send('error', 'You need to be at a counting-house, or with someone who keeps money. (Look for the shroffs and chetty money-houses of the towns.)');
  return null;
}

function balance(p: Player): void {
  const who = banker(p);
  if (!who) return;
  const box = items.vaultOf(p.id);
  const inside = items.contentsOf(box);
  p.send('text', `${who.name} runs a finger down the ledger. You have **${money(p.bank)}** on deposit and ${money(p.coins)} in your purse.\nYour strongbox holds ${inside.length ? listJoin(inside.map(i => items.nameOf(i))) : 'nothing'}.\n(DEPOSIT <amount or item> · WITHDRAW <amount or item> · VAULT)`);
}

function storeItem(p: Player, arg: string, who: { name: string }): void {
  const spec = parseTarget(arg);
  const inst = findHeld(p, spec);
  if (!inst) { p.send('error', 'Name a sum of money, or something you are holding. (Things go into the strongbox from your hands.)'); return; }
  const box = items.vaultOf(p.id);
  const qty = spec.all ? inst.qty : Math.min(spec.hasQty ? spec.qty : inst.qty, inst.qty);
  const err = items.fitError(box, inst, qty);
  if (err) { p.send('error', err); return; }
  if (inst.state.lit) { inst.state.lit = false; items.saveState(inst); }
  const name = items.nameOf(inst, { qty });
  items.place(items.splitOff(inst, qty), { container: box.id });
  p.send('text', `${who.name} locks ${name} away in your strongbox.`);
  ch.savePlayer(p);
}

function retrieveItem(p: Player, arg: string, who: { name: string }): void {
  const spec = parseTarget(arg);
  const box = items.vaultOf(p.id);
  const inst = findMatch(spec, items.contentsOf(box), i => items.matchNames(i));
  if (!inst) { p.send('error', 'There is nothing like that in your strongbox. (VAULT lists what is.)'); return; }
  const qty = spec.all ? inst.qty : Math.min(spec.hasQty ? spec.qty : inst.qty, inst.qty);
  const hand = handFor(p, inst);
  if (!hand) { p.send('error', 'You need a free hand to take it. (STOW or DROP something first.)'); return; }
  const each = items.weightOf(inst) / Math.max(1, inst.qty);
  if (items.carriedWeight(p.id) + each * qty > ch.carryCap(p) * 1.25) { p.send('error', 'That is more than you could carry with everything else.'); return; }
  const name = items.nameOf(inst, { qty });
  items.place(items.splitOff(inst, qty), { owner: p.id, slot: hand });
  p.send('text', `${who.name} fetches ${name} from your strongbox and hands ${qty > 1 ? 'them' : 'it'} over.`);
  quests.questEvent(p, 'have', inst.defId, 0, { tags: inst.def.tags });
  ch.savePlayer(p);
}

function deposit(p: Player, arg: string): void {
  const who = banker(p);
  if (!who) return;
  const text = arg.trim().toLowerCase();
  if (!text) { p.send('text', 'Deposit what? (DEPOSIT 5 FANAMS, DEPOSIT ALL, or DEPOSIT <something you are holding>)'); return; }
  const amount = text === 'all' || text === 'all coins' || text === 'everything' ? p.coins : parseMoney(text);
  if (amount === null) { storeItem(p, arg, who); return; }
  if (amount <= 0) { p.send('error', 'You have nothing to deposit.'); return; }
  if (amount > p.coins) { p.send('error', `You only have ${money(p.coins)} in your purse.`); return; }
  ch.addCoins(p, -amount);
  p.bank += amount;
  p.dirty = true;
  p.send('text', `${who.name} counts ${money(amount)} twice and enters it in the ledger. On deposit: ${money(p.bank)}.`);
  ch.savePlayer(p);
}

function withdraw(p: Player, arg: string): void {
  const who = banker(p);
  if (!who) return;
  const text = arg.trim().toLowerCase();
  if (!text) { p.send('text', 'Withdraw what? (WITHDRAW 5 FANAMS, WITHDRAW ALL, or WITHDRAW <something in your strongbox>)'); return; }
  const amount = text === 'all' || text === 'all coins' ? p.bank : parseMoney(text);
  if (amount === null) { retrieveItem(p, arg, who); return; }
  if (amount <= 0) { p.send('error', 'You have nothing on deposit.'); return; }
  if (amount > p.bank) { p.send('error', `You only have ${money(p.bank)} on deposit.`); return; }
  p.bank -= amount;
  ch.addCoins(p, amount);
  p.dirty = true;
  p.send('text', `${who.name} counts out ${money(amount)} onto the table. Left on deposit: ${money(p.bank)}.`);
  ch.savePlayer(p);
}

// ─────────────────────────────── Work and the journal ───────────────────────────────

function journal(p: Player, arg: string): void {
  if (!arg.trim()) { p.send('quest', quests.journalText(p)); return; }
  const quest = quests.findQuestByName(p, arg);
  if (!quest) { p.send('error', 'You have no quest of that name. (QUESTS lists them.)'); return; }
  p.send('quest', quests.questDetail(p, quest));
}

function abandon(p: Player, arg: string): void {
  if (!arg.trim()) { p.send('text', 'Abandon which quest? (ABANDON <name>)'); return; }
  const active = [...p.quests].filter(([, s]) => s.status === 'active').map(([id]) => world.quests.get(id)).filter((q): q is NonNullable<typeof q> => !!q);
  const quest = quests.findQuestByName(p, arg, active);
  if (!quest) { p.send('error', 'You have no such quest in hand.'); return; }
  if (quest.category === 'main') { p.send('text', `**${quest.name}** is part of the story of this country, and is not to be dropped like an errand. It will keep until you are ready for it.`); return; }
  if (!quests.abandonQuest(p, quest.id)) { p.send('error', 'You cannot abandon that.'); return; }
  p.send('quest', `You give up on **${quest.name}**. (You can take it up again from whoever offered it.)`);
}

function bounties(p: Player): void {
  const list = events.activeBounties();
  if (!list.length) { p.send('text', 'The notice boards are bare just now. Bounties and requisitions are posted as the island\'s needs change — look again later.'); return; }
  const lines = list.map(q => {
    const state = p.quests.get(q.id);
    const mark = state?.status === 'active' ? ' *(taken)*' : state?.times ? ' *(done)*' : '';
    return `  **${q.name}** (level ${q.level})${mark} — ${q.desc} *Comes down in ${fmtDuration(events.bountyTimeLeft(q.id))}.*`;
  });
  p.send('quest', `**Notices posted across the island**\n${lines.join('\n')}\n(ACCEPT <name> takes one up from anywhere; the reward is paid when the work is done.)`);
}

// ─────────────────────────────── Commands ───────────────────────────────

register(['talk', 'speak', 'hail'], (p, arg) => talk(p, arg), { cat: 'People', usage: 'TALK [person] — greet someone and hear what they have to say, what they sell and what work they offer.' });
register(['ask'], (p, arg) => ask(p, arg), { cat: 'People', usage: 'ASK [person] ABOUT <subject> — put a question. You can also simply SAY things to someone you are talking with.' });
register(['topics'], p => {
  const npc = pickNpc(p, '');
  if (!npc) { p.send('error', 'There is nobody here to talk to.'); return; }
  if (!ch.npcMemory(p, npc.id).met) npcs.greet(p, npc);
  else npcs.showPrompts(p, npc);
}, { cat: 'People', usage: 'TOPICS — what the person you are talking to can tell you about.' });
register(['list', 'wares', 'shop', 'browse'], (p, arg) => list(p, arg), { cat: 'Trade', usage: 'LIST — see what a trader here is selling.' });
register(['buy', 'purchase'], (p, arg) => buy(p, arg), { cat: 'Trade', usage: 'BUY [number] <item>.' });
register(['sell'], (p, arg) => sell(p, arg), { cat: 'Trade', usage: 'SELL [number|ALL] <item> — from your hands or open packs.' });
register(['value', 'appraise', 'price', 'assay'], (p, arg) => value(p, arg), { cat: 'Trade', usage: 'VALUE <item> — judge what something is worth, and what a trader here would pay.' });
register(['haggle', 'bargain'], (p, arg) => {
  const npc = shopkeeper(p, arg.replace(/^with\s+/i, ''));
  if (npc) npcs.haggle(p, npc);
}, { cat: 'Trade', usage: 'HAGGLE — try to talk a trader into better prices for the day.' });
register(['train', 'practice', 'practise'], (p, arg) => {
  const npc = service(p, '', n => !!n.services?.train, 'Nobody here gives lessons. (Skills also grow simply by using them.)');
  if (npc) npcs.train(p, npc, arg);
}, { cat: 'People', usage: 'TRAIN [skill] — pay a teacher for a lesson.' });
register(['learn'], (p, arg) => {
  const npc = service(p, '', n => !!n.services?.recipes?.length, 'Nobody here has a craft to teach you.');
  if (npc) npcs.learnFrom(p, npc, arg);
}, { cat: 'People', usage: 'LEARN [recipe] — have a craftsman show you how something is made.' });
register(['heal', 'healing'], p => {
  const npc = service(p, '', n => !!n.services?.heal, 'There is no healer here. (Look for a vedarala, a surgeon or a monastery infirmary.)');
  if (npc) npcs.heal(p, npc);
}, { cat: 'People', usage: 'HEAL — have a healer here see to your hurts and ailments.' });
register(['rent', 'lodge', 'lodging', 'bed'], p => {
  if (notWhileFighting(p)) return;
  const npc = service(p, '', n => !!n.services?.inn, 'Nobody here lets beds. (Look for an inn, an ambalama resthouse or a hospitable household.)');
  if (npc) npcs.rentBed(p, npc);
}, { cat: 'People', usage: 'RENT — take a bed for the night: full rest, and the place you are carried to if struck down.' });
register(['travel', 'passage', 'sail', 'voyage', 'ride', 'fare'], (p, arg) => travel(p, arg), { cat: 'People', usage: 'TRAVEL [place] — take passage with a boatman, carter or bearer here.' });
register(['play', 'gamble', 'wager'], (p, arg) => {
  if (notWhileFighting(p)) return;
  const npc = service(p, '', n => !!n.services?.game, 'Nobody here is playing anything. (Look for board players and riddlers in taverns, resthouses and village squares.)');
  if (npc) games.startGame(p, npc, arg);
}, { cat: 'People', usage: 'PLAY [stake] — sit down to a game of pancha keliya or olinda keliya, or try a riddler.' });
register(['choose'], (p, arg) => npcs.chooseReward(p, arg), { cat: 'Quests', usage: 'CHOOSE <number> — pick your reward when a quest offers a choice.' });
register(['bank', 'balance', 'account'], p => balance(p), { cat: 'Trade', usage: 'BANK — your money on deposit and your strongbox.' });
register(['vault', 'strongbox'], p => balance(p), {});
register(['deposit', 'store'], (p, arg) => deposit(p, arg), { cat: 'Trade', usage: 'DEPOSIT <amount|ALL|item in hand> — at a counting-house.' });
register(['withdraw', 'retrieve'], (p, arg) => withdraw(p, arg), { cat: 'Trade', usage: 'WITHDRAW <amount|ALL|item> — at a counting-house.' });
register(['quests', 'quest', 'journal', 'tasks'], (p, arg) => journal(p, arg), { cat: 'Quests', usage: 'QUESTS — your quest journal. QUEST <name> — the details of one.', free: true });
register(['abandon'], (p, arg) => abandon(p, arg), { cat: 'Quests', usage: 'ABANDON <quest> — give up a quest.', free: true });
register(['bounties', 'notices', 'bounty'], p => bounties(p), { cat: 'Quests', usage: 'BOUNTIES — hunts and requisitions currently posted across the island.', free: true });
