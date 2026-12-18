import { config } from '../config';
import * as ch from './character';
import * as events from './events';
import * as quests from './quests';
import { toRoom, type Player } from './state';
import { chance, money, pick, rand } from './text';
import type { NpcDef, RiddleDef } from './types';
import { world } from './world';

/**
 * Traditional pastimes played against the island's people:
 *   • Pancha Keliya — a race game thrown with cowrie shells,
 *   • Olinda Keliya — a sowing game played with red olinda seeds,
 *   • Theravili — riddles.
 */

interface Base { npcId: string; npcName: string; roomId: string; stake: number }
interface PanchaState extends Base {
  kind: 'pancha';
  /** Counter positions: -1 waiting to be called in, 0 at the gate, 1..TRACK on the track, HOME finished. */
  me: number[];
  them: number[];
  awaiting: 'throw' | 'move';
  value: number;
  chain: number;
}
interface OlindaState extends Base {
  kind: 'olinda';
  /** Holes 0–6 are the player's (left to right), 7–13 the opponent's (right to left). */
  board: number[];
  stores: [number, number];
  turns: number;
}
interface RiddleState extends Base { kind: 'riddle'; riddleId: string; tries: number }
type GameState = PanchaState | OlindaState | RiddleState;

const TRACK = 16;
const HOME = TRACK + 1;
const SAFE = new Set([5, 9, 13]);
const SPECIAL = new Set([1, 5, 6]);
const HOLES = 7;

export function gameOf(p: Player): GameState | undefined {
  return p.session.game as GameState | undefined;
}
export function inGame(p: Player): boolean {
  return !!p.session.game;
}

function npcTurnDelay(p: Player, fn: () => void): void {
  if (config.isTest) { fn(); return; }
  p.later(1400, () => { if (gameOf(p)) fn(); });
}

function finish(p: Player, g: GameState, won: boolean | null, line: string): void {
  delete p.session.game;
  const gameId = g.kind === 'riddle' ? 'riddles' : g.kind;
  if (won === null) {
    if (g.stake) ch.addCoins(p, g.stake);
    p.send('text', `${line}${g.stake ? ' Your stake is returned.' : ''}`);
    return;
  }
  if (won) {
    if (g.stake) ch.addCoins(p, g.stake * 2);
    p.send('loot', `${line}${g.stake ? ` You take the pot: ${money(g.stake * 2)}.` : ''}`);
    toRoom(p.roomId, 'text', `${p.name} wins a game against ${g.npcName}.`, p);
    ch.gainSkill(p, 'gaming', 14, 20);
    ch.gainXp(p, 20 + Math.min(40, Math.round(g.stake / 3)), true);
    const mem = ch.npcMemory(p, g.npcId);
    mem.affinity = Math.min(100, mem.affinity + 1);
    ch.saveNpcMemory(p, g.npcId);
    quests.questEvent(p, 'win', gameId, 1, { npc: g.npcId });
    events.scoreEvent(p, 'win', gameId, 1);
    const wins = ch.bump(p, `wins_${gameId}`);
    if (wins === 10) ch.addTitle(p, gameId === 'pancha' ? 'Cowrie-Thrower' : 'Seed-Counter');
  } else {
    p.send('text', `${line}${g.stake ? ` ${g.npcName} sweeps up the stakes with a grin.` : ''}`);
    ch.gainSkill(p, 'gaming', 6, 20);
  }
}

/** Give up the game in progress (walking away forfeits the stake). */
export function leaveGame(p: Player, quiet = false): void {
  const g = gameOf(p);
  if (!g) return;
  delete p.session.game;
  if (!quiet) p.send('text', g.kind === 'riddle' ? `You give up on the riddle. ${g.npcName} smiles and keeps the answer.` : `You abandon the game${g.stake ? ', forfeiting your stake' : ''}.`);
}

export function startGame(p: Player, npc: NpcDef, arg: string): void {
  const kind = npc.services?.game;
  if (!kind) { p.send('text', `${npc.name} is not one for games.`); return; }
  if (inGame(p)) { p.send('error', 'You are already in a game. (RESIGN to give it up.)'); return; }
  if (p.target) { p.send('error', 'Not while you are fighting!'); return; }
  if (kind === 'riddles') { startRiddle(p, npc); return; }
  const [lo, hi] = npc.services?.stake ?? [0, 60];
  const wanted = parseInt(arg.replace(/[^0-9]/g, ''), 10);
  let stake = Number.isFinite(wanted) ? wanted : lo;
  if (stake < lo || stake > hi) {
    p.send('text', `${npc.name} says, "I play for between ${money(Math.max(lo, 1))} and ${money(hi)} — no more, no less."${lo === 0 ? ' (Or for nothing at all: PLAY 0.)' : ''}`);
    return;
  }
  if (stake > p.coins) { p.send('error', `You do not have ${money(stake)} to stake.`); return; }
  stake = Math.max(0, stake);
  if (stake) ch.addCoins(p, -stake);
  const base: Base = { npcId: npc.id, npcName: npc.name, roomId: p.roomId, stake };
  toRoom(p.roomId, 'text', `${p.name} sits down to a game with ${npc.name}.`, p);
  if (kind === 'pancha') {
    const g: PanchaState = { ...base, kind: 'pancha', me: [0, -1], them: [0, -1], awaiting: 'throw', value: 0, chain: 0 };
    p.session.game = g;
    p.send('text', `${npc.name} unrolls a cloth marked with a track of squares and shakes six cowrie shells in a coconut cup.${stake ? ` You each put down ${money(stake)}.` : ''}\n`
      + `**Pancha Keliya.** Race both your counters round the ${TRACK} squares and home. THROW the cowries; shells landing mouth-up are your move. `
      + 'A throw of one, five or six calls your waiting counter onto the board and earns another throw. Land on your opponent to cut them back to the start — except on the crossed houses (5, 9 and 13), which are safe. '
      + 'You throw first. (THROW, MOVE 1 or MOVE 2, BOARD, RESIGN)');
  } else {
    const g: OlindaState = { ...base, kind: 'olinda', board: new Array<number>(HOLES * 2).fill(4), stores: [0, 0], turns: 0 };
    p.session.game = g;
    p.send('text', `${npc.name} sets out a carved board of two rows of seven holes and counts four scarlet olinda seeds into each.${stake ? ` You each put down ${money(stake)}.` : ''}\n`
      + '**Olinda Keliya.** On your turn, SOW <1-7>: lift every seed from one of your holes and drop them one by one round the board. If the hole after your last seed holds seeds, you lift those and go on sowing. '
      + 'If it is empty, you win whatever lies in the hole beyond it, and your turn ends. When one side has nothing left to sow, the other keeps what remains. Most seeds wins. (SOW <hole>, BOARD, RESIGN)\n'
      + olindaBoard(g));
  }
}

/** Handle a game verb. Returns false when the player is not in a game that uses it. */
export function gameCommand(p: Player, verb: string, arg: string): boolean {
  const g = gameOf(p);
  if (!g) return false;
  if (g.roomId !== p.roomId) { leaveGame(p, true); return false; }
  if (verb === 'resign' || verb === 'forfeit') { finish(p, g, false, 'You concede the game.'); return true; }
  if (verb === 'board') {
    p.send('text', g.kind === 'pancha' ? panchaBoard(g) : g.kind === 'olinda' ? olindaBoard(g) : riddleText(g));
    return true;
  }
  if (g.kind === 'pancha') {
    if (verb === 'throw' || verb === 'roll') { panchaThrow(p, g); return true; }
    if (verb === 'move') { panchaMove(p, g, parseInt(arg, 10)); return true; }
    return false;
  }
  if (g.kind === 'olinda') {
    if (verb === 'sow' || verb === 'move') { olindaSow(p, g, parseInt(arg, 10)); return true; }
    return false;
  }
  if (verb === 'answer') { riddleAnswer(p, g, arg); return true; }
  if (verb === 'hint') { riddleHint(p, g); return true; }
  return false;
}

// ─────────────────────────────── Pancha Keliya ───────────────────────────────

function throwCowries(): number {
  let n = 0;
  for (let i = 0; i < 6; i++) if (Math.random() < 0.5) n++;
  return n;
}

/** "his", "her" or "their", for the opponent across the board. */
function their(g: Base): string {
  const who = world.npcs.get(g.npcId)?.pronoun;
  return who === 'he' ? 'his' : who === 'she' ? 'her' : 'their';
}

/** Where a counter that has just moved ends up: "to square 7", "home". */
function movedTo(pos: number, bold = false): string {
  if (pos === HOME) return bold ? '**home**' : 'home';
  return `to square ${pos}${SAFE.has(pos) ? ' (a safe house)' : ''}`;
}

function where(pos: number): string {
  if (pos === HOME) return 'home';
  if (pos === -1) return 'waiting to be called in';
  if (pos === 0) return 'at the gate';
  return `on square ${pos}${SAFE.has(pos) ? ' (a safe house)' : ''}`;
}

function panchaBoard(g: PanchaState): string {
  const cells: string[] = [];
  for (let i = 1; i <= TRACK; i++) {
    const mine = g.me.filter(x => x === i).length;
    const theirs = g.them.filter(x => x === i).length;
    const mark = `${'o'.repeat(mine)}${'x'.repeat(theirs)}` || (SAFE.has(i) ? '+' : '.');
    cells.push(mark);
  }
  return `\`\`\`\n gate ${cells.join(' ')} home\n      ${Array.from({ length: TRACK }, (_, i) => String((i + 1) % 10)).join(' ')}\n\`\`\`\n`
    + `Your counters (o): 1 is ${where(g.me[0])}; 2 is ${where(g.me[1])}.\n`
    + `${g.npcName}'s counters (x): 1 is ${where(g.them[0])}; 2 is ${where(g.them[1])}.`;
}

function target(pos: number, value: number): number | null {
  if (pos === HOME || value <= 0) return null;
  if (pos === -1) return SPECIAL.has(value) ? value : null;
  return Math.min(HOME, pos + value);
}

function legalMoves(own: number[], value: number): number[] {
  const out: number[] = [];
  own.forEach((pos, i) => { if (target(pos, value) !== null) out.push(i); });
  // Two counters in the same place are the same move.
  return out.length === 2 && own[0] === own[1] ? [out[0]] : out;
}

/** Apply a move. Returns true if an opposing counter was cut. */
function applyMove(own: number[], other: number[], idx: number, value: number): boolean {
  const to = target(own[idx], value) as number;
  own[idx] = to;
  if (to >= HOME || SAFE.has(to)) return false;
  let cut = false;
  other.forEach((pos, i) => { if (pos === to) { other[i] = -1; cut = true; } });
  return cut;
}

function throwWord(v: number): string {
  return v === 0 ? 'not one shell lands mouth-up — nothing' : v === 5 ? 'five — **pancha!**' : v === 6 ? 'all six mouths up!' : v === 1 ? 'a single mouth — one' : `${['', 'one', 'two', 'three', 'four'][v]}`;
}

function panchaThrow(p: Player, g: PanchaState): void {
  if (g.awaiting === 'move') { p.send('text', `You have thrown ${g.value}. Choose: MOVE 1 or MOVE 2.`); return; }
  let v = throwCowries();
  if (v === 0 && chance(ch.skillRank(p, 'gaming') / 150)) v = throwCowries() || 2;
  g.value = v;
  const moves = legalMoves(g.me, v);
  let line = `You rattle the shells and throw: ${throwWord(v)}.`;
  if (!moves.length) {
    p.send('text', `${line} ${v === 0 ? '' : 'No counter of yours can use it.'}`);
    g.chain = 0;
    npcTurnDelay(p, () => panchaNpc(p, g));
    return;
  }
  if (moves.length === 1) { panchaResolve(p, g, moves[0], line); return; }
  g.awaiting = 'move';
  line += ` Counter 1 is ${where(g.me[0])}; counter 2 is ${where(g.me[1])}. Which will you move? (MOVE 1 or MOVE 2)`;
  p.send('text', line);
}

function panchaMove(p: Player, g: PanchaState, n: number): void {
  if (g.awaiting !== 'move') { p.send('text', 'THROW the cowries first.'); return; }
  const idx = n - 1;
  if (!legalMoves(g.me, g.value).includes(idx) && !(g.me[0] === g.me[1] && (idx === 0 || idx === 1))) {
    p.send('error', 'That counter cannot make that move. (MOVE 1 or MOVE 2)');
    return;
  }
  panchaResolve(p, g, idx, '');
}

function panchaResolve(p: Player, g: PanchaState, idx: number, lead: string): void {
  const v = g.value;
  const from = g.me[idx];
  const cut = applyMove(g.me, g.them, idx, v);
  g.awaiting = 'throw';
  let line = `${lead ? `${lead} ` : ''}Your counter ${idx + 1} ${from === -1 ? `is called onto the board and lands ${where(g.me[idx])}` : `moves ${movedTo(g.me[idx], true)}`}.`;
  if (cut) line += ` **You cut ${g.npcName}'s counter — back to the start it goes!**`;
  if (g.me.every(x => x === HOME)) { finish(p, g, true, `${line} Both your counters are home — you have won!`); return; }
  const again = (cut || SPECIAL.has(v)) && g.chain < 2;
  if (again) {
    g.chain++;
    p.send('text', `${line} You throw again. (THROW)`);
    return;
  }
  g.chain = 0;
  p.send('text', line);
  npcTurnDelay(p, () => panchaNpc(p, g));
}

function panchaNpc(p: Player, g: PanchaState): void {
  const lines: string[] = [];
  for (let chain = 0; chain < 3; chain++) {
    const v = throwCowries();
    const moves = legalMoves(g.them, v);
    if (!moves.length) { lines.push(`${g.npcName} throws: ${throwWord(v)}.${v ? ' No move.' : ''}`); break; }
    // Prefer cutting, then getting home, then calling in a counter, then the counter furthest back.
    const score = (i: number): number => {
      const to = target(g.them[i], v) as number;
      let s = 0;
      if (to < HOME && !SAFE.has(to) && g.me.includes(to)) s += 50;
      if (to === HOME) s += 30;
      if (g.them[i] === -1) s += 20;
      if (to < HOME && SAFE.has(to)) s += 8;
      return s - g.them[i] + rand(0, 3);
    };
    const idx = moves.sort((a, b) => score(b) - score(a))[0];
    const from = g.them[idx];
    const cut = applyMove(g.them, g.me, idx, v);
    lines.push(`${g.npcName} throws: ${throwWord(v)}. ${from === -1 ? `A counter is called onto the board and lands ${where(g.them[idx])}` : `A counter moves ${movedTo(g.them[idx])}`}.${cut ? ' **Your counter is cut — back to the start!**' : ''}`);
    if (g.them.every(x => x === HOME)) {
      finish(p, g, false, `${lines.join('\n')}\nBoth of ${g.npcName}'s counters are home. You have lost.`);
      return;
    }
    if (!(cut || SPECIAL.has(v))) break;
  }
  p.send('text', `${lines.join('\n')}\nYour throw. (THROW)`);
}

// ─────────────────────────────── Olinda Keliya ───────────────────────────────

function olindaBoard(g: OlindaState): string {
  const pad = (n: number) => String(n).padStart(2, ' ');
  const top = [];
  for (let i = HOLES * 2 - 1; i >= HOLES; i--) top.push(pad(g.board[i]));
  const bottom = [];
  for (let i = 0; i < HOLES; i++) bottom.push(pad(g.board[i]));
  return `\`\`\`\n  ${g.npcName}: ${g.stores[1]} won\n   ${top.join('  ')}\n   ${bottom.join('  ')}\n   ${Array.from({ length: HOLES }, (_, i) => ` ${i + 1}`).join('  ')}   <- your holes\n  You: ${g.stores[0]} won\n\`\`\``;
}

/** Play a hole. Returns seeds captured. Mutates the board. */
function sow(board: number[], start: number): number {
  const n = board.length;
  let hand = board[start];
  board[start] = 0;
  let pos = start;
  let captured = 0;
  for (let relay = 0; relay < 40; relay++) {
    while (hand > 0) { pos = (pos + 1) % n; board[pos]++; hand--; }
    const next = (pos + 1) % n;
    if (board[next] > 0) { hand = board[next]; board[next] = 0; pos = next; continue; }
    const beyond = (next + 1) % n;
    captured += board[beyond];
    board[beyond] = 0;
    break;
  }
  // Anything still in hand after a very long relay goes back where the hand stopped.
  if (hand > 0) board[pos] += hand;
  return captured;
}

function sideHoles(side: 0 | 1): number[] {
  return Array.from({ length: HOLES }, (_, i) => i + side * HOLES);
}
function canMove(board: number[], side: 0 | 1): boolean {
  return sideHoles(side).some(i => board[i] > 0);
}

function olindaEnd(p: Player, g: OlindaState, lead: string): void {
  // Whatever is left on the board goes to the side it lies on.
  for (const side of [0, 1] as const) for (const i of sideHoles(side)) { g.stores[side] += g.board[i]; g.board[i] = 0; }
  const [me, them] = g.stores;
  const line = `${lead}\nThe seeds are counted: you ${me}, ${g.npcName} ${them}.`;
  if (me === them) finish(p, g, null, `${line} A drawn game.`);
  else finish(p, g, me > them, `${line} ${me > them ? 'You have won!' : 'You have lost.'}`);
}

function olindaSow(p: Player, g: OlindaState, hole: number): void {
  if (!Number.isInteger(hole) || hole < 1 || hole > HOLES) { p.send('error', `Choose one of your holes, 1 to ${HOLES}. (SOW <hole>)`); return; }
  const idx = hole - 1;
  if (g.board[idx] === 0) { p.send('error', 'That hole is empty.'); return; }
  const got = sow(g.board, idx);
  g.stores[0] += got;
  g.turns++;
  const mine = `You lift the seeds from hole ${hole} and sow them round${got ? `, winning **${got}** seed${got === 1 ? '' : 's'}` : ', winning nothing this time'}.`;
  if (!canMove(g.board, 1) || g.turns >= 60) { olindaEnd(p, g, mine); return; }
  p.send('text', mine);
  npcTurnDelay(p, () => {
    // One move of look-ahead, with the occasional careless choice so that the game can be won.
    const options = sideHoles(1).filter(i => g.board[i] > 0);
    let choice = pick(options);
    if (!chance(0.2)) {
      let best = -Infinity;
      for (const i of options) {
        const trial = [...g.board];
        const gain = sow(trial, i);
        let reply = 0;
        for (const j of sideHoles(0)) { if (trial[j] > 0) reply = Math.max(reply, sow([...trial], j)); }
        const value = gain - reply * 0.6 + Math.random() * 0.5;
        if (value > best) { best = value; choice = i; }
      }
    }
    const taken = sow(g.board, choice);
    g.stores[1] += taken;
    const theirs = `${g.npcName} sows from ${ordinalHole(choice)}${taken ? ` and wins **${taken}**` : ''}.`;
    if (!canMove(g.board, 0)) { olindaEnd(p, g, theirs); return; }
    p.send('text', `${theirs}\n${olindaBoard(g)}\nYour turn. (SOW <1-${HOLES}>)`);
  });
}

function ordinalHole(i: number): string {
  return `the ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'][HOLES * 2 - 1 - i] ?? 'far'} hole on the far side`;
}

// ─────────────────────────────── Theravili (riddles) ───────────────────────────────

function unsolved(p: Player): RiddleDef[] {
  return [...world.riddles.values()].filter(r => !ch.flagNum(p, `riddle_${r.id}`));
}

function riddleText(g: RiddleState): string {
  return `"${world.riddles.get(g.riddleId)?.text ?? ''}" (ANSWER <your answer>, HINT, or RESIGN)`;
}

function startRiddle(p: Player, npc: NpcDef): void {
  const pool = unsolved(p);
  if (!pool.length) {
    p.send('npc', `${npc.name} laughs. "You have had every riddle I know out of me! You must bring me one, next time."`);
    return;
  }
  const left = ch.cooldownLeft(p, `riddle:${npc.id}`);
  if (left > 0) { p.send('npc', `${npc.name} wags a finger. "One riddle at a time. Let that one settle first — come back in a little while."`); return; }
  const r = pick(pool);
  const g: RiddleState = { kind: 'riddle', npcId: npc.id, npcName: npc.name, roomId: p.roomId, stake: 0, riddleId: r.id, tries: 0 };
  p.session.game = g;
  p.send('npc', `${npc.name} leans back, eyes bright. "A theravili, then. Listen:"\n${riddleText(g)}`);
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\b(a|an|the|it is|its|is it)\b/g, ' ').replace(/\s+/g, ' ').trim();
}

function riddleAnswer(p: Player, g: RiddleState, arg: string): void {
  const r = world.riddles.get(g.riddleId);
  if (!r) { delete p.session.game; return; }
  const said = normalize(arg);
  if (!said) { p.send('text', 'ANSWER <your answer>'); return; }
  const right = r.answers.some(a => { const n = normalize(a); return said === n || said.split(' ').includes(n) || (n.includes(' ') && said.includes(n)); });
  if (right) {
    delete p.session.game;
    ch.setFlag(p, `riddle_${r.id}`);
    ch.setCooldown(p, `riddle:${g.npcId}`, 60);
    const solved = ch.bump(p, 'riddles');
    p.send('npc', `${g.npcName} claps once, delighted. "That is it! ${g.tries === 0 ? 'And at the first asking, too.' : 'You have it.'}"`);
    ch.gainXp(p, g.tries === 0 ? 35 : 22);
    ch.gainSkill(p, 'lore', 10, 15);
    const mem = ch.npcMemory(p, g.npcId);
    mem.affinity = Math.min(100, mem.affinity + 1);
    ch.saveNpcMemory(p, g.npcId);
    quests.questEvent(p, 'win', 'riddles', 1, { npc: g.npcId });
    events.scoreEvent(p, 'win', 'riddles', 1);
    if (solved === 10) ch.addTitle(p, 'Riddle-Reader');
    if (!unsolved(p).length) ch.addTitle(p, 'Master of Theravili');
    return;
  }
  g.tries++;
  if (g.tries >= 3) {
    delete p.session.game;
    ch.setCooldown(p, `riddle:${g.npcId}`, 120);
    p.send('npc', `${g.npcName} shakes ${their(g)} head, smiling. "No, no. Sleep on it — I shall not tell you. Ask me again another time."`);
    return;
  }
  p.send('npc', `${g.npcName} shakes ${their(g)} head. "Not that. Think again."${g.tries === 1 && r.hint ? ' (HINT if you are stuck.)' : ''}`);
}

function riddleHint(p: Player, g: RiddleState): void {
  const r = world.riddles.get(g.riddleId);
  if (!r?.hint) { p.send('npc', `${g.npcName} only smiles. "It would not be a riddle if I told you."`); return; }
  g.tries = Math.max(g.tries, 1);
  p.send('npc', `${g.npcName} relents a little. "${r.hint}"`);
}
