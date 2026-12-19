import './env';

import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import * as ai from '../server/engine/ai';
import { boot, engineErrors, events, spawn, world } from './harness';

/**
 * The AI paths, end to end: the keeper's settings, a person answering in their own voice, and the
 * storyteller moving the world on. The real SDKs make real HTTP requests, but to a stand-in for
 * the provider's API served on a spare port of this machine. No real key is used, nothing leaves
 * the machine, and nothing is spent. What this proves is the wiring: that the requests are shaped
 * as the current APIs expect, and that whatever comes back is applied only where the world agrees.
 * It cannot prove what a real model will write.
 */

const KEY = 'sk-ant-stand-in-000000000000000000001802';
const OPENAI_KEY = 'sk-stand-in-openai-00000000000000001802';

interface Seen { method: string; url: string; headers: http.IncomingHttpHeaders; body: any } // eslint-disable-line @typescript-eslint/no-explicit-any
interface Canned { status?: number; json: unknown }

let server: http.Server;
const seen: Seen[] = [];
/** What the stand-in says next, one per request; with nothing queued it gives a plain "ready". */
const queue: ((req: Seen) => Canned)[] = [];

/** A reply in the shape of the Messages API. */
const claude = (text: string, extra: Record<string, unknown> = {}): Canned => ({
  json: {
    id: 'msg_standin', type: 'message', role: 'assistant', model: 'claude-opus-5-5',
    content: text ? [{ type: 'text', text }] : [], stop_reason: 'end_turn', stop_sequence: null,
    usage: { input_tokens: 40, output_tokens: 5 }, ...extra,
  },
});
/** A reply in the shape of the Chat Completions API. */
const gpt = (text: string): Canned => ({
  json: {
    id: 'chatcmpl-standin', object: 'chat.completion', created: 0, model: 'gpt-standin',
    choices: [{ index: 0, message: { role: 'assistant', content: text, refusal: null }, finish_reason: 'stop', logprobs: null }],
    usage: { prompt_tokens: 30, completion_tokens: 3, total_tokens: 33 },
  },
});

async function until(cond: () => boolean, what: string, ms = 5000): Promise<void> {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error(`Timed out waiting for ${what}`);
    await new Promise(r => setTimeout(r, 10));
  }
}

const errorsBefore = engineErrors.length;

before(async () => {
  boot();
  server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', c => chunks.push(c as Buffer));
    req.on('end', () => {
      let body: unknown = null;
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { /* not JSON */ }
      const entry: Seen = { method: req.method ?? '', url: req.url ?? '', headers: req.headers, body };
      seen.push(entry);
      const openai = entry.url.includes('/chat/completions');
      const canned = queue.shift()?.(entry) ?? (openai ? gpt('ready') : claude('ready'));
      res.writeHead(canned.status ?? 200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(canned.json));
    });
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = (server.address() as AddressInfo).port;
  // Both SDKs take their address from the environment when the code gives them none.
  process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${port}`;
  process.env.OPENAI_BASE_URL = `http://127.0.0.1:${port}/v1`;
});

after(async () => {
  ai.updateAiSettings({ provider: 'none' });
  delete process.env.ANTHROPIC_BASE_URL;
  delete process.env.OPENAI_BASE_URL;
  server.closeAllConnections();
  await new Promise<void>(resolve => server.close(() => resolve()));
});

/** Nothing sent to a provider may carry an account's e-mail address, or anybody's key but the provider's own. */
function nothingPrivate(entry: Seen): void {
  const sent = JSON.stringify(entry.body);
  assert.ok(!sent.includes('@test.invalid'), 'an account e-mail was sent to the provider');
  assert.ok(!sent.includes(KEY) && !sent.includes(OPENAI_KEY), 'an API key was sent in the body of a request');
}

test('the keeper sets a key and is never shown it again', () => {
  assert.equal(ai.aiSettings().ready, false);
  assert.equal(ai.updateAiSettings({ provider: 'anthropic', apiKey: 'too short' }), 'That does not look like an API key.');
  assert.equal(ai.updateAiSettings({ provider: 'anthropic', apiKey: KEY }), null);
  const view = ai.aiSettings();
  assert.equal(view.provider, 'anthropic');
  assert.equal(view.hasKey, true);
  assert.equal(view.keyHint, '…1802');
  assert.equal(view.keySource, 'admin');
  assert.equal(view.model, 'claude-opus-5-5');
  assert.equal(view.ready, true);
  assert.ok(!JSON.stringify(view).includes(KEY), 'the settings view gave the key back');
});

test('a connection test asks Claude in the way the current API expects', async () => {
  const res = await ai.testAi();
  assert.equal(res.ok, true, res.message);
  assert.match(res.message, /Connected\. claude-opus-5-5 answered: "ready"/);

  const req = seen[seen.length - 1];
  assert.equal(req.method, 'POST');
  assert.ok(req.url.startsWith('/v1/messages'), req.url);
  // The SDK chooses the header for the key (Authorization: Bearer from its 1.0 on) and the API version it speaks.
  // This code was checked against 2026-10-21: an SDK that moves on from it should fail here and be looked at.
  assert.ok([req.headers['x-api-key'], req.headers.authorization].some(h => h === KEY || h === `Bearer ${KEY}`), 'the key did not arrive as a credential');
  assert.equal(req.headers['anthropic-version'], '2026-10-21');
  assert.match(String(req.headers['anthropic-beta']), /server-side-fallback-2026-07-01/);
  assert.equal(req.body.model, 'claude-opus-5-5');
  assert.equal(req.body.max_tokens, 2000);
  // A declined request is retried on the substitute Anthropic recommends, inside the same call.
  assert.equal(req.body.fallbacks, 'default');
  // Depth of thought is set by effort alone: the current models refuse sampling settings and thinking budgets.
  assert.deepEqual(req.body.output_config, { effort: 'low' });
  for (const gone of ['temperature', 'top_p', 'top_k', 'thinking', 'betas']) assert.ok(!(gone in req.body), `the request carries "${gone}"`);
  // The unchanging instructions come first and are marked for the cache.
  assert.deepEqual(req.body.system[0].cache_control, { type: 'ephemeral' });
  nothingPrivate(req);

  const used = ai.aiSettings();
  assert.equal(used.usedToday, 1);
  assert.deepEqual(used.tokensToday, { input: 40, output: 5 });
});

test('a person answers in their own voice when nothing scripted fits, and remembers the exchange', async () => {
  const t = spawn('Aiyanna', { room: 'colombo_wharf' });
  const clerk = world.npcs.get('colombo_clerk');
  assert.ok(clerk?.persona, 'the clerk has no persona');
  t.cmd('talk clerk');

  // Markdown, quotation marks and line breaks in a reply are taken out: a person speaks one plain paragraph.
  queue.push(() => claude('"**Jupiter?**\n\nI count bales, mynheer, _not_ moons. Seven, eight… not moons."'));
  const before = seen.length;
  t.clear();
  const first = t.cmd('ask clerk about the moons of jupiter');
  assert.ok(!first.includes('Jupiter?'), 'the reply was shown before it could have arrived');
  await until(() => t.all().includes('not moons'), 'the clerk’s reply');
  const shown = t.all();
  assert.ok(shown.includes('Jupiter? I count bales, mynheer, not moons. Seven, eight… not moons.'), shown);
  assert.ok(!/\*\*Jupiter|_not_/.test(shown), shown);
  assert.equal(seen.length, before + 1);

  const req = seen[before];
  assert.deepEqual(req.body.output_config, { effort: 'low' });
  assert.equal(req.body.messages.length, 1);
  assert.equal(req.body.messages[0].content, 'the moons of jupiter');
  // The second block of instructions is the person: who they are, where they stand, whom they are talking to.
  const brief = String(req.body.system[1].text);
  assert.ok(brief.includes('YOUR CHARACTER: Pieter Jansz'), brief.slice(0, 200));
  assert.ok(brief.includes(String(clerk.persona).slice(0, 40)), 'the persona was not sent');
  assert.ok(brief.includes('The Landing Wharf'), 'the place was not sent');
  assert.ok(brief.includes('THE TRAVELLER: Aiyanna'), 'the traveller was not described');
  assert.ok(!('cache_control' in req.body.system[1]), 'the part that changes with every call was marked for the cache');
  nothingPrivate(req);

  // What was said is carried into the next question, so the person can follow a conversation.
  queue.push(() => claude('Still bales. Nine.'));
  t.cmd('ask clerk about saturn then');
  await until(() => t.all().includes('Still bales. Nine.'), 'the clerk’s second reply');
  const again = seen[seen.length - 1];
  assert.deepEqual(again.body.messages.map((m: { role: string }) => m.role), ['user', 'assistant', 'user']);
  assert.equal(again.body.messages[1].content, 'Jupiter? I count bales, mynheer, not moons. Seven, eight… not moons.');
  t.leave();
});

test('when the model declines, fails or is over its limits, the person says what they would have said anyway', async () => {
  const t = spawn('Bandula', { room: 'colombo_wharf' });
  t.cmd('talk clerk');
  const scripted = /\(Try asking about: /;

  // Declined by the provider's safety checks: an ordinary reply with nothing in it.
  queue.push(() => claude('', { stop_reason: 'refusal', stop_details: { type: 'refusal', category: 'cyber' } }));
  t.clear();
  t.cmd('ask clerk about the moons of jupiter');
  await until(() => scripted.test(t.all()), 'the scripted answer after a refusal');

  // Cut off at the token limit: half a sentence is not put in anybody's mouth.
  queue.push(() => claude('Well, mynheer, the first thing to understand about the moons is', { stop_reason: 'max_tokens' }));
  t.clear();
  t.cmd('ask clerk about the moons of saturn');
  await until(() => scripted.test(t.all()), 'the scripted answer after a cut-off reply');
  assert.ok(!t.all().includes('the first thing to understand'), t.all());

  // Rejected outright, in words that repeat the key: the key is never passed on.
  queue.push(() => ({ status: 400, json: { type: 'error', error: { type: 'invalid_request_error', message: `bad request for key ${KEY}` } } }));
  const failed = await ai.testAi();
  assert.equal(failed.ok, false);
  assert.match(failed.message, /Anthropic rejected the request/);
  assert.ok(!failed.message.includes(KEY), failed.message);
  assert.ok(failed.message.includes('[key]'), failed.message);

  queue.push(() => ({ status: 401, json: { type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } } }));
  assert.match((await ai.testAi()).message, /key was rejected/);

  // A player's hourly allowance: once spent, no request is made at all.
  assert.equal(ai.updateAiSettings({ playerHourlyCap: 2 }), null);
  let count = seen.length;
  t.clear();
  t.cmd('ask clerk about the moons of mars');
  await new Promise(r => setTimeout(r, 50));
  assert.match(t.all(), scripted);
  assert.equal(seen.length, count, 'a request was made past the player’s hourly allowance');
  ai.updateAiSettings({ playerHourlyCap: 20 });

  // The keeper's switch for conversation, and the day's cap on calls of every kind.
  const u = spawn('Chandra', { room: 'colombo_wharf' });
  u.cmd('talk clerk');
  ai.updateAiSettings({ npcChat: false });
  u.clear();
  u.cmd('ask clerk about the moons of jupiter');
  assert.match(u.all(), scripted);
  ai.updateAiSettings({ npcChat: true, dailyCap: 1 });
  u.clear();
  u.cmd('ask clerk about the moons of jupiter');
  assert.match(u.all(), scripted);
  assert.equal(await ai.directorBeat(), false);
  assert.equal(seen.length, count, 'a request was made past the daily cap');
  ai.updateAiSettings({ dailyCap: 400 });
  count = seen.length;
  t.leave();
  u.leave();
});

test('the storyteller’s plan is applied only where the world agrees with it', async () => {
  const t = spawn('Devika', { room: 'colombo_wharf' });
  const candidates = events.huntCandidates();
  assert.ok(candidates.length >= 10, `only ${candidates.length} creatures a bounty could be posted for`);
  const protectedBeast = [...world.creatures.values()].find(c => c.protected);
  const boss = [...world.creatures.values()].find(c => c.behavior === 'boss');
  assert.ok(protectedBeast && boss);
  // A creature met with only under some condition (by night, say) and nowhere otherwise.
  const always = new Set<string>(), sometimes = new Set<string>();
  for (const r of world.rooms.values()) for (const s of r.spawns ?? []) (s.if ? sometimes : always).add(s.creature);
  const elusive = [...sometimes].find(id => !always.has(id) && !world.creatures.get(id)?.protected && world.creatures.get(id)?.behavior !== 'boss');
  assert.ok(elusive, 'no creature is met with only under a condition');
  const scheduled = [...world.events.values()].find(e => e.schedule && !e.director);
  const surprise = [...world.events.values()].find(e => e.director && !events.isEventActive(e.id));
  assert.ok(scheduled && surprise);

  // 1. A plan that is half sense and half nonsense: the sense is kept.
  const bountiesBefore = events.activeBounties().length;
  queue.push(() => claude(JSON.stringify({
    rumors: ['A Moorish dhow has come into the roads with her mainmast gone by the board.', 'Too short'],
    market: [
      { region: 'colombo', goods: 'spice', direction: 'dear', percent: 90 },
      { region: 'atlantis', goods: 'spice', direction: 'cheap', percent: 20 },
      { region: 'colombo', goods: 'moonbeams', direction: 'cheap', percent: 20 },
    ],
    bounty: { kind: 'hunt', target: protectedBeast.id, quantity: 5, title: 'Ivory wanted', notice: 'Five tuskers, and no questions asked.' },
    event: scheduled.id,
    summary: 'A dismasted dhow limped into Colombo roads, and the price of spice rose with the news.',
  })));
  let before = seen.length;
  assert.equal(await ai.directorBeat(), true);
  assert.ok(events.currentRumors(30).some(r => r.includes('Moorish dhow')), 'the rumour was not started');
  assert.ok(!events.currentRumors(30).some(r => r.includes('Too short')));
  assert.equal(events.marketFactor('colombo', ['spice']), 1.45, 'a rise of 90% should have been held to 45%');
  assert.equal(events.activeBounties().length, bountiesBefore, 'a bounty was posted on a protected animal');
  assert.equal(events.isEventActive(scheduled.id), false, 'the storyteller started an event that runs by the calendar');
  assert.match(events.directorLog().slice(-1)[0].summary, /dismasted dhow/);

  const req = seen[before];
  assert.equal(req.body.output_config.effort, 'medium');
  assert.equal(req.body.output_config.format.type, 'json_schema');
  assert.equal(req.body.fallbacks, 'default');
  nothingPrivate(req);
  // The brief offers for hunting only what a bounty may be posted on.
  const brief = String(req.body.messages[0].content);
  const offered = (/HUNT CANDIDATES \(id\): (.*)/.exec(brief)?.[1] ?? '').split('; ').map(s => s.split(' ')[0]).filter(s => s && s !== 'none');
  assert.ok(offered.length > 0, 'the brief offered nothing to hunt');
  const allowed = new Set(candidates.map(c => c.id));
  for (const id of offered) assert.ok(allowed.has(id), `the brief offered ${id}, on which no bounty may be posted`);
  assert.ok(brief.includes('PLAYERS ABROAD: 1'), brief.slice(0, 300));

  // 2. Bounties nobody could collect, or nobody should: a boss, and a creature abroad only at certain hours.
  for (const target of [boss.id, elusive, 'no_such_creature']) {
    queue.push(() => claude(JSON.stringify({ rumors: [], market: [], bounty: { kind: 'hunt', target, quantity: 4, title: 'Wanted', notice: 'A reward is offered.' }, event: null, summary: '' })));
    assert.equal(await ai.directorBeat(), false, `a bounty on ${target} was accepted`);
  }
  assert.equal(events.activeBounties().length, bountiesBefore);

  // 3. A sound bounty in the storyteller's own words, and a surprise.
  const quarry = candidates[0];
  queue.push(() => claude(JSON.stringify({
    rumors: [], market: [],
    bounty: { kind: 'hunt', target: quarry.id, quantity: 40, title: '**The Planters’ Purse**', notice: 'The cinnamon planters have clubbed together.\nThey want the gardens quiet.' },
    event: surprise.id,
    summary: 'The planters put up a purse, and something unlooked-for began.',
  })));
  assert.equal(await ai.directorBeat(), true);
  const posted = events.activeBounties().find(q => q.name === 'The Planters’ Purse');
  assert.ok(posted, `no such notice among: ${events.activeBounties().map(q => q.name).join('; ')}`);
  assert.equal(posted.desc, 'The cinnamon planters have clubbed together. They want the gardens quiet.');
  assert.equal(posted.objectives[0].target, quarry.id);
  assert.equal(posted.objectives[0].qty, 12, 'forty asked for should have been held to twelve');
  assert.equal(events.isEventActive(surprise.id), true);
  // A player can see the notice and take it up from anywhere.
  assert.match(t.cmd('bounties'), /The Planters’ Purse/);
  const running = events.activeEvents().find(a => a.def.id === surprise.id);
  if (running) events.endEvent(running);

  // 4. Not a plan at all.
  before = seen.length;
  queue.push(() => claude('I am sorry, I cannot think of anything today.'));
  assert.equal(await ai.directorBeat(), false);
  assert.equal(seen.length, before + 1);

  // 5. The keeper can turn the storyteller off: then nothing is asked.
  ai.updateAiSettings({ director: false });
  assert.equal(await ai.directorBeat(), false);
  assert.equal(seen.length, before + 1);
  ai.updateAiSettings({ director: true });
  t.leave();
});

test('the same through OpenAI', async () => {
  assert.equal(ai.updateAiSettings({ provider: 'openai', apiKey: OPENAI_KEY }), null);
  // No model is assumed for OpenAI: the keeper picks one from the list their key can use.
  assert.equal(ai.aiSettings().ready, false);
  assert.match(String(ai.aiSettings().problem), /No model chosen/);
  assert.equal(ai.updateAiSettings({ model: 'not a model name' }), 'That model name is not valid.');
  assert.equal(ai.updateAiSettings({ model: 'gpt-standin' }), null);
  const view = ai.aiSettings();
  assert.equal(view.ready, true);
  assert.equal(view.keyHint, '…1802');
  assert.ok(!JSON.stringify(view).includes(OPENAI_KEY));

  const res = await ai.testAi();
  assert.equal(res.ok, true, res.message);
  let req = seen[seen.length - 1];
  assert.equal(req.url, '/v1/chat/completions');
  assert.equal(req.headers.authorization, `Bearer ${OPENAI_KEY}`);
  assert.equal(req.body.model, 'gpt-standin');
  assert.equal(req.body.max_completion_tokens, 2000);
  for (const gone of ['temperature', 'top_p', 'max_tokens']) assert.ok(!(gone in req.body), `the request carries "${gone}"`);
  assert.equal(req.body.messages[0].role, 'system');
  nothingPrivate(req);

  const t = spawn('Esala', { room: 'colombo_wharf' });
  t.cmd('talk clerk');
  queue.push(() => gpt('Moons, mynheer? I have a tally to finish.'));
  t.clear();
  t.cmd('ask clerk about the moons of jupiter');
  await until(() => t.all().includes('I have a tally to finish.'), 'the clerk’s reply through OpenAI');

  queue.push(() => gpt(JSON.stringify({ rumors: ['The pearl banks off Arippu are to be fished again this season, they say.'], market: [], bounty: null, event: null, summary: 'Word went round that the pearl banks would be fished.' })));
  assert.equal(await ai.directorBeat(), true);
  assert.ok(events.currentRumors(30).some(r => r.includes('pearl banks off Arippu')));
  req = seen[seen.length - 1];
  assert.equal(req.body.response_format.type, 'json_schema');
  assert.equal(req.body.response_format.json_schema.strict, true);
  nothingPrivate(req);
  t.leave();
});

test('none of it troubled the engine', () => {
  assert.deepEqual(engineErrors.slice(errorsBefore), []);
});
