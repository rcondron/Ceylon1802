import * as ch from '../character';
import * as combat from '../combat';
import * as items from '../items';
import {
  findPlayerByName, mobs, mobsInRoom, parties, partyOf, players, playersInRoom, toParty, toRoom,
  type Mob, type Party, type Player, type Pose, type Stance,
} from '../state';
import { cap, clamp, money, parseMoney, parseTarget } from '../text';
import * as voc from '../vocations';
import { world } from '../world';
import { fetchToHand } from './inventory';
import * as movement from './movement';
import { isDark } from './movement';
import { register } from './registry';
import { findMob, findNpc, findPlayerHere, notWhileFighting, splitOn } from './util';

/** Fighting, duels, first aid, stealth, rest and travelling companions. */

// ─────────────────────────────── Attacking ───────────────────────────────

/** Why this player may not attack that creature here, or null. */
function mobBar(p: Player, mob: Mob): string | null {
  if (mob.def.protected) return mob.def.protected;
  // A creature that has already set upon you may always be fought off.
  if (mob.targetId === p.id) return null;
  return combat.canFightHere(world.rooms.get(p.roomId));
}

function playerBar(p: Player, other: Player): string | null {
  if (other === p) return 'You would only hurt yourself.';
  if (other.isDown) return `${other.name} is already down.`;
  if (p.partyId && p.partyId === other.partyId && !(p.duel?.active && p.duel.opponentId === other.id)) return 'You cannot attack a member of your own party. (DUEL them if you must.)';
  return combat.pvpAllowed(p, other);
}

/** How long until the newly engaged player may strike, in round words. */
function readyLine(p: Player): string {
  const secs = combat.cooldownLeft(p);
  return `You close the distance and square up — ready to strike in about ${secs}s. (SWING, JAB, PUNCH, KICK or SHOOT.)`;
}

function attackMob(p: Player, mob: Mob): boolean {
  if (p.target?.kind === 'mob' && p.target.uid === mob.uid) return true;
  const bar = mobBar(p, mob);
  if (bar) { p.send('error', bar); return false; }
  const fromHiding = p.hidden;
  const ranged = !!combat.wielded(p).spec.ranged;
  combat.engageMob(p, mob);
  p.send('combat', fromHiding ? (ranged ? `Unseen, you mark down ${combat.mobName(mob)}.` : `You spring from hiding at ${combat.mobName(mob)}!`) : `You attack ${combat.mobName(mob)}!`);
  p.send('text', readyLine(p));
  toRoom(p.roomId, 'combat', `${p.name} attacks ${combat.mobName(mob)}!`, p);
  return true;
}

function attackPlayer(p: Player, other: Player): boolean {
  if (p.target?.kind === 'player' && p.target.id === other.id) return true;
  const bar = playerBar(p, other);
  if (bar) { p.send('error', bar); return false; }
  combat.engagePlayer(p, other);
  p.send('combat', `You attack ${other.name}!`);
  p.send('text', readyLine(p));
  other.send('combat', `**${p.name} attacks you!**`);
  toRoom(p.roomId, 'combat', `${p.name} attacks ${other.name}!`, [p, other]);
  return true;
}

/** Face a foe (and, if already squared up, land a standard blow). Every blow is the player's own doing. */
function attack(p: Player, arg: string): void {
  const text = arg.trim();
  if (!text) {
    if (p.target) { combat.strike(p, 'auto'); return; }
    const foe = mobsInRoom(p.roomId).find(m => m.targetId === p.id);
    if (foe) { attackMob(p, foe); return; }
    p.send('text', 'Attack what? (ATTACK <creature>; CONSIDER <creature> to size it up first.)');
    return;
  }
  const already = p.target && isCurrentTarget(p, text);
  if (!engage(p, text)) return;
  if (already) combat.strike(p, 'auto');
}

/** Whether the named thing is the foe the player already faces. */
function isCurrentTarget(p: Player, text: string): boolean {
  if (p.target?.kind === 'mob') { const m = findMob(p, text); return !!m && m.uid === p.target.uid; }
  if (p.target?.kind === 'player') { const o = findPlayerHere(p, text); return !!o && o.id === p.target.id; }
  return false;
}

/** Square up to whatever the words name. True if the player now faces it. */
function engage(p: Player, text: string): boolean {
  const mob = findMob(p, text);
  if (mob) return attackMob(p, mob);
  const other = findPlayerHere(p, text);
  if (other) return attackPlayer(p, other);
  const npc = findNpc(p, text);
  if (npc) { p.send('error', 'You think better of it. They have done you no harm — and they have friends here.'); return false; }
  p.send('error', 'You see nothing like that to fight here.');
  return false;
}

/**
 * One typed blow: "SWING crab", "JAB crab WITH dagger", "PUNCH crab", "KICK crab". Naming a foe
 * not yet faced squares up to them first; the blow itself waits until the fighter is ready.
 */
function strikeCmd(p: Player, arg: string, kind: combat.StrikeKind): void {
  const parts = splitOn(arg, ['with', 'using']);
  const targetText = (parts ? parts[0] : arg).trim();
  const weaponText = parts ? parts[1].trim() : '';

  let named: items.Inst | null = null;
  if (weaponText) {
    if (kind === 'punch' || kind === 'kick') { p.send('text', `A ${kind} wants no weapon — your own limbs serve.`); return; }
    named = items.heldBy(p.id).find(i => itemNamed(i, weaponText)) ?? null;
    if (!named) { p.send('error', 'You hold nothing like that. (HANDS shows what you hold.)'); return; }
    if (!named.def.weapon && kind !== 'swing') { p.send('error', `${cap(items.nameOf(named, { article: 'the' }))} is no weapon — though you could SWING it.`); return; }
  }

  if (targetText) {
    const already = isCurrentTarget(p, targetText);
    if (!engage(p, targetText)) return;
    if (!already) return; // Newly squared up: the blow comes when they are ready and strike again.
  } else if (!p.target) {
    const foe = mobsInRoom(p.roomId).find(m => m.targetId === p.id);
    if (foe) { if (!attackMob(p, foe)) return; return; }
    p.send('text', `${cap(kind === 'auto' ? 'strike' : kind)} what? You are not fighting anyone. (ATTACK <target> first.)`);
    return;
  }
  combat.strike(p, kind, named);
}

/** Loose, bare matching of a held item by name. */
function itemNamed(i: items.Inst, text: string): boolean {
  const q = text.toLowerCase();
  return items.matchNames(i).some(n => n.toLowerCase() === q || n.toLowerCase().includes(q));
}

/** Try to back out of the fight without running: a roll, and once clear you may walk away. */
function retreat(p: Player, opts: { sure?: boolean; quickMs?: number } = {}): void {
  const hostile = mobsInRoom(p.roomId).filter(m => m.targetId === p.id);
  if (!p.target && !hostile.length) { p.send('text', 'You are not fighting anyone.'); return; }
  if (p.duel?.active) {
    const foe = players.get(p.duel.opponentId);
    if (foe) { p.send('text', 'You step back and lower your guard — the duel is forfeit.'); combat.endDuel(foe, p, 'forfeit'); return; }
  }
  if (!opts.sure && Date.now() < p.nextAttackAt) {
    p.send('combat', `You look for your moment, but you are still recovering — ${combat.cooldownLeft(p)}s before your next move.`);
    combat.sendCooldown(p);
    return;
  }
  let foeLevel = 1;
  if (p.target?.kind === 'mob') foeLevel = mobs.get(p.target.uid)?.def.level ?? 1;
  else if (p.target?.kind === 'player') foeLevel = players.get(p.target.id)?.level ?? 1;
  else if (hostile.length) foeLevel = Math.max(...hostile.map(m => m.def.level));
  const odds = clamp(60 + (ch.attr(p, 'agility') - 10) * 3 + ch.skillRank(p, 'dodge') / 3 - (foeLevel - p.level) * 3 - (ch.hasStatus(p, 'stunned') ? 30 : 0), 20, 94);
  if (!opts.sure && Math.random() * 100 >= odds) {
    p.send('combat', 'You try to back away, but your foe presses in — you cannot get clear!');
    toRoom(p.roomId, 'combat', `${p.name} gives ground, but cannot break away.`, p);
    p.nextAttackAt = Math.max(p.nextAttackAt, Date.now() + 2500);
    combat.sendCooldown(p);
    return;
  }
  const now = Date.now();
  for (const m of mobsInRoom(p.roomId)) {
    if (m.targetId !== p.id && !m.threat.has(p.id)) continue;
    m.threat.delete(p.id);
    if (m.targetId === p.id) m.targetId = null;
    m.noticed.set(p.id, now + 4000); // A few clear moments to withdraw before it takes new notice.
  }
  combat.stopFighting(p);
  p.nextAttackAt = opts.quickMs ? Date.now() + opts.quickMs : Math.max(p.nextAttackAt, Date.now() + combat.disengageDelayMs(p));
  combat.sendCooldown(p);
  if (opts.quickMs) {
    p.send('combat', '**You throw yourself backward, flip clean over, and come down upright out of reach.**');
    toRoom(p.roomId, 'combat', `${p.name} flips backward out of the fight and lands upright.`, p);
  } else {
    p.send('combat', '**You back away, guard up, out of the fight.** You may withdraw while the moment lasts.');
    toRoom(p.roomId, 'combat', `${p.name} backs out of the fight, guard up.`, p);
  }
}

/** A bound that closes the distance in a breath: for those with the trick of it. */
function leap(p: Player, arg: string): void {
  if (ch.skillRank(p, 'acrobatics') < 1) { p.send('error', 'You do not have the trick of it. (Acrobatics can be learned — HELP ACROBATICS.)'); return; }
  const text = arg.trim();
  if (!text) { p.send('text', 'Leap at what? (LEAP <creature>)'); return; }
  const before = p.nextAttackAt;
  if (!engage(p, text)) return;
  if (p.nextAttackAt === before && !p.target) return;
  p.nextAttackAt = Math.min(p.nextAttackAt, Date.now() + 2000);
  combat.sendCooldown(p);
  p.sp = Math.max(0, p.sp - 3);
  p.send('combat', '**You leap in like a cat, already within reach.**');
  toRoom(p.roomId, 'combat', `${p.name} leaps in like a cat.`, p);
  ch.gainSkill(p, 'acrobatics', 2, 5);
}

/** The flip: out of a fight in a single spring, ignoring the moment everyone else must wait for. */
function flip(p: Player, arg: string): void {
  const rank = ch.skillRank(p, 'acrobatics');
  if (rank < 1) { p.send('error', 'You do not have the trick of it. (Acrobatics can be learned — HELP ACROBATICS.)'); return; }
  if (rank < 10) { p.send('error', 'You know the leap, but not yet the flip: that wants Acrobatics 10.'); return; }
  const fighting = p.target || mobsInRoom(p.roomId).some(m => m.targetId === p.id);
  if (!fighting) { p.send('text', 'You are not fighting anyone.'); return; }
  const word = arg.trim().toLowerCase().replace(/^(to\s+the|to)\s+/, '');
  ch.gainSkill(p, 'acrobatics', 3, 12);
  if (!word || word === 'back') { retreat(p, { sure: true, quickMs: 1000 }); return; }
  movement.flee(p, word, { sure: true, quickMs: 1000 });
}

function assist(p: Player, arg: string): void {
  const name = arg.trim();
  const friends = name ? [findPlayerHere(p, name)].filter((x): x is Player => !!x)
    : playersInRoom(p.roomId).filter(o => o !== p && p.partyId && o.partyId === p.partyId);
  const friend = friends.find(o => o.target);
  if (!friend || !friend.target) { p.send('text', name ? 'They are not fighting anything.' : 'None of your companions here is fighting. (ASSIST <player>)'); return; }
  if (friend.target.kind === 'mob') {
    const mob = mobs.get(friend.target.uid);
    if (mob && mob.roomId === p.roomId) { attackMob(p, mob); return; }
  } else {
    const foe = players.get(friend.target.id);
    if (foe && foe.roomId === p.roomId) { attackPlayer(p, foe); return; }
  }
  p.send('text', 'Their foe is no longer here.');
}

function stance(p: Player, arg: string): void {
  const all: Stance[] = ['aggressive', 'balanced', 'defensive'];
  const want = arg.trim().toLowerCase();
  if (!want) {
    p.send('text', `You are fighting in a **${p.stance}** stance.\n  AGGRESSIVE — hit harder, guard less.\n  BALANCED — neither one thing nor the other.\n  DEFENSIVE — guard well, hit lighter.\n(STANCE <name> to change.)`);
    return;
  }
  const chosen = all.find(s => s.startsWith(want));
  if (!chosen) { p.send('error', 'Choose AGGRESSIVE, BALANCED or DEFENSIVE.'); return; }
  p.stance = chosen;
  p.send('combat', chosen === 'aggressive' ? 'You lean into the attack, careless of your guard.'
    : chosen === 'defensive' ? 'You draw in your guard and wait for openings.' : 'You settle into an even, watchful stance.');
}

function aim(p: Player, arg: string): void {
  const w = combat.wielded(p);
  const throwable = items.heldBy(p.id).some(i => i.def.weapon?.thrown);
  if (!w.spec.ranged && !throwable) { p.send('error', 'You hold nothing to aim. (A bow, a blowpipe, a firelock — or a blade balanced for throwing.)'); return; }
  if (arg.trim()) {
    attack(p, arg);
    if (!p.target) return;
  }
  if (p.aiming) { p.send('text', 'You are already taking aim.'); return; }
  p.aiming = true;
  p.nextAttackAt = Math.max(p.nextAttackAt, Date.now()) + 1500;
  p.send('combat', 'You steady your breathing and take careful aim...');
}

function throwCmd(p: Player, arg: string): void {
  const parts = splitOn(arg, ['at', 'to']);
  const what = (parts ? parts[0] : arg).trim();
  const whom = parts ? parts[1] : '';
  if (!what) { p.send('text', 'Throw what? (THROW <weapon> AT <target>)'); return; }
  const inst = fetchToHand(p, parseTarget(what), { missing: 'You are not carrying anything like that.' });
  if (!inst) return;
  if (!inst.def.weapon?.thrown) { p.send('error', `${cap(items.nameOf(inst, { article: 'the' }))} is not made for throwing. (DROP it, or GIVE it to someone.)`); return; }

  let mob: Mob | undefined;
  let foe: Player | undefined;
  if (whom) {
    mob = findMob(p, whom);
    if (!mob) foe = findPlayerHere(p, whom);
    if (!mob && !foe) { p.send('error', 'You see no such target here.'); return; }
  } else if (p.target?.kind === 'mob') {
    mob = mobs.get(p.target.uid);
  } else if (p.target?.kind === 'player') {
    foe = players.get(p.target.id);
  } else {
    mob = mobsInRoom(p.roomId).find(m => m.targetId === p.id);
  }
  if (mob && mob.roomId !== p.roomId) mob = undefined;
  if (foe && foe.roomId !== p.roomId) foe = undefined;
  if (!mob && !foe) { p.send('text', 'Throw it at what? (THROW <weapon> AT <target>)'); return; }
  const bar = mob ? mobBar(p, mob) : playerBar(p, foe as Player);
  if (bar) { p.send('error', bar); return; }
  combat.throwWeapon(p, inst, mob, foe);
}

// ─────────────────────────────── Duels ───────────────────────────────

function duel(p: Player, arg: string): void {
  const m = arg.trim().match(/^(\S+)(?:\s+(?:for\s+)?(.+))?$/i);
  if (!m) {
    const rating = p.data.rating ?? 1000;
    p.send('text', `DUEL <player> [stake] — challenge someone here to a friendly bout. It goes to whoever first plainly has the better of it; nobody is struck down.\nYour duelling record: ${p.data.duelsWon ?? 0} won, ${p.data.duelsLost ?? 0} lost, rating ${rating}.`);
    return;
  }
  const other = findPlayerHere(p, m[1]);
  if (!other) { p.send('error', 'You do not see them here.'); return; }
  if (p.duel || other.duel) { p.send('error', p.duel ? 'You already have a duel in hand.' : `${other.name} already has a duel in hand.`); return; }
  if (p.target || other.target) { p.send('error', 'Not in the middle of a fight.'); return; }
  if (other.isDown) { p.send('error', `${other.name} is in no state to fight.`); return; }
  if ((world.rooms.get(p.roomId)?.flags ?? []).includes('sacred')) { p.send('error', 'Not on holy ground.'); return; }
  if (other.ignores.has(p.id)) { p.send('text', `${other.name} pays you no attention.`); return; }
  let wager = 0;
  if (m[2]) {
    const parsed = parseMoney(m[2]);
    if (parsed === null || parsed < 0) { p.send('error', 'Name the stake in coin, e.g. DUEL ARJUN 2 FANAMS.'); return; }
    wager = parsed;
  }
  if (wager > p.coins) { p.send('error', 'You do not have that much to stake.'); return; }
  other.offer = { fromId: p.id, fromName: p.name, instId: 0, qty: 0, price: 0, kind: 'duel', wager, expires: Date.now() + 60000 };
  p.send('combat', `You challenge ${other.name} to a duel${wager ? ` for ${money(wager)} a side` : ''}.`);
  other.send('combat', `**${p.name} challenges you to a duel${wager ? ` for ${money(wager)} a side` : ''}.** (ACCEPT or DECLINE)`);
  toRoom(p.roomId, 'text', `${p.name} challenges ${other.name} to a duel.`, [p, other]);
}

function yieldDuel(p: Player): void {
  if (!p.duel) { p.send('text', p.target ? 'There is nobody to yield to. (FLEE, if you must.)' : 'You are not duelling anyone.'); return; }
  const other = players.get(p.duel.opponentId);
  if (p.duel.active && other) { combat.endDuel(other, p, 'yield'); return; }
  combat.cancelDuel(p, 'The duel is called off.');
}

// ─────────────────────────────── First aid ───────────────────────────────

function firstAid(p: Player, other: Player): void {
  if (notWhileFighting(p)) return;
  if (other === p) { p.send('text', 'To see to your own hurts, APPLY a bandage or a poultice, or REST a while.'); return; }
  if (other.isDown) {
    p.send('text', `You kneel beside ${other.name}, loosen their collar and set about bringing them round...`);
    toRoom(p.roomId, 'text', `${p.name} kneels beside ${other.name} and sets to work.`, [p, other]);
    voc.work(p, 4, () => {
      if (!other.isDown || other.roomId !== p.roomId) { p.send('text', 'There is no more for you to do.'); return; }
      const res = ch.skillCheck(p, 'medicine', 6 + other.level * 0.4);
      ch.gainSkill(p, 'medicine', res.success ? 6 : 3, 12 + other.level);
      if (!res.success) { p.send('text', `${other.name} does not stir. (You can try again.)`); return; }
      combat.revive(other, p, clamp(0.15 + ch.skillRank(p, 'medicine') / 250, 0.15, 0.5));
      p.send('text', `${other.name}'s eyes flutter open.`);
      ch.gainXp(p, 10 + other.level * 2);
      ch.bump(p, 'revives');
    });
    return;
  }
  const max = ch.maxHp(other);
  if (other.hp >= max) { p.send('text', `${other.name} is not hurt.`); return; }
  if (ch.cooldownLeft(other, 'tended') > 0) { p.send('text', `${other.name}'s hurts have been seen to already; they need time now, not more fussing.`); return; }
  const dressing = items.heldBy(p.id).find(i => i.def.type === 'medicine' && (i.def.consume?.heal ?? 0) > 0);
  p.send('text', dressing ? `You set about dressing ${other.name}'s wounds with ${items.nameOf(dressing, { article: 'a', qty: 1 })}...`
    : `You clean and bind ${other.name}'s wounds as best you can with what is to hand...`);
  other.send('text', `${p.name} sets about tending your wounds.`);
  toRoom(p.roomId, 'text', `${p.name} tends ${other.name}'s wounds.`, [p, other]);
  voc.work(p, 3, () => {
    if (other.roomId !== p.roomId || other.isDown) { p.send('text', 'Your patient is gone.'); return; }
    const rank = ch.skillRank(p, 'medicine');
    let heal = 4 + rank * 0.3;
    if (dressing && dressing.ownerId === p.id && dressing.qty > 0) {
      heal += (dressing.def.consume?.heal ?? 0) * (1 + rank / 100);
      items.setQty(dressing, dressing.qty - 1);
    }
    heal = Math.round(Math.min(heal, max - other.hp));
    other.hp += heal;
    other.dirty = true;
    ch.setCooldown(other, 'tended', 90);
    ch.gainSkill(p, 'medicine', 5, 10 + other.level);
    p.send('text', `You finish binding ${other.name}'s wounds. (+${heal} health for them)`);
    other.send('text', `${p.name} finishes binding your wounds. You feel better. (+${heal} health)`);
    ch.sendVitals(other);
  });
}

function tend(p: Player, arg: string, verb: string): void {
  const text = arg.trim();
  const farmWords = /^(plot|plots|crop|crops|field|garden|bed|plants?|weeds?)$/i;
  if (verb === 'tend' && (!text || farmWords.test(text))) {
    // With nobody named, TEND means the farmer's work — unless someone lies senseless at your feet.
    const fallen = text ? undefined : playersInRoom(p.roomId).find(o => o !== p && o.isDown);
    if (fallen) { firstAid(p, fallen); return; }
    voc.tend(p);
    return;
  }
  if (!text) {
    const fallen = playersInRoom(p.roomId).find(o => o !== p && o.isDown);
    if (fallen) { firstAid(p, fallen); return; }
    p.send('text', `${cap(verb)} whom? (${verb.toUpperCase()} <player>)`);
    return;
  }
  const other = findPlayerHere(p, text, true);
  if (!other) { p.send('error', 'You do not see them here.'); return; }
  firstAid(p, other);
}

// ─────────────────────────────── Stealth ───────────────────────────────

function hide(p: Player): void {
  if (notWhileFighting(p)) return;
  if (p.hidden) { p.send('text', 'You are already hidden. (UNHIDE to step out.)'); return; }
  if (ch.cooldownLeft(p, 'hide') > 0) { p.send('text', 'You have only just tried; anyone watching knows exactly where you are.'); return; }
  const room = world.rooms.get(p.roomId);
  if (!room) return;
  const watchers = playersInRoom(p.roomId).filter(o => o !== p && !o.isDown).length + mobsInRoom(p.roomId).length;
  let difficulty = 2 + Math.min(watchers, 4) * 3;
  if (['jungle', 'forest', 'swamp'].includes(room.terrain)) difficulty -= 6;
  else if (['cave', 'ruin', 'mine'].includes(room.terrain)) difficulty -= 3;
  else if (['plain', 'beach', 'field', 'road'].includes(room.terrain)) difficulty += 4;
  if (isDark(room)) difficulty -= 6;
  if (items.heldBy(p.id).some(i => i.state.lit)) difficulty += 10;
  if (voc.hasFire(p.roomId) && !isDark(room)) difficulty += 2;
  const res = ch.skillCheck(p, 'stealth', difficulty);
  ch.gainSkill(p, 'stealth', res.success ? 4 : 2, difficulty);
  if (!res.success) {
    ch.setCooldown(p, 'hide', 6);
    p.send('text', 'You try to slip out of sight, but you are too slow about it — every eye here knows exactly where you are. (Give it a moment and try again.)');
    return;
  }
  p.hidden = true;
  p.send('text', 'You slip out of sight and keep very still. (Your first blow from hiding strikes harder. UNHIDE to step out.)');
  toRoom(p.roomId, 'text', `${p.name} slips out of sight.`, p);
}

function unhide(p: Player): void {
  if (!p.hidden) { p.send('text', 'You are not hiding.'); return; }
  p.hidden = false;
  p.send('text', 'You step out of hiding.');
  toRoom(p.roomId, 'text', `${p.name} steps out of hiding.`, p);
}

// ─────────────────────────────── Sitting, resting, sleeping ───────────────────────────────

function setPose(p: Player, pose: Pose): void {
  if (pose !== 'standing' && notWhileFighting(p)) return;
  if (p.pose === pose) { p.send('text', pose === 'standing' ? 'You are already on your feet.' : `You are already ${pose}.`); return; }
  const room = world.rooms.get(p.roomId);
  if (pose !== 'standing' && (room?.flags ?? []).some(f => f === 'deep' || f === 'underwater')) { p.send('error', 'Not here — you would drown.'); return; }
  if (pose === 'sleeping') {
    if (mobsInRoom(p.roomId).some(m => m.def.behavior !== 'passive' && m.def.behavior !== 'skittish')) { p.send('error', 'You cannot sleep with danger so near.'); return; }
    if (p.hp >= ch.maxHp(p) && p.sp >= ch.maxSp(p)) { p.send('text', 'You are not tired.'); return; }
  }
  const was = p.pose;
  p.pose = pose;
  if (pose === 'standing') {
    p.send('text', was === 'sleeping' ? 'You wake and get to your feet.' : 'You get to your feet.');
    toRoom(p.roomId, 'text', `${p.name} ${was === 'sleeping' ? 'wakes and gets up' : 'stands up'}.`, p);
    return;
  }
  if (p.hidden) p.hidden = false;
  const sheltered = voc.isSheltered(p);
  const text = pose === 'sitting' ? 'You sit down.'
    : pose === 'kneeling' ? 'You get down on your knees.'
      : pose === 'resting' ? `You stretch out to rest${voc.hasFire(p.roomId) ? ' by the fire' : ''}.`
        : `You lie down and close your eyes.${sheltered ? '' : ' (With no roof, tent or fire you will sleep poorly.)'}`;
  p.send('text', text);
  toRoom(p.roomId, 'text', `${p.name} ${pose === 'sitting' ? 'sits down' : pose === 'kneeling' ? 'gets down on hands and knees' : pose === 'resting' ? 'stretches out to rest' : 'lies down to sleep'}.`, p);
}

function wake(p: Player, arg: string): void {
  const name = arg.trim();
  if (!name) {
    if (p.pose !== 'sleeping') { p.send('text', 'You are awake.'); return; }
    setPose(p, 'standing');
    return;
  }
  const other = findPlayerHere(p, name);
  if (!other) { p.send('error', 'You do not see them here.'); return; }
  if (other.pose !== 'sleeping') { p.send('text', `${other.name} is awake already.`); return; }
  other.pose = 'sitting';
  other.send('text', `${p.name} shakes you awake.`);
  p.send('text', `You shake ${other.name} awake.`);
  toRoom(p.roomId, 'text', `${p.name} shakes ${other.name} awake.`, [p, other]);
}

// ─────────────────────────────── Parties ───────────────────────────────

const MAX_PARTY = 6;

function memberNames(party: Party): string {
  return [...party.members].map(id => {
    const m = players.get(id);
    return m ? `${m.name}${id === party.leaderId ? ' (leader)' : ''}` : '';
  }).filter(Boolean).join(', ');
}

function partyStatus(p: Player): void {
  const party = partyOf(p);
  if (!party) {
    p.send('text', 'You are travelling alone.\n  PARTY INVITE <player> — ask someone to join you (they ACCEPT).\nParty members share the credit and experience for what they do together, and may speak with PT <message>.');
    return;
  }
  const lines = [...party.members].map(id => {
    const m = players.get(id);
    if (!m) return '';
    const where = m.roomId === p.roomId ? 'here' : (world.rooms.get(m.roomId)?.title ?? 'elsewhere');
    const hp = Math.round((m.hp / ch.maxHp(m)) * 100);
    return `  ${m.name}${id === party.leaderId ? ' (leader)' : ''} — level ${m.level}, ${m.isDown ? 'DOWN' : `${hp}% health`} — ${where}`;
  }).filter(Boolean);
  p.send('text', `**Your party**\n${lines.join('\n')}\n(PARTY INVITE <player> · PARTY LEAVE · PARTY KICK <player> · PARTY LEADER <player> · PT <message>)`);
}

function invite(p: Player, arg: string): void {
  const name = arg.trim();
  if (!name) { p.send('text', 'Invite whom? (PARTY INVITE <player> asks someone here to travel with you. To bring a friend into the game itself, open the character panel and press Invite a friend: HELP PLAYERS.)'); return; }
  const other = findPlayerHere(p, name) ?? findPlayerByName(name);
  if (!other || other === p) { p.send('error', other === p ? 'You are already with yourself.' : 'Nobody of that name is about.'); return; }
  const party = partyOf(p);
  if (party && party.leaderId !== p.id) { p.send('error', 'Only the party leader may invite.'); return; }
  if (party && party.members.size >= MAX_PARTY) { p.send('error', `A party may be no more than ${MAX_PARTY}.`); return; }
  if (other.partyId) { p.send('error', `${other.name} is already in a party.`); return; }
  if (other.ignores.has(p.id)) { p.send('text', `${other.name} pays you no attention.`); return; }
  other.offer = { fromId: p.id, fromName: p.name, instId: 0, qty: 0, price: 0, kind: 'party', expires: Date.now() + 60000 };
  p.send('text', `You ask ${other.name} to join your party.`);
  other.send('system', `**${p.name} invites you to join their party.** (ACCEPT or DECLINE)`);
}

/** Called by ACCEPT. */
export function joinParty(p: Player, leader: Player): boolean {
  if (p.partyId) { p.send('error', 'You are already in a party. (PARTY LEAVE first.)'); return false; }
  let party = partyOf(leader);
  if (party && party.leaderId !== leader.id) { p.send('error', `${leader.name} no longer leads a party.`); return false; }
  if (!party) {
    party = { id: `party_${leader.id}_${Date.now().toString(36)}`, leaderId: leader.id, members: new Set([leader.id]) };
    parties.set(party.id, party);
    leader.partyId = party.id;
  }
  if (party.members.size >= MAX_PARTY) { p.send('error', 'That party is full.'); return false; }
  party.members.add(p.id);
  p.partyId = party.id;
  toParty(party, 'system', `${p.name} joins the party. (${memberNames(party)})`);
  return true;
}

/** Leave (or be removed from) the party; a party of one dissolves. */
export function leaveParty(p: Player, quiet = false): void {
  const party = partyOf(p);
  p.partyId = null;
  if (!party) return;
  party.members.delete(p.id);
  if (!quiet) p.send('system', 'You leave the party.');
  toParty(party, 'system', `${p.name} has left the party.`);
  for (const id of party.members) {
    const m = players.get(id);
    if (m?.following === p.id) m.following = null;
  }
  const online = [...party.members].filter(id => players.has(id));
  if (online.length <= 1) {
    for (const id of party.members) {
      const m = players.get(id);
      if (m) { m.partyId = null; m.send('system', 'Your party has dissolved.'); }
    }
    parties.delete(party.id);
    return;
  }
  if (party.leaderId === p.id) {
    party.leaderId = online[0];
    toParty(party, 'system', `${players.get(online[0])?.name} now leads the party.`);
  }
}

function partyCmd(p: Player, arg: string): void {
  const [sub, ...rest] = arg.trim().split(/\s+/);
  const name = rest.join(' ');
  const party = partyOf(p);
  switch ((sub ?? '').toLowerCase()) {
    case '': case 'list': case 'status': partyStatus(p); return;
    case 'invite': case 'add': invite(p, name); return;
    case 'leave': case 'quit':
      if (!party) { p.send('text', 'You are not in a party.'); return; }
      leaveParty(p);
      return;
    case 'kick': case 'remove': {
      if (!party || party.leaderId !== p.id) { p.send('error', 'Only a party leader can do that.'); return; }
      const other = [...party.members].map(id => players.get(id)).find(m => m && m !== p && m.name.toLowerCase().startsWith(name.toLowerCase()));
      if (!other || !name) { p.send('error', 'There is nobody of that name in your party.'); return; }
      other.send('system', `${p.name} has removed you from the party.`);
      leaveParty(other, true);
      return;
    }
    case 'leader': case 'promote': {
      if (!party || party.leaderId !== p.id) { p.send('error', 'Only a party leader can do that.'); return; }
      const other = [...party.members].map(id => players.get(id)).find(m => m && m !== p && m.name.toLowerCase().startsWith(name.toLowerCase()));
      if (!other || !name) { p.send('error', 'There is nobody of that name in your party.'); return; }
      party.leaderId = other.id;
      toParty(party, 'system', `${other.name} now leads the party.`);
      return;
    }
    default:
      // "party arjun" reads naturally as an invitation.
      invite(p, arg);
  }
}

// ─────────────────────────────── Commands ───────────────────────────────

register(['attack', 'kill', 'fight', 'k', 'a'], (p, arg) => attack(p, arg), { cat: 'Fighting', usage: 'ATTACK <target> — square up to a foe. Every blow is yours to call: SWING, JAB, PUNCH, KICK or SHOOT, each with its own recovery time. RETREAT or FLEE to get out.' });
register(['swing', 'slash', 'hit'], (p, arg) => strikeCmd(p, arg, 'swing'), { cat: 'Fighting', usage: 'SWING <target> [WITH <weapon>] — a full blow with your weapon, or your fists.' });
register(['jab', 'thrust', 'stab'], (p, arg) => strikeCmd(p, arg, 'jab'), { cat: 'Fighting', usage: 'JAB <target> [WITH <weapon>] — a quick thrust: lighter, but quick to recover from.' });
register(['punch'], (p, arg) => strikeCmd(p, arg, 'punch'), { cat: 'Fighting', usage: 'PUNCH <target> — a bare-knuckle blow, quickest of all to recover from.' });
register(['kick'], (p, arg) => strikeCmd(p, arg, 'kick'), { cat: 'Fighting', usage: 'KICK <target> — a heavy kick: slow, but it lands harder than a fist.' });
register(['shoot', 'fire', 'loose'], (p, arg) => strikeCmd(p, arg, 'shoot'), { cat: 'Fighting', usage: 'SHOOT <target> — loose a bow, blowpipe or firelock at your mark. (AIM first for a truer shot.)' });
register(['retreat', 'disengage'], p => retreat(p), { cat: 'Fighting', usage: 'RETREAT — try to back out of the fight without running. Once clear, you may walk away.' });
register(['leap', 'pounce'], (p, arg) => leap(p, arg), { cat: 'Fighting', usage: 'LEAP <creature> — spring on a foe and be in reach in a breath. (Wants the Acrobatics skill.)' });
register(['flip', 'flipback'], (p, arg) => flip(p, arg), { cat: 'Fighting', usage: 'FLIP [BACK | <direction>] — spring out of a fight in one motion. (Wants Acrobatics 10.)' });
register(['assist'], (p, arg) => assist(p, arg), { cat: 'Fighting', usage: 'ASSIST [player] — join a companion against whatever they are fighting.' });
register(['stance'], (p, arg) => stance(p, arg), { cat: 'Fighting', usage: 'STANCE [aggressive|balanced|defensive] — how you carry the fight.', busy: true });
register(['aim'], (p, arg) => aim(p, arg), { cat: 'Fighting', usage: 'AIM [target] — steady a bow, blowpipe or firelock (or a throw) for a truer, harder shot.' });
register(['throw', 'hurl', 'toss'], (p, arg) => throwCmd(p, arg), { cat: 'Fighting', usage: 'THROW <weapon> AT <target> — hurl a knife, spear or club. It lands on the ground afterwards.' });
register(['duel', 'challenge'], (p, arg) => duel(p, arg), { cat: 'Fighting', usage: 'DUEL <player> [stake] — a friendly bout, with an optional wager. DUEL alone shows your record.' });
register(['yield', 'surrender'], p => yieldDuel(p), { cat: 'Fighting', usage: 'YIELD — give up a duel.' });
register(['tend', 'treat', 'firstaid', 'revive', 'bandage'], (p, arg, verb) => tend(p, arg, verb), { cat: 'Fighting', usage: 'TEND <player> — bind a companion\'s wounds, or bring round one who has fallen. (TEND alone tends your crops.)' });
register(['release'], p => {
  if (!p.isDown) { p.send('text', 'You are on your feet; there is nothing to release.'); return; }
  combat.recover(p);
}, { cat: 'Fighting', usage: 'RELEASE — when struck down, be carried to safety at once instead of waiting for help.', down: true });
register(['hide', 'sneak'], p => hide(p), { cat: 'Fighting', usage: 'HIDE — slip out of sight. Creatures overlook you and your first blow from hiding strikes harder.' });
register(['unhide', 'reveal', 'emerge'], p => unhide(p), {});
register(['sit'], p => setPose(p, 'sitting'), { cat: 'Rest', usage: 'SIT — sit down; you recover a little faster.' });
register(['kneel'], p => setPose(p, 'kneeling'), { cat: 'Movement', usage: 'KNEEL — get down on your knees. Kneeling, you move at a crawl.' });
register(['rest'], p => setPose(p, 'resting'), { cat: 'Rest', usage: 'REST — stretch out and recover faster (best by a fire or under shelter).' });
register(['sleep'], p => setPose(p, 'sleeping'), { cat: 'Rest', usage: 'SLEEP — sleep until whole. A bed, tent or fire makes all the difference.' });
register(['stand', 'rise', 'getup'], p => setPose(p, 'standing'), { cat: 'Rest', usage: 'STAND — get to your feet.', asleep: true });
register(['wake', 'awaken'], (p, arg) => wake(p, arg), { cat: 'Rest', usage: 'WAKE [player] — wake up, or shake someone else awake.', asleep: true });
register(['party', 'group'], (p, arg) => partyCmd(p, arg), { cat: 'Party', usage: 'PARTY [INVITE <player> | LEAVE | KICK <player> | LEADER <player>] — travel and fight together.', free: true });
register(['invite'], (p, arg) => invite(p, arg), { free: true });
