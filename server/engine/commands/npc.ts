import * as ch from '../character';
import { gameTime } from '../clock';
import * as events from '../events';
import * as games from '../games';
import * as items from '../items';
import * as npcs from '../npcs';
import * as quests from '../quests';
import { toRoom, type Player } from '../state';
import { bareAll, cap, findAll, findMatch, fmtDuration, listJoin, money, parseMoney, parseTarget } from '../text';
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
  // LIST BACK ROOM, LIST BACK: what is kept behind the shop.
  const back = arg.trim().match(/^(?:the\s+)?back(?:\s*room)?\b\s*(.*)$/i);
  if (back) { backroom(p, back[1]); return; }
  const npc = shopkeeper(p, arg.replace(/^(from|of|at)\s+/i, ''));
  if (npc) npcs.listShop(p, npc);
}

function backroom(p: Player, arg: string): void {
  const name = arg.trim().replace(/^(from|of|at)\s+/i, '');
  const npc = name ? pickNpc(p, name, n => !!n.shop) : pickNpc(p, '', n => !!n.shop?.backroom) ?? pickNpc(p, '', n => !!n.shop);
  if (!npc || !npc.shop) { p.send('error', name ? 'They are not a trader.' : NO_SHOP); return; }
  if (npcs.willServe(p, npc)) npcs.listBackroom(p, npc);
}

/** Traders in the room who are open and will deal with this character. */
function openTraders(p: Player): NpcDef[] {
  return npcs.npcsInRoom(p.roomId).filter(n => n.shop && npcs.shopOpen(n) && npcs.serves(p, n));
}

function buy(p: Player, arg: string): void {
  if (!arg.trim()) { p.send('text', 'Buy what? (LIST shows what is for sale here.)'); return; }
  const parts = splitOn(arg, ['from']);
  const spec = parseTarget(parts ? parts[0] : arg);
  if (spec.all || !spec.words.length) { p.send('error', 'Say what you want, and how many: BUY 3 ARROWS.'); return; }
  // With nobody named, the trader you are talking to — or failing that, whoever here sells such a thing.
  let named = parts ? parts[1] : '';
  if (!parts) {
    const mine = pickNpc(p, '', n => !!n.shop);
    const query = spec.words.join(' ');
    const seller = mine && npcs.sellsNamed(p, mine, query) ? mine : openTraders(p).find(n => npcs.sellsNamed(p, n, query));
    if (seller) named = seller.name;
  }
  const npc = shopkeeper(p, named);
  if (!npc) return;
  npcs.buy(p, npc, spec.words.join(' '), spec.hasQty ? spec.qty : 1);
}

function sell(p: Player, arg: string): void {
  if (!arg.trim()) { p.send('text', 'Sell what? (SELL <item>, SELL 3 <item>, SELL ALL <item>. VALUE <item> asks what it would fetch.)'); return; }
  const parts = splitOn(arg, ['to']);
  const spec = parseTarget(parts ? parts[0] : arg);
  if (!spec.words.length) { p.send('error', 'Sell all of what? Name the goods.'); return; }
  const pool = [...items.heldBy(p.id), ...stowedItems(p)];
  const matches = findAll(spec, pool, i => items.matchNames(i));
  // With nobody named, the trader you are talking to if they deal in such things — or whoever here pays best for them.
  let named = parts ? parts[1] : '';
  if (!parts && matches.length) {
    const first = matches[0];
    // "Talking to" means just that: with no conversation in hand, the first stall in the street has no claim on the goods.
    const mine = p.convo && p.convo.until > Date.now() ? npcs.npcsInRoom(p.roomId).find(n => n.id === p.convo?.npcId && !!n.shop) : undefined;
    if (mine && npcs.dealsIn(mine, first)) named = mine.name;
    else {
      const best = openTraders(p).filter(n => npcs.dealsIn(n, first))
        .map(n => ({ n, pay: npcs.offerPrice(p, n, first, first.qty) })).sort((x, y) => y.pay - x.pay)[0];
      if (best) named = best.n.name;
    }
  }
  const npc = shopkeeper(p, named);
  if (!npc) return;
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
  // VALUE ALL: what is in each hand, one after the other.
  if (bareAll(spec)) {
    const inHand = items.heldBy(p.id);
    if (!inHand.length) { p.send('text', 'Your hands are empty. (VALUE <thing> prices something in your pack as well.)'); return; }
    for (const each of inHand) valueOne(p, each);
    return;
  }
  const inst = findHeld(p, spec) ?? findMatch(spec, stowedItems(p), i => items.matchNames(i)) ?? findMatch(spec, items.wornBy(p.id), i => items.matchNames(i));
  if (!inst) { p.send('error', 'You are not carrying anything like that.'); return; }
  valueOne(p, inst);
}

function valueOne(p: Player, inst: items.Inst): void {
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
  // Every trader whose stall is open has an opinion: the best offer is named first.
  const traders = npcs.npcsInRoom(p.roomId).filter(n => !!n.shop && npcs.shopOpen(n));
  if (!traders.length) return;
  const it = inst.qty > 1 ? 'them' : 'it';
  const lot = inst.def.lot;
  const loose = !!lot && !(inst.state.tied && inst.qty === lot);
  const offers = traders.filter(t => npcs.dealsIn(t, inst))
    .map(t => ({ t, price: npcs.offerPrice(p, t, inst, loose ? lot! : inst.qty) }))
    .filter(o => o.price > 0)
    .sort((a, b) => b.price - a.price);
  if (!offers.length) {
    p.send('text', traders.length === 1 ? `${traders[0].name} has no use for ${it}.` : `Nobody trading here has a use for ${it}.`);
    return;
  }
  for (const o of offers.slice(0, 3)) {
    p.send('text', loose
      ? `${o.t.name} buys these only by the tied bundle of ${lot} — about ${money(o.price)} the bundle. (BUNDLE ${lot} of them, then SELL BUNDLE.)`
      : `${o.t.name} would give you ${money(o.price)} for ${inst.qty > 1 ? 'the lot' : 'it'}.`);
  }
}

// ─────────────────────────────── Services ───────────────────────────────

function service(p: Player, name: string, want: (n: NpcDef) => boolean, none: string): NpcDef | null {
  const npc = pickNpc(p, name, want);
  if (!npc || !want(npc)) { p.send('error', none); return null; }
  return npcs.willServe(p, npc) ? npc : null;
}

function travel(p: Player, arg: string): void {
  const carriers = npcs.npcsInRoom(p.roomId).filter(n => n.services?.transport?.length);
  if (!carriers.length) { p.send('error', 'Nobody here is offering passage. (Boatmen, carters and bearers wait at landings, gates and resthouses.)'); return; }
  // Several carriers may wait at one landing: the one being spoken with is asked first, then whoever goes to the place named.
  const partner = p.convo && p.convo.until > Date.now() ? carriers.find(n => n.id === p.convo?.npcId) : undefined;
  const order = partner ? [partner, ...carriers.filter(n => n !== partner)] : carriers;
  const npc = order.find(n => npcs.findPassage(n, arg));
  if (!npc) {
    // No place named, or nobody here goes there: everybody's fares.
    const willing = order.filter(n => npcs.serves(p, n));
    if (willing.length) p.send('text', npcs.transportOptions(p, willing));
    else npcs.willServe(p, order[0]);
    return;
  }
  if (!npcs.willServe(p, npc)) return;
  if (notWhileFighting(p)) return;
  const booked = npcs.bookPassage(p, npc, arg);
  if (!booked) return;
  toRoom(p.roomId, 'text', `${p.name} takes passage with ${npc.name}.`, p);
  relocate(p, booked.to, booked.msg, true);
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

// ─────────────────────────────── Pawnbrokers ───────────────────────────────

const PAWN = { rate: 0.3, days: 7, interest: 0.25 };
const MAX_PLEDGES = 8;

function pawnbroker(p: Player): NpcDef | null {
  return service(p, '', n => !!n.services?.pawn, 'There is no pawnbroker here. (They keep barred windows in the bazaars of the towns.)');
}
/** Where a character's pledges wait, whichever broker took them. */
function pawnShelf(p: Player): items.Inst {
  return items.vaultOf(p.id, 'pawn_shelf', 'pawn');
}
function pawnTerms(npc: NpcDef | undefined): typeof PAWN {
  return { ...PAWN, ...npc?.services?.pawn };
}
function redeemCost(inst: items.Inst): number {
  const loan = inst.state.pawnLoan ?? 0;
  return loan + Math.ceil(loan * pawnTerms(world.npcs.get(inst.state.pawnAt ?? '')).interest);
}
/** Pledges past their day are sold, and the broker keeps what they fetch. */
function forfeitPledges(p: Player): void {
  const today = gameTime().dayIndex;
  for (const i of items.contentsOf(pawnShelf(p)).filter(x => (x.state.pawnDue ?? Infinity) < today)) {
    const who = world.npcs.get(i.state.pawnAt ?? '')?.name ?? 'the pawnbroker';
    p.send('text', `*Your pledge of ${items.nameOf(i)} with ${who} ran past its day, and has been sold.*`);
    items.destroyItem(i);
  }
}

function pledges(p: Player): void {
  forfeitPledges(p);
  const all = items.contentsOf(pawnShelf(p));
  if (!all.length) { p.send('text', 'You have nothing in pawn. (PAWN <thing in hand> at a pawnbroker’s raises ready money on it.)'); return; }
  const today = gameTime().dayIndex;
  const lines = all.map(i => {
    const left = (i.state.pawnDue ?? today) - today;
    const who = world.npcs.get(i.state.pawnAt ?? '')?.name ?? 'a pawnbroker';
    return `  ${cap(items.nameOf(i))} — with ${who} — ${money(redeemCost(i))} to redeem — ${left <= 0 ? '**falls forfeit tonight**' : `${left} day${left === 1 ? '' : 's'} left`}`;
  });
  p.send('text', `**Your pledges**\n${lines.join('\n')}\n(REDEEM <thing>, at the broker who holds it.)`);
}

function pawn(p: Player, arg: string): void {
  const npc = pawnbroker(p);
  if (!npc) return;
  forfeitPledges(p);
  if (!arg.trim()) {
    const t = pawnTerms(npc);
    npcs.say(p, npc, `I lend three parts in ten of what a thing is worth, and hold it ${t.days} days. Redeem it in that time for the loan and a quarter again; after that it is mine to sell.`);
    p.send('text', '(PAWN <thing you are holding> · REDEEM <thing> · PLEDGES)');
    return;
  }
  const spec = parseTarget(arg);
  const inst = findHeld(p, spec);
  if (!inst) { p.send('error', 'Lay it on the counter: hold what you mean to pledge in your hand.'); return; }
  const def = inst.def;
  if (def.bound || def.nosell || def.fixed) { npcs.say(p, npc, 'That I cannot lend on.'); return; }
  if (def.container && items.contentsOf(inst).length) { npcs.say(p, npc, 'Empty it first. I lend on the bag, not on what is in it.'); return; }
  if ((def.tags ?? []).includes('contraband') && !(npc.shop?.buys ?? []).includes('contraband')) { npcs.say(p, npc, 'Not that. I will not have it in the house.'); return; }
  const t = pawnTerms(npc);
  const qty = spec.all ? inst.qty : Math.min(spec.hasQty ? spec.qty : inst.qty, inst.qty);
  const loan = Math.floor((items.valueOf(inst) * qty / inst.qty) * t.rate);
  if (loan < 6) { npcs.say(p, npc, 'I do not lend on rubbish. Bring me something worth the ink on the ticket.'); return; }
  if (items.contentsOf(pawnShelf(p)).filter(i => i.state.pawnAt === npc.id).length >= MAX_PLEDGES) {
    npcs.say(p, npc, `I am holding ${MAX_PLEDGES} things of yours already. Redeem one first.`);
    return;
  }
  const part = items.splitOff(inst, qty);
  const name = items.nameOf(part);
  if (part.state.lit) part.state.lit = false;
  part.state.pawnAt = npc.id;
  part.state.pawnLoan = loan;
  part.state.pawnDue = gameTime().dayIndex + t.days;
  items.saveState(part);
  items.moveItem(part, { container: pawnShelf(p).id });
  ch.addCoins(p, loan);
  p.send('loot', `${npc.name} turns ${name} over twice, writes out a ticket, and counts ${money(loan)} onto the counter.`);
  p.send('text', `*(REDEEM it here within ${t.days} days for ${money(redeemCost(part))}. PLEDGES lists what is held for you.)*`);
  toRoom(p.roomId, 'text', `${p.name} pledges something with ${npc.name}.`, p);
  ch.savePlayer(p);
}

function redeem(p: Player, arg: string): void {
  const npc = pawnbroker(p);
  if (!npc) return;
  forfeitPledges(p);
  const mine = items.contentsOf(pawnShelf(p)).filter(i => i.state.pawnAt === npc.id);
  if (!mine.length) { npcs.say(p, npc, 'I am holding nothing of yours.'); return; }
  const text = arg.trim();
  if (!text && mine.length > 1) { pledges(p); return; }
  const spec = parseTarget(text || 'all');
  const names = (i: items.Inst) => items.matchNames(i);
  const list = !text || (spec.all && !spec.words.length) ? mine : spec.all ? findAll(spec, mine, names) : [findMatch(spec, mine, names)].filter((i): i is items.Inst => !!i);
  if (!list.length) { p.send('error', 'Nothing of that kind is held for you here. (PLEDGES lists what is.)'); return; }
  const pr = npcs.pronouns(npc);
  for (const inst of list) {
    const cost = redeemCost(inst);
    if (p.coins < cost) { npcs.say(p, npc, `${cap(items.nameOf(inst, { article: 'the' }))} comes out for ${money(cost)}, and you have ${money(p.coins)}.`); break; }
    const hand = items.freeHand(p.id);
    if (!hand || (inst.def.hands === 2 && !items.bothHandsFree(p.id))) { p.send('error', 'You need a free hand to take it. (STOW or DROP something first.)'); break; }
    if (items.carriedWeight(p.id) + items.weightOf(inst) > ch.carryCap(p) * 1.25) { p.send('error', 'That is more than you could carry with everything else.'); break; }
    ch.addCoins(p, -cost);
    delete inst.state.pawnAt; delete inst.state.pawnLoan; delete inst.state.pawnDue;
    items.saveState(inst);
    const name = items.nameOf(inst);
    items.place(inst, { owner: p.id, slot: hand });
    p.send('loot', `You pay ${npc.name} ${money(cost)}; ${pr.they} tear${pr.s} up the ticket and hand${pr.s} back ${name}.`);
    quests.questEvent(p, 'have', inst.defId, 0, { tags: inst.def.tags });
  }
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
register(['backroom', 'back'], (p, arg) => backroom(p, arg.replace(/^room\b\s*/i, '')), { cat: 'Trade', usage: 'BACKROOM — what a trader keeps in the back for customers who have earned it: fifty things bought there, and the trader’s liking.' });
register(['pawn', 'pledge'], (p, arg) => pawn(p, arg), { cat: 'Trade', usage: 'PAWN <thing in hand> — raise ready money on it at a pawnbroker’s, to REDEEM within seven days.' });
register(['redeem'], (p, arg) => redeem(p, arg), { cat: 'Trade', usage: 'REDEEM [thing|ALL] — buy back a pledge from the pawnbroker who holds it.' });
register(['pledges', 'tickets', 'pawned'], p => pledges(p), { cat: 'Trade', usage: 'PLEDGES — what you have in pawn, where, and how long it has left.', free: true });
register(['buy', 'purchase'], (p, arg) => buy(p, arg), { cat: 'Trade', usage: 'BUY [number] <item>.' });
register(['sell'], (p, arg) => sell(p, arg), { cat: 'Trade', usage: 'SELL [number|ALL] <item> — from your hands or open packs.' });
register(['value', 'appraise', 'price', 'assay'], (p, arg) => value(p, arg), { cat: 'Trade', usage: 'VALUE <item> — judge what something is worth, and what a trader here would pay.' });
register(['haggle', 'bargain'], (p, arg) => {
  const npc = shopkeeper(p, arg.replace(/^with\s+/i, ''));
  if (npc) npcs.haggle(p, npc);
}, { cat: 'Trade', usage: 'HAGGLE — try to talk a trader into better prices for the day.' });
register(['train', 'practice', 'practise'], (p, arg) => {
  // TRAIN, TRAIN <skill>, TRAIN WITH <teacher>, TRAIN <skill> WITH <teacher>.
  let skillArg = arg.trim();
  let who = '';
  const m = /^(?:(.*?)\s+)?with\s+(.+)$/i.exec(skillArg);
  if (m) { skillArg = (m[1] ?? '').trim(); who = m[2].trim(); }
  const npc = service(p, who, n => !!n.services?.train, 'Nobody here gives lessons. (HELP <skill> names a teacher; skills also grow simply by using them.)');
  if (npc) npcs.train(p, npc, skillArg);
}, { cat: 'People', usage: 'TRAIN [skill] [WITH <teacher>] — spend a training point on a rank. (HELP TRAIN)' });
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
