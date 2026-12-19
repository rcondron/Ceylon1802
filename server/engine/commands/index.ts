import * as ch from '../character';
import * as games from '../games';
import type { Player } from '../state';
import * as voc from '../vocations';
import { findCommand } from './registry';

// Command modules register themselves on import. The order matters: when a word is an
// abbreviation of several commands, the one registered first wins.
import './movement';
import './look';
import './inventory';
import './comms';
import './fight';
import './npc';
import './trades';
import './social';
import './meta';

import { hasSocial, social } from './comms';
import { tryFeatureAction } from './features';
import { workVerb } from './trades';

/** Turns a line typed by a player into action. */

const DOWN = 'You are senseless on the ground. (RELEASE to be carried to safety now, or wait — a companion may TEND you.)';
const GAME_ONLY = new Set(['resign', 'forfeit', 'sow', 'roll', 'hint']);

function run(p: Player, verb: string, arg: string): void {
  // A board game or riddle in progress takes first claim on its own verbs.
  if (games.inGame(p) && !p.isDown && games.gameCommand(p, verb, arg)) return;

  // Something in the room that answers to this verb by name (RING BELL, SEARCH CANNON,
  // SHOOT TARGET) has first claim, even where the verb is also an ordinary command.
  if (arg && !p.isDown && p.pose !== 'sleeping' && !p.target && p.busyUntil <= Date.now() && tryFeatureAction(p, verb, arg, true)) return;

  const cmd = findCommand(verb);
  // An exact gesture name beats a mere abbreviation of a command (PAT must not mean PATTERNS).
  if (cmd && !cmd.names.includes(verb) && hasSocial(verb) && !p.isDown && p.pose !== 'sleeping') {
    if (social(p, verb, arg)) return;
  }
  if (!cmd || (cmd.opts.admin && !p.isAdmin)) {
    if (p.isDown) { p.send('error', DOWN); return; }
    if (p.pose === 'sleeping') { p.send('error', 'You are asleep. (WAKE first.)'); return; }
    if (GAME_ONLY.has(verb)) { p.send('text', 'You are not playing a game. (PLAY with someone who keeps a board.)'); return; }
    if (p.busyUntil <= Date.now()) {
      // Verbs the place itself understands (PULL LEVER, RING BELL), then things to gather, then gestures.
      if (workVerb(p, verb, arg)) return;
    }
    if (social(p, verb, arg)) return;
    p.send('error', `You don't know how to "${verb.slice(0, 30)}". (HELP shows what you can do.)`);
    return;
  }

  const o = cmd.opts;
  if (p.isDown && !(o.down || o.free)) { p.send('error', DOWN); return; }
  if (p.pose === 'sleeping' && !(o.asleep || o.free)) { p.send('error', 'You are asleep. (WAKE first.)'); return; }
  if (p.busyUntil > Date.now() && !(o.busy || o.free)) {
    // Walking off abandons the work in hand; anything else must wait.
    if (o.cat !== 'Movement' && cmd.name !== 'flee') { p.send('error', 'You are busy with your work. (STOP to leave off.)'); return; }
    voc.cancelWork(p);
    p.send('text', 'You leave off what you were doing.');
  }
  cmd.run(p, arg, verb);
}

/** Entry point for everything a connected player types. */
export function handleCommand(p: Player, raw: string): void {
  let input = raw.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 300);
  if (!input) return;
  const first = input[0];
  if (first === "'" || first === '"') input = `say ${input.slice(1)}`;
  else if (first === ':') input = `emote ${input.slice(1)}`;
  else if (first === '?' && input.length > 1) input = `help ${input.slice(1)}`;

  const space = input.indexOf(' ');
  const verb = (space < 0 ? input : input.slice(0, space)).toLowerCase();
  const arg = space < 0 ? '' : input.slice(space + 1).trim();
  try {
    run(p, verb, arg);
  } catch (e) {
    console.error(`[command] "${verb}" failed for ${p.id}:`, e);
    p.send('error', 'Something went wrong with that. The keepers have been told.');
  }
  ch.sendVitals(p);
}

export { allCommands } from './registry';
