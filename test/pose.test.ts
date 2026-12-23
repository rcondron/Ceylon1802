import './env';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as ch from '../server/engine/character';
import * as combat from '../server/engine/combat';
import { boot, freezeClock, makeAccount, type Tester } from './harness';
import { world } from '../server/engine/world';

/**
 * Poses govern movement: a sitter goes nowhere, a kneeler crawls (slowly), and some passages
 * are too low for anyone on their feet. Acrobats leap into fights and flip out of them.
 */

freezeClock();
boot();

function fresh(name: string): Tester {
  const made = ch.createCharacter(makeAccount(), name, 'deckhand', 'right');
  if (!made.id) throw new Error(made.error);
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { enter } = require('./harness') as typeof import('./harness');
  return enter(made.id);
}

test('everyone starts at the Landing Wharf, a safe room, and the saved room comes back', () => {
  assert.equal(world.startRoom, 'colombo_wharf');
  const wharf = world.rooms.get('colombo_wharf')!;
  assert.ok(wharf.flags?.includes('safe'), 'the wharf is a safe room');
  assert.ok(!wharf.spawns?.length, 'nothing hunts on the wharf');

  const t = fresh('Perpetua');
  assert.equal(t.p.roomId, 'colombo_wharf', 'a new character lands on the wharf');
  t.goto('colombo_godowns');
  ch.savePlayer(t.p);
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const db = (require('../server/db') as typeof import('../server/db')).default;
  const row = db.prepare('SELECT room_id FROM characters WHERE id = ?').get(t.p.id) as { room_id: string };
  assert.equal(row.room_id, 'colombo_godowns', 'the room is saved, so login puts you back where you left off');
});

test('a sitter goes nowhere; a kneeler crawls, and slowly', () => {
  const t = fresh('Quintus');
  t.cmd('sit');
  const refused = t.cmd('north');
  assert.match(refused, /You are sitting\. \(STAND first\.\)/);
  assert.equal(t.p.roomId, 'colombo_wharf', 'sitting, you stay put');

  t.cmd('stand');
  t.ready();
  t.cmd('kneel');
  const crawled = t.cmd('north');
  assert.equal(t.p.roomId, 'colombo_godowns', 'a kneeler can still travel');
  assert.match(crawled, /hands and knees/);
  assert.ok(t.p.busyUntil > Date.now(), 'crawling takes time');

  const tooSoon = t.cmd('south');
  assert.match(tooSoon, /still crawling along/);
  assert.equal(t.p.roomId, 'colombo_godowns', 'no second crawl before the first is done');
});

test('a low passage turns walkers away without explaining itself, and lets crawlers through', () => {
  const t = fresh('Rosalind');
  t.goto('ratnapura_diva_cave');
  const refused = t.cmd('in');
  assert.match(refused, /The passage is too low to walk through\./);
  assert.ok(!/kneel|crawl/i.test(refused), 'the refusal keeps the secret');
  assert.equal(t.p.roomId, 'ratnapura_diva_cave');

  t.ready();
  const crawled = t.cmd('crawl in');
  assert.match(crawled, /You get down on your knees\./);
  assert.equal(t.p.roomId, 'ratnapura_diva_inner', 'a crawler fits where a walker cannot');

  // And the mine has one too: the old adit at the plumbago pits.
  const m = fresh('Sampson');
  m.goto('kelani_plumbago_pits');
  m.ready();
  assert.match(m.cmd('go adit'), /The passage is too low to walk through\./);
  m.ready();
  m.cmd('kneel');
  m.cmd('go adit');
  assert.equal(m.p.roomId, 'kelani_plumbago_gallery');
});

test('engaging and disengaging both take a moment, scaled to agility', () => {
  const t = fresh('Tazewell');
  t.goto('colombo_godowns');
  const rat = t.mobs()[0] ?? combat.spawnMob('wharf_rat', 'colombo_godowns');
  if (!rat) throw new Error('no rat');
  t.ready();
  t.cmd(`attack ${rat.def.name}`);
  const engage = t.p.nextAttackAt - Date.now();
  assert.ok(engage >= 1900 && engage <= 10000, `engage delay is 2-10s by agility (got ${engage}ms)`);

  t.ready();
  const away = t.cmd('retreat');
  if (/back away, guard up/.test(away)) {
    const cd = t.p.nextAttackAt - Date.now();
    assert.ok(cd >= 1900 && cd <= 8000, `disengage delay is 2-8s by agility (got ${cd}ms)`);
  }
});

test('LEAP closes in two seconds for those who know how; FLIP springs clear', () => {
  const t = fresh('Ursula');
  t.goto('colombo_godowns');
  const rat = t.mobs()[0] ?? combat.spawnMob('wharf_rat', 'colombo_godowns');
  if (!rat) throw new Error('no rat');

  t.ready();
  assert.match(t.cmd(`leap ${rat.def.name}`), /You do not have the trick of it/);

  t.setSkill('acrobatics', 1);
  t.ready();
  const leapt = t.cmd(`leap ${rat.def.name}`);
  assert.match(leapt, /You leap in like a cat/);
  assert.ok(t.p.target, 'the leap engages');
  const delay = t.p.nextAttackAt - Date.now();
  assert.ok(delay <= 2100, `a leap closes in about two seconds (got ${delay}ms)`);

  assert.match(t.cmd('flip back'), /not yet the flip/);

  t.setSkill('acrobatics', 10);
  const flipped = t.cmd('flip back'); // mid-recovery: the flip does not wait
  assert.match(flipped, /flip clean over/);
  assert.equal(t.p.target, null, 'the flip disengages');
  const cd = t.p.nextAttackAt - Date.now();
  assert.ok(cd <= 1100, `a flip leaves only a short cooldown (got ${cd}ms)`);

  // Flip out of the room entirely.
  rat.targetId = null;
  t.ready();
  t.cmd(`leap ${rat.def.name}`);
  const fled = t.cmd('flip south');
  assert.match(fled, /You flip clear, land running/);
  assert.equal(t.p.roomId, 'colombo_wharf', 'flip <direction> leaves the room at once');
});
