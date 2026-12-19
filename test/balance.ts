import { beat, boot, BUILDS, ch, combat, items, outfit, spawn, world, type Build, type Tester } from './harness';
import { mobsInRoom, removeMob } from '../server/engine/state';
import type { CreatureDef } from '../server/engine/types';
import { creature } from '../server/content/core/creatures';
import { pluralize } from '../server/engine/text';

/**
 * A balance report, played out with the real combat engine.
 *
 *   npm run balance                     every level band
 *   npm run balance -- 12               characters of level 12 only
 *   npm run balance -- 12 300           300 fights for each pairing (default 120)
 *   npm run balance -- 12 300 boss      only the bosses near that level
 *
 * Three characters of each level fight every creature near that level, alone, many times over:
 *   green     newly come to the level: little practice, cheap kit, no shield
 *   seasoned  what steady play gives: weapon skill kept up with level, some defence, kit bought from earnings
 *   master    everything trained as far as lessons will take it (rank 10 + 3 × level) and the best kit money can buy
 *
 * For each pairing: how often the character wins, how much of their health a win costs them
 * (the middle fight of those won), and how long a fight lasts.
 *
 * Each table opens with three plain creatures (two levels below the character, level with them, two
 * above): the bare curve, before any creature's own toughness, armour or tricks.
 *
 * What to look for: a seasoned character should win most fights against a creature of their own
 * level but come out of them bloodied; a green one should find them dangerous; a master should
 * find them comfortable but not free. A boss should beat a seasoned character alone more often than not.
 */

const ORDER = [BUILDS.green, BUILDS.seasoned, BUILDS.master];

let serial = 0;
interface Fighter { t: Tester; kit: Set<number>; summary: string; reset: () => void }

function makeFighter(build: Build, level: number, arena: string): Fighter {
  const t = spawn(`${build.name[0].toUpperCase()}${build.name.slice(1)}${String.fromCharCode(97 + (serial++ % 26))}${String.fromCharCode(97 + (Math.floor(serial / 26) % 26))}`, { level });
  const p = t.p;
  for (const inst of items.ownedBy(p.id)) items.destroyItem(inst);
  const summary = outfit(t, build, level);
  t.goto(arena);
  const kit = new Set(items.ownedBy(p.id).map(i => i.id));
  // Winning teaches: put the character back exactly as they were before every fight, or a hundred
  // fights later they are a different character (and every new level heals them besides).
  const skills = [...p.skills].map(([id, s]) => [id, { ...s }] as const);
  const xp = p.xp;
  const reset = (): void => {
    // Some deaths have consequences of their own (a boss's fall can carry the victor elsewhere).
    if (p.roomId !== arena) t.goto(arena);
    p.level = level; p.xp = xp; p.attrPoints = 0;
    p.skills = new Map(skills.map(([id, s]) => [id, { ...s }]));
    p.downedUntil = 0; p.statuses.clear(); p.session = {};
    p.hp = ch.maxHp(p); p.sp = ch.maxSp(p); p.fp = ch.maxFp(p);
    p.stance = 'balanced'; p.pose = 'standing'; p.nextAttackAt = 0; p.busyUntil = 0; p.target = null;
    p.aiming = false; p.ambush = false; p.hidden = false;
  };
  return { t, kit, summary, reset };
}

interface Tally { wins: number; fled: number; lost: number; cost: number[]; secs: number[]; est: number }

function fight(f: Fighter, creature: CreatureDef, arena: string, count: number): Tally {
  const { t, kit } = f;
  const p = t.p;
  const tally: Tally = { wins: 0, fled: 0, lost: 0, cost: [], secs: [], est: NaN };
  for (const m of mobsInRoom(arena)) removeMob(m);
  const mobsHere: ReturnType<typeof mobsInRoom> = [];
  for (let i = 0; i < count; i++) { const m = combat.spawnMob(creature.id, arena); if (m) mobsHere.push(m); }
  if (!mobsHere.length) return tally;
  f.reset();
  tally.est = combat.fightCost(p, mobsHere[0]) * count;
  for (const m of mobsHere) { m.targetId = p.id; m.threat.set(p.id, 0); m.nextAttackAt = Date.now() + 500 + Math.random() * 1500; }
  combat.engageMob(p, mobsHere[0]);
  let ms = 0;
  while (ms < 900_000) {
    beat(500); ms += 500;
    if (ms % 5000 === 0) combat.slowTick();
    if (p.isDown) break;
    const left = mobsInRoom(arena).filter(m => mobsHere.includes(m));
    if (!left.length) break;
    if (!p.target) combat.engageMob(p, left[0]);
  }
  const gone = mobsInRoom(arena).filter(m => mobsHere.includes(m)).length === 0;
  if (p.isDown) tally.lost++;
  else if (gone) tally.wins++;
  else tally.fled++;
  if (!p.isDown) { tally.cost.push(1 - Math.max(0, p.hp) / ch.maxHp(p)); tally.secs.push(ms / 1000); }
  // Clear the ground and the pack: loot must not weigh the next fight down.
  for (const inst of items.ownedBy(p.id)) if (!kit.has(inst.id)) items.destroyItem(inst);
  for (const inst of items.looseInRoom(arena)) items.destroyItem(inst);
  for (const m of mobsInRoom(arena)) removeMob(m);
  t.clear();
  return tally;
}

function median(xs: number[]): number {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

function cell(tallies: Tally[]): string {
  const n = tallies.length;
  const wins = tallies.filter(x => x.wins).length;
  const cost = median(tallies.filter(x => x.wins).flatMap(x => x.cost));
  const secs = median(tallies.filter(x => x.wins).flatMap(x => x.secs));
  const win = `${Math.round((wins / n) * 100)}%`.padStart(4);
  return wins ? `${win} ${`-${Math.round(cost * 100)}%`.padStart(5)} ${`${Math.round(secs)}s`.padStart(4)}` : `${win}     —    —`;
}

function main(): void {
  boot();
  const args = process.argv.slice(2);
  const only = args[0] && /^\d+$/.test(args[0]) ? parseInt(args[0], 10) : null;
  const rounds = args[1] && /^\d+$/.test(args[1]) ? parseInt(args[1], 10) : 120;
  const bossOnly = args.includes('boss');
  const levels = only ? [only] : [2, 4, 6, 9, 12, 15, 18, 22, 26, 30, 35, 40, 45];
  // Somewhere open, lit and empty, where nothing else will join in.
  const arena = [...world.rooms.values()].find(r => !combat.canFightHere(r) && !(r.spawns ?? []).length && !(r.flags ?? []).includes('dark')
    && ![...world.npcs.values()].some(n => n.room === r.id))?.id;
  if (!arena) throw new Error('No empty room to fight in.');

  // The curve itself, with nothing added: a plain creature two levels below, level with, and two above each character.
  const plain = (l: number): CreatureDef => {
    const id = `balance_plain_${l}`;
    if (!world.creatures.has(id)) world.creatures.set(id, creature(id, `plain creature of level ${l}`, l, 'aggressive', 'A measure of the curve.', { nocorpse: true }));
    return world.creatures.get(id) as CreatureDef;
  };

  for (const level of levels) {
    const reference = bossOnly ? [] : [level - 2, level, level + 2].filter(l => l >= 1).map(plain);
    const foes = [...world.creatures.values()]
      .filter(c => !c.id.startsWith('balance_plain_'))
      .filter(c => c.behavior !== 'passive' && c.behavior !== 'skittish')
      .filter(c => (c.behavior === 'boss' ? Math.abs(c.level - level) <= 3 : Math.abs(c.level - level) <= 2))
      .filter(c => !bossOnly || c.behavior === 'boss')
      .sort((a, b) => a.level - b.level || a.id.localeCompare(b.id));
    foes.unshift(...reference);
    if (!foes.length) continue;
    const fighters = ORDER.map(b => makeFighter(b, level, arena));
    console.log(`\n══ Level ${level} ══`);
    for (const f of fighters) console.log(`   ${f.summary}`);
    console.log(`\n   ${'creature'.padEnd(30)} ${'lvl'.padStart(3)}  ${ORDER.map(b => b.name.padEnd(16)).join(' ')}  CONSIDER`);
    console.log(`   ${''.padEnd(30)} ${''.padStart(3)}  ${ORDER.map(() => ' win  cost time ').join(' ')}  (seasoned)`);
    for (const c of foes) {
      let says = NaN;
      const row = fighters.map((f, i) => {
        const tallies: Tally[] = [];
        for (let k = 0; k < rounds; k++) tallies.push(fight(f, c, arena, 1));
        if (i === 1) says = tallies[0].est;
        return cell(tallies);
      });
      const label = `${c.name}${c.behavior === 'boss' ? ' ★' : c.behavior === 'pack' ? ' (pack)' : ''}`;
      console.log(`   ${label.slice(0, 30).padEnd(30)} ${String(c.level).padStart(3)}  ${row.join('  ')}  ${`-${Math.round(says * 100)}%`.padStart(6)}`);
      if (c.behavior === 'pack') {
        const pair = fighters.map(f => {
          const tallies: Tally[] = [];
          for (let i = 0; i < rounds; i++) tallies.push(fight(f, c, arena, 2));
          return cell(tallies);
        });
        console.log(`   ${`  two ${pluralize(c.name)} at once`.slice(0, 30).padEnd(30)} ${String(c.level).padStart(3)}  ${pair.join('  ')}`);
      }
    }
    for (const f of fighters) f.t.leave();
  }
  console.log('\n(win: fights won · cost: health lost in the middle winning fight · time: its length · ★ a boss · CONSIDER: what the game tells a seasoned character the fight will cost)');
  process.exit(0);
}

main();
