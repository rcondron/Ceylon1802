/** Training points: one with each level, spent with a teacher for a rank. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { boot, spawn } from './harness';
import * as ch from '../server/engine/character';

boot();

test('a new level brings a training point, and a teacher turns it into a rank', () => {
  const t = spawn('Pupil');
  const p = t.p;
  assert.equal(p.data.trainPoints ?? 0, 0);

  const up = t.during(() => ch.gainXp(p, ch.xpToNext(p.level)));
  assert.match(up, /You have reached level 2!/);
  assert.match(up, /1 training point for a teacher \(HELP TRAIN\)/);
  assert.equal(p.data.trainPoints, 1);

  // The list of lessons quotes points, not coins.
  t.goto('colombo_mutwal');
  const list = t.cmd('train with juse');
  assert.match(list, /Old Juse can teach/);
  assert.match(list, /Fishing — rank \d+ → \d+ for one training point/);
  assert.match(list, /you have 1 training point/);

  // One point, one rank.
  const before = ch.baseSkill(p, 'fishing');
  const lesson = t.cmd('train fishing with juse');
  assert.match(lesson, /Old Juse drills you patiently in fishing/);
  assert.match(lesson, /One training point spent; 0 remain/);
  assert.equal(ch.baseSkill(p, 'fishing'), before + 1);
  assert.equal(p.data.trainPoints, 0);

  // No points left: the teacher sends the pupil away.
  const refused = t.cmd('train fishing');
  assert.match(refused, /come back when you have grown|A lesson costs one training point/);
  assert.equal(ch.baseSkill(p, 'fishing'), before + 1);
});

test('HELP explains training and each skill, naming its Colombo teacher', () => {
  const t = spawn('Reader');
  const overview = t.cmd('help train');
  assert.match(overview, /\*\*Training\*\*/);
  assert.match(overview, /one \*\*training point\*\*/);

  // Bare HELP FISHING keeps the activity guide, with the teacher noted at its foot.
  const fishing = t.cmd('help fishing');
  assert.match(fishing, /Teacher: \*\*Old Juse\*\*/);
  // HELP TRAIN FISHING gives the skill itself.
  const skill = t.cmd('help train fishing');
  assert.match(skill, /\*\*Fishing\*\* — a skill of the wild/);
  assert.match(skill, /Rod, hand-line and cast net/);
  assert.match(skill, /TRAIN FISHING WITH JUSE/);

  // The TRAIN prefix works too, and stealth names its own master.
  const stealth = t.cmd('help train stealth');
  assert.match(stealth, /\*\*Stealth\*\*/);
  assert.match(stealth, /Teacher: \*\*/);

  // Lockpicking's teacher is the fence in the smugglers' cove.
  const locks = t.cmd('help lockpicking');
  assert.match(locks, /Kalu Rodrigo/);
});

test('the HUD carries skills and unspent points', () => {
  const t = spawn('Gauge');
  const p = t.p;
  ch.setSkill(p, 'fishing', 3);
  ch.gainXp(p, ch.xpToNext(p.level), true);
  t.cmd('look');
  const v = t.vitals();
  assert.equal(v.points, 1);
  assert.deepEqual(v.skills.find((s: any) => s.name === 'Fishing'), { name: 'Fishing', rank: 3 });
});
