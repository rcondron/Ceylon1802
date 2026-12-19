import './env';

import { setWorldFlag } from '../server/engine/cond';
import { boot, BUILDS, ch, enter, engineErrors, events, fightOut, freezeClock, outfit, seedRandom, setHour, spawn, tickAll, wait, withRandom, world, type Tester } from './harness';

/**
 * A scripted player: the lines of a script are typed as commands by a character, and what the
 * game sends back is written down. `npm run play` runs one from the command line; the scripts
 * in test/scripts are run by `npm test`, which fails if any of their expectations is not met.
 *
 * Every line is typed as a command by the current character. Lines beginning with "#" are
 * comments, and lines beginning with "!" steer the harness:
 *
 *   !seed <n>                    (first line) repeatable dice and a stopped wall clock: the script plays out the same every time
 *   !spawn <Name> [background] [admin]   create another character and switch to it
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
 *   !director                    let the world's built-in director take its turn now (markets, rumours, a bounty, a surprise)
 *   !expect <text>               the step just before must have shown this text (to anyone in the cast)
 *   !absent <text>               the step just before must not have shown this text
 *
 * A "step" is a typed command or a directive that can show something (!goto, !wait, !fight…);
 * directives that only set the stage (!give, !skill, !random…) do not count as one.
 *
 * Expectations ignore emphasis marks and letter case. Nothing is saved: the world lives in
 * memory and is gone when the script ends.
 */

export interface ScriptResult {
  /** Expectations that were not met, each with the line it stands on. */
  failed: string[];
  /** Errors the engine reported while the script ran. */
  errors: string[];
}

const plain = (s: string): string => s.replace(/[*_]/g, '').toLowerCase();
const QUIET = new Set(['seed', 'random', 'skill', 'coins', 'level', 'worldflag', 'as', 'give', 'green', 'seasoned', 'master']);

export function runScript(text: string, log: (line: string) => void = () => { /* silent */ }): ScriptResult {
  const lines = text.split('\n');
  const first = lines.map(l => l.trim()).find(l => l && !l.startsWith('#'));
  const seed = first?.match(/^!seed\s+(\d+)/);
  if (seed) { freezeClock(); seedRandom(Number(seed[1])); }

  boot();
  const errorsBefore = engineErrors.length;
  const cast = new Map<string, Tester>();
  const failed: string[] = [];
  let me: Tester | null = null;
  let fixed: number | null = null;
  /** Everything the step before showed, to the current character and to the others. */
  let last = '';
  let lastStep = '(the start)';

  const show = (label: string, out: string): void => {
    if (!out.trim()) return;
    const lines = out.split('\n').map(l => `${label}${l}`);
    // What another member of the cast saw is kept with its "[Name] " label, so a script can expect it of them.
    last += `${lines.map(l => l.trim()).join('\n')}\n`;
    log(lines.join('\n'));
  };
  const current = (): Tester => {
    if (!me) { me = spawn('Tester'); cast.set('tester', me); show('  ', me.all()); }
    return me;
  };
  const act = <T>(fn: () => T): T => (fixed === null ? fn() : withRandom(fixed, fn));
  /** What the others in the cast saw while the current character acted. */
  const others = (marks: Map<Tester, number>): void => {
    for (const [t, m] of marks) if (t !== me) show(`  [${t.p.name}] `, t.since(m));
  };

  lines.forEach((raw, index) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) { if (line) log(`\n${line}`); return; }
    const marks = new Map<Tester, number>([...cast.values()].map(t => [t, t.mark]));
    if (line.startsWith('!')) {
      const [word, ...rest] = line.slice(1).split(/\s+/);
      const arg = line.slice(1 + word.length).trim();
      if (word === 'expect' || word === 'absent') {
        const found = plain(last).includes(plain(arg));
        if (found !== (word === 'expect')) {
          const got = last.trim().split('\n').slice(0, 12).join('\n      ');
          failed.push(`line ${index + 1}: after "${lastStep}", ${word === 'expect' ? 'expected' : 'did not expect'} "${arg}"\n      ${got || '(nothing was shown)'}`);
          log(`  ✗ ${word.toUpperCase()} NOT MET: ${arg}`);
        }
        return;
      }
      log(`\n${line}`);
      // Setting the stage shows nothing: an expectation after it still speaks of the step before.
      if (!QUIET.has(word)) { last = ''; lastStep = line; }
      switch (word) {
        case 'seed': break;
        case 'spawn': {
          const admin = rest.includes('admin');
          me = spawn(rest[0], { background: rest.slice(1).find(w => w !== 'admin'), admin });
          cast.set(rest[0].toLowerCase(), me);
          show('  ', me.all());
          break;
        }
        case 'as': {
          const t = cast.get((rest[0] ?? '').toLowerCase());
          if (!t) log('  (no such character)'); else me = t;
          break;
        }
        case 'goto': show('  ', world.rooms.has(rest[0]) ? act(() => current().goto(rest[0])) : '(no such room)'); break;
        case 'give': {
          if (!world.items.has(rest[0])) { log('  (no such item)'); break; }
          const res = current().give(rest[0], parseInt(rest[1] ?? '1', 10) || 1);
          log(`  (given: ${res.hand} in hand, ${res.stowed} stowed, ${res.ground} on the ground)`);
          break;
        }
        case 'skill': current().setSkill(rest[0], parseInt(rest[1] ?? '0', 10) || 0); break;
        case 'level': { const t = current(); t.p.level = parseInt(rest[0] ?? '1', 10) || 1; t.p.hp = ch.maxHp(t.p); t.p.sp = ch.maxSp(t.p); t.p.fp = ch.maxFp(t.p); break; }
        case 'green': case 'seasoned': case 'master':
          log(`  (${outfit(current(), BUILDS[word], parseInt(rest[0] ?? '1', 10) || 1)})`);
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
        case 'director': {
          act(() => events.proceduralBeat());
          const turn = events.directorLog().slice(-1)[0];
          show('  ', `(${turn?.summary ?? 'nothing done'})`);
          break;
        }
        default: log('  (unknown directive)');
      }
      others(marks);
      return;
    }
    const t = current();
    log(`\n> ${line}`);
    last = ''; lastStep = line;
    t.ready();
    show('  ', act(() => t.cmd(line)));
    others(marks);
  });

  return { failed, errors: engineErrors.slice(errorsBefore) };
}
