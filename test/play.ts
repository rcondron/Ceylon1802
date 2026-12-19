import { boot, BUILDS, ch, enter, engineErrors, fightOut, outfit, setHour, spawn, tickAll, wait, withRandom, world, type Tester } from './harness';
import fs from 'fs';
import { setWorldFlag } from '../server/engine/cond';

/**
 * A scripted player for trying the game from the command line, without a browser or a server:
 *
 *   npm run play -- script.txt          run the lines of a file
 *   echo "look" | npm run play          or read them from standard input
 *
 * Every line is typed as a command by the current character. Lines beginning with "#" are
 * comments, and lines beginning with "!" steer the harness:
 *
 *   !spawn <Name> [background]   create another character and switch to it
 *   !as <Name>                   switch character
 *   !goto <room id>              move without walking
 *   !give <item id> [qty]        conjure an item
 *   !skill <skill id> <rank>     set a skill
 *   !level <n>   !coins <n>      set level (restored to full health) or purse
 *   !seasoned <level>            make a fighter of that level: points spent, skills kept up, a sensible kit worn and in hand
 *   !green <level>  !master <level>   the same for a raw character, or for one as good as lessons and money can make them
 *   !hour <0-23>                 turn the clock forward to that hour
 *   !tick [n]                    run every server timer n times
 *   !wait <seconds>              let that much real time pass (crops, cooldowns, the game clock)
 *   !rounds [n]                  n three-second beats of combat and recovery
 *   !fight                       fight until the room is clear or the character falls, at the engine's own pace
 *   !random <0..1|off>           fix every dice roll (0 = low, 0.99 = high)
 *   !relog                       leave the game and come back in
 *   !worldflag <key> [value]     set a flag on the world itself (a finished project, the state of a feud)
 *
 * Nothing is saved: the world lives in memory and is gone when the script ends.
 */

const file = process.argv[2];
const lines = fs.readFileSync(file ?? 0, 'utf8').split('\n');

boot();
const cast = new Map<string, Tester>();
let me: Tester | null = null;
let fixed: number | null = null;

function show(label: string, text: string): void {
  if (text.trim()) console.log(text.split('\n').map(l => `${label}${l}`).join('\n'));
}
function current(): Tester {
  if (!me) { me = spawn('Tester'); cast.set('tester', me); show('  ', me.all()); }
  return me;
}
function act<T>(fn: () => T): T {
  return fixed === null ? fn() : withRandom(fixed, fn);
}
/** What the others in the cast saw while the current character acted. */
function others(marks: Map<Tester, number>): void {
  for (const [t, m] of marks) {
    if (t !== me) show(`  [${t.p.name}] `, t.since(m));
  }
}

for (const raw of lines) {
  const line = raw.trim();
  if (!line || line.startsWith('#')) { if (line) console.log(`\n${line}`); continue; }
  const marks = new Map<Tester, number>([...cast.values()].map(t => [t, t.mark]));
  if (line.startsWith('!')) {
    const [word, ...rest] = line.slice(1).split(/\s+/);
    console.log(`\n${line}`);
    switch (word) {
      case 'spawn': {
        const admin = rest.includes('admin');
        me = spawn(rest[0], { background: rest.slice(1).find(w => w !== 'admin'), admin });
        cast.set(rest[0].toLowerCase(), me);
        show('  ', me.all());
        break;
      }
      case 'as': {
        const t = cast.get((rest[0] ?? '').toLowerCase());
        if (!t) console.log('  (no such character)'); else me = t;
        break;
      }
      case 'goto': show('  ', world.rooms.has(rest[0]) ? act(() => current().goto(rest[0])) : '(no such room)'); break;
      case 'give': {
        if (!world.items.has(rest[0])) { console.log('  (no such item)'); break; }
        const res = current().give(rest[0], parseInt(rest[1] ?? '1', 10) || 1);
        console.log(`  (given: ${res.hand} in hand, ${res.stowed} stowed, ${res.ground} on the ground)`);
        break;
      }
      case 'skill': current().setSkill(rest[0], parseInt(rest[1] ?? '0', 10) || 0); break;
      case 'level': { const t = current(); t.p.level = parseInt(rest[0] ?? '1', 10) || 1; t.p.hp = ch.maxHp(t.p); t.p.sp = ch.maxSp(t.p); t.p.fp = ch.maxFp(t.p); break; }
      case 'green': case 'seasoned': case 'master':
        console.log(`  (${outfit(current(), BUILDS[word], parseInt(rest[0] ?? '1', 10) || 1)})`);
        break;
      case 'coins': current().p.coins = parseInt(rest[0] ?? '0', 10) || 0; break;
      case 'hour': setHour(parseInt(rest[0] ?? '0', 10) || 0); show('  ', current().since(marks.get(current()) ?? 0)); break;
      case 'tick': {
        const n = parseInt(rest[0] ?? '1', 10) || 1;
        act(() => { for (let i = 0; i < n; i++) tickAll(); });
        show('  ', current().since(marks.get(current()) ?? 0));
        break;
      }
      case 'wait': act(() => wait(Number(rest[0] ?? '60') || 60)); show('  ', current().since(marks.get(current()) ?? 0)); break;
      case 'rounds': {
        const n = parseInt(rest[0] ?? '1', 10) || 1;
        act(() => { for (let i = 0; i < n; i++) wait(3); });
        show('  ', current().since(marks.get(current()) ?? 0));
        break;
      }
      case 'fight': show('  ', act(() => fightOut(current()))); break;
      case 'random': fixed = rest[0] === 'off' || rest[0] === undefined ? null : Number(rest[0]); break;
      case 'relog': {
        const t = current();
        const id = t.p.id;
        const key = t.p.name.toLowerCase();
        t.leave();
        me = enter(id, t.p.isAdmin);
        cast.set(key, me);
        show('  ', me.all());
        break;
      }
      case 'worldflag': setWorldFlag(rest[0], rest[1] === undefined ? 1 : Number.isNaN(Number(rest[1])) ? rest[1] : Number(rest[1])); break;
      default: console.log('  (unknown directive)');
    }
    others(marks);
    continue;
  }
  const t = current();
  console.log(`\n> ${line}`);
  t.ready();
  show('  ', act(() => t.cmd(line)));
  others(marks);
}

if (engineErrors.length) {
  console.log(`\n${engineErrors.length} engine error(s) were reported:`);
  for (const e of engineErrors) console.log(`  ${e.split('\n')[0]}`);
  process.exitCode = 1;
}
process.exit();
