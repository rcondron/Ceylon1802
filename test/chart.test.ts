import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import './env'; // before any server import, so the database opens in memory
import { chartFor, zoneOf } from '../server/engine/chart';
import { boot, engineErrors, everyoneLeaves, spawn, world, type Tester } from './harness';

/** The chart: boxes for rooms walked, lines between them, stubs for ways untried. */

let t: Tester;

before(() => {
  boot();
  t = spawn('Chartwright', { background: 'deckhand' });
});

test('every room is on exactly one ground', () => {
  for (const r of world.rooms.values()) assert.ok(zoneOf(r.id), `${r.id} has no ground`);
});

test('a building is its own small ground', () => {
  const wharf = zoneOf('colombo_wharf');
  const customs = zoneOf('colombo_customs');
  assert.ok(wharf && customs);
  assert.notEqual(wharf.id, customs.id, 'the customs house is not charted with the open town');
  assert.equal(wharf.id, 'colombo');
});

test('the chart starts small and grows as the player walks', () => {
  const room = world.rooms.get(t.room);
  assert.ok(room);
  const one = chartFor(t.p, room);
  assert.ok(one);
  assert.equal(one.rooms.length, 1);
  assert.ok(one.rooms[0].here);
  assert.ok(one.stubs.length >= 3, 'untried ways shown as stubs');
  assert.equal(one.links.length, 0);

  t.cmd('north');
  const two = chartFor(t.p, world.rooms.get(t.room) as NonNullable<ReturnType<typeof world.rooms.get>>);
  assert.ok(two);
  assert.equal(two.rooms.length, 2, 'the walked room joins the chart');
  assert.equal(two.links.length, 1, 'and a line joins the two');
  assert.ok(two.rooms.find(r => r.here)?.title.includes('Godown'));
});

test('a door gone through becomes a dot inside the box', () => {
  t.cmd('south'); // back to the wharf
  t.cmd('go customs'); // into the customs house, by its door
  const inside = chartFor(t.p, world.rooms.get(t.room) as NonNullable<ReturnType<typeof world.rooms.get>>);
  assert.ok(inside);
  assert.notEqual(inside.zone, 'colombo', 'indoors is its own ground');
  t.cmd('go wharf'); // back out, by name
  const outside = chartFor(t.p, world.rooms.get('colombo_wharf') as NonNullable<ReturnType<typeof world.rooms.get>>);
  assert.ok(outside);
  const wharfBox = outside.rooms.find(r => r.here);
  assert.ok(wharfBox?.int, 'the wharf box carries the dot for the customs house door');
});

test('no engine errors', () => {
  everyoneLeaves();
  assert.deepEqual(engineErrors, []);
});
