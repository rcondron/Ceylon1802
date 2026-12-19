import './env';
import assert from 'node:assert/strict';
import test from 'node:test';
import { weatherNow } from '../server/engine/clock';
import { boot, engineErrors, freezeClock, npcs, seedRandom, spawn, wait, world } from './harness';
import { HOLE } from './sweep';

/**
 * Weather is worked out from the calendar, three game hours at a time, so a test cannot ask for
 * a storm: it lets the days go by until one breaks over Colombo while the skipper is on the quay.
 */

freezeClock();
seedRandom(1802);
boot();

const QUAY = 'colombo_wharf';
const SKIPPER = 'travel_colombo_mestre';
const WATCH = 450; // three game hours, in real seconds

const onTheQuay = (): boolean => npcs.npcsInRoom(QUAY).some(n => n.id === SKIPPER);
/** Let watches go by until the sky over Colombo is as wanted and the skipper is at his boat. */
function waitFor(storm: boolean): number {
  for (let watches = 1; watches <= 600; watches++) {
    wait(WATCH);
    if ((weatherNow('wet') === 'storm') === storm && onTheQuay()) return watches;
  }
  return -1;
}

test('no boat puts out in a storm, and the fare stays in the purse', () => {
  const errorsBefore = engineErrors.length;
  assert.equal(world.regions.get('colombo')?.climate, 'wet');
  const passage = world.npcs.get(SKIPPER)?.services?.transport?.find(p => p.to === 'galle_quay');
  assert.ok(passage?.sea, 'the passage to Galle is not marked as a sea passage');

  assert.ok(waitFor(true) > 0, 'six hundred watches went by without a storm over Colombo');
  const t = spawn('Stormcrow', { level: 30, coins: 5000, room: QUAY });
  const sky = t.cmd('look');
  assert.match(sky, /monsoon storm lashes down|Lightning splits the night/, sky);

  // The skipper will not sail, and neither will the boatman with his threepenny hop along the shore.
  const refused = t.cmd('travel galle');
  assert.match(refused, /Nobody is putting out until the storm blows through/, refused);
  assert.ok(!HOLE.test(refused), refused);
  assert.equal(t.p.roomId, QUAY);
  assert.equal(t.p.coins, 5000, 'the fare was taken for a passage that was not made');
  if (npcs.npcsInRoom(QUAY).some(n => n.id === 'colombo_boatman')) {
    assert.match(t.cmd('travel mutwal'), /Nobody is putting out until the storm blows through/);
    assert.equal(t.p.roomId, QUAY);
  }
  // The fares can still be asked: it is the going that waits.
  assert.match(t.cmd('travel'), /Galle, down the south-west coast/);

  // When it has blown through, the same words buy the passage.
  assert.ok(waitFor(false) > 0, 'the storm never blew over');
  const sailed = t.cmd('travel galle');
  assert.equal(t.p.roomId, 'galle_quay', sailed);
  assert.equal(t.p.coins, 5000 - passage.cost);
  assert.ok(!HOLE.test(sailed), sailed);
  t.leave();
  assert.deepEqual(engineErrors.slice(errorsBefore), []);
});
