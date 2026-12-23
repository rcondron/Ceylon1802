import * as items from '../items';
import type { Player } from '../state';
import * as voc from '../vocations';
import { world } from '../world';
import { tryAnswer, tryFeatureAction } from './features';
import { pickLock } from './inventory';
import { move } from './movement';
import { register } from './registry';
import { notWhileFighting } from './util';

/** Livelihoods: the verbs of fishing, hunting, digging, cutting, growing, building and making. */

/**
 * A working verb aimed at the place itself: a named feature first, then whatever can be
 * gathered here, then any feature that answers to the bare verb.
 */
export function workVerb(p: Player, verb: string, arg: string): boolean {
  const named = arg.trim().length > 0;
  if (named && tryFeatureAction(p, verb, arg)) return true;
  if (voc.gather(p, verb, arg)) return true;
  return !named && tryFeatureAction(p, verb, arg);
}

const NOTHING: Record<string, string> = {
  mine: 'There is no seam or pit here to work. (Look for places that say MINE or DIG.)',
  quarry: 'There is no stone here worth quarrying.',
  dig: 'You find nothing here worth digging for.',
  chop: 'There is no timber here worth the swing.',
  fell: 'There is no timber here worth the swing.',
  pick: 'There is nothing here to pick.',
  gather: 'There is nothing here to gather. (FORAGE searches the wild for useful things.)',
  collect: 'There is nothing here to collect.',
  tap: 'There is nothing here to tap. (Kitul and coconut palms are tapped for their sap.)',
  peel: 'There is no cinnamon here to peel.',
  dive: 'There is nothing to dive for here.',
  pan: 'There is no gravel here to pan. (WASH gem gravel in a river with a basket.)',
  climb: 'There is nothing here to climb.',
  harvest: 'There is nothing here ready to harvest.',
};

function gatherCmd(p: Player, arg: string, verb: string): void {
  if (workVerb(p, verb, arg)) return;
  p.send('text', NOTHING[verb] ?? `There is nothing here to ${verb}.`);
}

function stop(p: Player): void {
  let did = false;
  if (voc.cancelWork(p)) { p.send('text', 'You stop what you are doing.'); did = true; }
  if (p.session.fishing) { voc.stopFishing(p, 'You bring in your line.'); did = true; }
  if (p.aiming) { p.aiming = false; p.send('text', 'You lower your aim.'); did = true; }
  if (p.following) { p.following = null; p.send('text', 'You stop following.'); did = true; }
  if (did) return;
  p.send('text', p.target ? 'You cannot simply stop — FLEE, or see it through. (YIELD ends a duel.)' : 'You are not doing anything that needs stopping.');
}

function cut(p: Player, arg: string): void {
  // At a lapidary wheel with a rough stone in hand, CUT means the gem cutter's art.
  const rough = items.heldBy(p.id).some(i => i.def.gem?.cutInto);
  if (rough && voc.stationsHere(p.roomId).has('lapidary_wheel')) { voc.cutGem(p, arg); return; }
  if (workVerb(p, 'cut', arg)) return;
  if (rough) { voc.cutGem(p, arg); return; }
  if (items.heldBy(p.id).some(i => (i.def.tags ?? []).includes('cut_gem'))) {
    p.send('text', 'That stone has been cut already. (POLISH it to bring up its fire, or have it set in a piece of jewelry.)');
    return;
  }
  const packed = items.carriedDeep(p.id).find(i => i.def.gem?.cutInto);
  if (packed) {
    p.send('text', voc.stationsHere(p.roomId).has('lapidary_wheel')
      ? `You need the stone in your hand to put it to the wheel. (GET ${items.bareName(packed).toUpperCase()} out first.)`
      : `A rough stone is cut at a lapidary wheel, with the stone in your hand. There is no wheel here.`);
    return;
  }
  p.send('text', 'There is nothing here to cut. (Rough gems are CUT at a lapidary wheel; cane, reeds and timber where they grow.)');
}

function harvest(p: Player, arg: string): void {
  if (!arg.trim() && voc.harvestCrops(p)) return;
  if (workVerb(p, 'harvest', arg)) return;
  if (arg.trim() && voc.harvestCrops(p)) return;
  p.send('text', NOTHING.harvest);
}

function build(p: Player, arg: string): void {
  if (notWhileFighting(p)) return;
  const text = arg.trim();
  if (!text) {
    if (voc.buildProject(p)) return;
    p.send('text', 'There is no building work in hand here. (Villages and towns raise bridges, wells and halls together — look for a site. To make something yourself, MAKE <thing>; to camp, PITCH a tent.)');
    return;
  }
  if (/^(a\s+)?(fire|campfire)$/i.test(text)) { voc.buildFire(p); return; }
  if (/^(a\s+|the\s+|my\s+)?(tent|camp|shelter)$/i.test(text)) { voc.pitchTent(p); return; }
  voc.craft(p, text);
}

function projects(p: Player): void {
  const room = world.rooms.get(p.roomId);
  const lines = room ? voc.projectLines(p, room) : [];
  p.send('text', lines.length ? lines.join('\n') : 'There is no building work in hand here.');
}

function pick(p: Player, arg: string): void {
  if (/\block\b/i.test(arg)) { pickLock(p, arg.replace(/\b(the\s+)?lock(\s+(of|on))?\b/i, '').trim()); return; }
  gatherCmd(p, arg, 'pick');
}

function climb(p: Player, arg: string): void {
  if (workVerb(p, 'climb', arg)) return;
  const dir = /\bdown\b/i.test(arg) ? 'down' : 'up';
  if (world.rooms.get(p.roomId)?.exits?.[dir]) { move(p, dir); return; }
  p.send('text', NOTHING.climb);
}

// ─────────────────────────────── Commands ───────────────────────────────

const WORK = 'Vocations';

register(['stop', 'cease', 'halt'], p => stop(p), { cat: 'General', usage: 'STOP — leave off fishing, working, aiming or following.', busy: true });
register(['forage', 'scavenge'], p => { if (!notWhileFighting(p)) voc.forage(p); }, { cat: WORK, usage: 'FORAGE — search the wild for herbs, fruit, fibres and other useful things.' });
register(['fish', 'cast', 'angle'], p => voc.fish(p), { cat: WORK, usage: 'FISH — cast a line (rod in hand) or a net. Wait for the bite, then REEL.' });
register(['reel', 'hook'], p => voc.reel(p), { cat: WORK, usage: 'REEL — strike when a fish bites, and keep reeling to land it.', busy: true });
register(['track', 'spoor'], p => { if (!notWhileFighting(p)) voc.track(p); }, { cat: WORK, usage: 'TRACK — read the ground for game nearby.' });
register(['snare', 'trap', 'set', 'lay'], p => { if (!notWhileFighting(p)) voc.setSnare(p); }, { cat: WORK, usage: 'SNARE (or SET SNARE) — set a snare (in hand) on a game trail. CHECK it later.' });
register(['check'], (p, arg) => {
  if (!arg.trim() || /snare|trap/i.test(arg)) { voc.checkSnare(p); return; }
  if (!tryFeatureAction(p, 'check', arg)) p.send('text', 'Check what? (CHECK SNARE)');
}, { cat: WORK, usage: 'CHECK [SNARE] — see whether your snare has caught anything.' });
register(['skin', 'butcher', 'flay'], (p, arg) => { if (!notWhileFighting(p)) voc.skin(p, arg); }, { cat: WORK, usage: 'SKIN <carcass> — take hide, meat and trophies (knife or blade in hand; bare hands spoil it).' });
register(['wash', 'sift', 'sieve'], (p, arg) => {
  if (notWhileFighting(p)) return;
  if (arg.trim() && !/gravel|illam|basket|gem/i.test(arg) && tryFeatureAction(p, 'wash', arg)) return;
  voc.washGravel(p);
}, { cat: WORK, usage: 'WASH — wash gem gravel in a river with a gemming basket, and see what the stream leaves you.' });
register(['cut', 'facet'], (p, arg) => { if (!notWhileFighting(p)) cut(p, arg); }, { cat: WORK, usage: 'CUT <rough gem> [CABOCHON|FACET|BRILLIANT] at a lapidary wheel — or CUT cane, reeds and the like where they grow.' });
register(['polish', 'buff'], (p, arg) => { if (!notWhileFighting(p)) voc.polishGem(p, arg); }, { cat: WORK, usage: 'POLISH <cut gem> — at a lapidary wheel, with polishing powder.' });
register(['heat', 'roast'], (p, arg) => { if (!notWhileFighting(p)) voc.heatGem(p, arg); }, { cat: WORK, usage: 'HEAT <stone> — the gem burner\'s risky art: fire a milky stone to clear and deepen it.' });
register(['make', 'craft', 'forge', 'cook', 'brew', 'sew', 'weave', 'carve', 'smelt', 'mix', 'bake', 'tan', 'assemble'], (p, arg, verb) => {
  if (!notWhileFighting(p)) voc.craft(p, arg, verb);
}, { cat: WORK, usage: 'MAKE <thing> — craft something you know the making of (materials carried, tools in hand, the right workplace). RECIPES lists what you know.' });
register(['recipes', 'recipe', 'patterns'], (p, arg) => p.send('text', voc.recipesText(p, arg)), { cat: WORK, usage: 'RECIPES [skill or word] — what you know how to make.', free: true });
register(['plant', 'sow'], (p, arg) => { if (!notWhileFighting(p)) voc.plant(p, arg); }, { cat: WORK, usage: 'PLANT <seed> — in a free plot of farmland (hoe in hand).' });
register(['water', 'irrigate'], p => { if (!notWhileFighting(p)) voc.water(p); }, { cat: WORK, usage: 'WATER — water your crop (water pot in hand).' });
register(['weed'], p => { if (!notWhileFighting(p)) voc.tend(p); }, {});
register(['harvest', 'reap'], (p, arg) => { if (!notWhileFighting(p)) harvest(p, arg); }, { cat: WORK, usage: 'HARVEST — bring in your ripe crop, or gather what grows here.' });
register(['pitch', 'camp', 'encamp'], p => { if (!notWhileFighting(p)) voc.pitchTent(p); }, { cat: WORK, usage: 'PITCH — put up the tent you are holding. Tents give shelter, safe rest and a kit chest.' });
register(['strike', 'unpitch', 'decamp'], p => { if (!notWhileFighting(p)) voc.strikeTent(p); }, { cat: WORK, usage: 'STRIKE — take your tent down and pack it.' });
register(['campfire', 'kindle'], p => { if (!notWhileFighting(p)) voc.buildFire(p); }, { cat: WORK, usage: 'CAMPFIRE — build a fire (firewood carried, tinderbox in hand). Fire cooks, warms and keeps beasts off.' });
register(['contribute', 'donate', 'supply'], (p, arg) => { if (!notWhileFighting(p)) voc.contribute(p, arg); }, { cat: WORK, usage: 'CONTRIBUTE <item in hand> — add materials to building work here.' });
register(['build', 'construct', 'labour', 'labor'], (p, arg) => build(p, arg), { cat: WORK, usage: 'BUILD — put in a shift on building work here (tool in hand). BUILD <thing> makes it, like MAKE.' });
register(['projects', 'works'], p => projects(p), { cat: WORK, usage: 'PROJECTS — building work in hand where you stand.', free: true });
register(['load', 'reload', 'prime'], p => voc.loadGun(p), { cat: 'Fighting', usage: 'LOAD — load the firelock in your hands (powder and ball carried).' });
register(['clean', 'swab'], (p, arg) => {
  if (notWhileFighting(p)) return;
  if (arg.trim() && !/gun|musket|pistol|firelock|fowling|barrel|piece/i.test(arg) && tryFeatureAction(p, 'clean', arg)) return;
  voc.cleanGun(p);
}, { cat: 'Fighting', usage: 'CLEAN — clean the fouling from a firelock (gun kit carried). A foul piece misfires.' });

for (const verb of ['mine', 'quarry', 'dig', 'chop', 'fell', 'gather', 'collect', 'tap', 'peel', 'dive', 'pan']) {
  register([verb], (p, arg) => { if (!notWhileFighting(p)) gatherCmd(p, arg, verb); }, verb === 'mine'
    ? { cat: WORK, usage: 'MINE, DIG, CHOP, PICK, GATHER, PEEL, TAP, DIVE, PAN — work what the place offers; the room description says which. Most need the right tool in hand.' }
    : {});
}
register(['pick', 'pluck'], (p, arg) => { if (!notWhileFighting(p)) pick(p, arg); }, {});
register(['climb', 'scale'], (p, arg) => { if (!notWhileFighting(p)) climb(p, arg); }, {});
register(['answer', 'solve'], (p, arg) => {
  if (!tryAnswer(p, arg)) p.send('text', 'Nothing here is waiting on an answer.');
}, { cat: 'General', usage: 'ANSWER <words> — give your answer to a riddle or an inscription.' });
