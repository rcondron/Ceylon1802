import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import './env'; // before any server import, so the database opens in memory
import { boot, everyoneLeaves, spawn } from './harness';

// The new bundle rules: any one-hand thing ties with its exact likes, the tied
// bundle settles in the favoured hand, more work in one at a time, 72 at most,
// a LOOK names the count, and traders buy the bundle whole.

before(() => boot());

test('two single things of a kind, one in each hand, tie into the favoured hand', async () => {
  const t = await spawn('Tierman');
  t.give('worn_cutlass'); t.give('worn_cutlass');
  const out = await t.cmd('bundle cutlasses');
  assert.match(out, /You gather the worn cutlasses from both hands.*a bundle of 2 worn cutlasses/s);
  const held = await t.cmd('inventory');
  assert.match(held, /Right hand: a bundle of 2 worn cutlasses/);
  everyoneLeaves();
});

test('a loose like in the other hand is worked into the bundle, and LOOK counts it', async () => {
  const t = await spawn('Addman');
  t.give('worn_cutlass'); t.give('worn_cutlass');
  await t.cmd('bundle cutlasses');
  t.give('worn_cutlass');
  const out = await t.cmd('bundle cutlasses');
  assert.match(out, /You work 1 more worn cutlass into the bundle.*a bundle of 3 worn cutlasses/s);
  const look = await t.cmd('look bundle');
  assert.match(look, /bundle of 3 worn cutlasses/);
  everyoneLeaves();
});

test('no more than 72 tie into one bundle', async () => {
  const t = await spawn('Capman');
  t.give('torch', 20);
  const out = await t.cmd('bundle 73 torches');
  assert.match(out, /No more than 72 torches will tie into one bundle/);
  everyoneLeaves();
});

test('a trader buys the bundle whole', async () => {
  const t = await spawn('Sellman');
  await t.goto('colombo_pettah');
  t.give('torch', 20);
  await t.cmd('bundle all torches');
  const out = await t.cmd('sell bundle');
  assert.match(out, /bundle of 20 torches/);
  assert.match(out, /sell|buys|takes/i);
  everyoneLeaves();
});
