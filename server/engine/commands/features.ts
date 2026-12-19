import * as ch from '../character';
import * as combat from '../combat';
import { apply, check, resolveText } from '../cond';
import * as items from '../items';
import { toRoom, type Player } from '../state';
import { article, fmtDuration, matchesWords, withArticle } from '../text';
import type { ActionDef, FeatureDef, RoomDef } from '../types';
import { world } from '../world';
import { canSee } from './movement';

/**
 * Room features: the levers, shrines, carvings, wells and curiosities that rooms are built from,
 * and the puzzles attached to them (custom actions, ordered sequences, riddles to answer).
 */

const TOO_DARK = 'You grope about in the dark, but you cannot make out enough to do that. You need a light.';
const FILLER = new Set(['the', 'a', 'an', 'on', 'at', 'to', 'in', 'into', 'with', 'my', 'using', 'from', 'of', 'up', 'down']);

export function foundFlag(room: RoomDef, f: FeatureDef): string {
  return `found_${room.id}_${f.id}`;
}

export function visibleFeatures(p: Player, room: RoomDef): FeatureDef[] {
  return (room.features ?? []).filter(f => check(f.if, { p }) && (!f.hidden || !!ch.getFlag(p, foundFlag(room, f))));
}

export function featureNames(f: FeatureDef): string[] {
  return [f.name, f.id.replace(/_/g, ' '), ...(f.keywords ?? [])];
}

export function findFeature(p: Player, room: RoomDef, words: string[]): FeatureDef | undefined {
  if (!words.length) return undefined;
  return visibleFeatures(p, room).find(f => matchesWords(words, featureNames(f)));
}

function contentWords(arg: string): string[] {
  return arg.toLowerCase().split(/\s+/).filter(w => w && !FILLER.has(w));
}

function runAction(p: Player, room: RoomDef, f: FeatureDef, a: ActionDef, index: number): void {
  const ctx = { p };
  const onceFlag = `did_${room.id}_${f.id}_${index}`;
  if (a.once && ch.getFlag(p, onceFlag)) { p.send('text', a.done ?? 'You have already done that. Nothing more comes of it.'); return; }
  const coolKey = `feat:${room.id}:${f.id}:${index}`;
  const wait = a.cooldown ? ch.cooldownLeft(p, coolKey) : 0;
  if (wait > 0) { p.send('text', `Not again so soon. (Try in ${fmtDuration(wait)}.)`); return; }
  let held: items.Inst | undefined;
  if (a.item) {
    held = items.isHolding(p.id, a.item);
    if (!held) {
      const have = items.findCarried(p.id, a.item);
      const def = world.items.get(a.item);
      const label = items.refLabel(a.item);
      const need = def ? withArticle(def.name, def.article) : `${article(label)} ${label}`;
      p.send('error', have ? `You need your ${items.bareName(have)} in hand for that.` : `You need ${need} in your hand for that.`);
      return;
    }
  }
  if (a.if && !check(a.if, ctx)) { p.send('text', resolveText(a.else, ctx) || 'Nothing happens.'); return; }
  if (a.check) {
    const res = ch.skillCheck(p, a.check.skill, a.check.difficulty);
    ch.gainSkill(p, a.check.skill, res.success ? 8 : 3, a.check.difficulty);
    if (!res.success) {
      p.send('text', a.check.fail);
      if (a.check.damage) combat.hurtPlayer(p, a.check.damage, null);
      return;
    }
  }
  if (held && a.consume) items.setQty(held, held.qty - 1);
  if (a.once) ch.setFlag(p, onceFlag);
  if (a.cooldown) ch.setCooldown(p, coolKey, a.cooldown);
  apply(a.do, ctx);
  ch.sendVitals(p);
}

/**
 * Try a verb against the features of the room. Returns true if a feature handled it.
 * With `namedOnly`, only a feature (or puzzle step) that the player actually named counts:
 * that is how SHOOT TARGET or SEARCH CANNON reach a feature ahead of the ordinary command.
 */
export function tryFeatureAction(p: Player, verb: string, arg: string, namedOnly = false): boolean {
  const room = world.rooms.get(p.roomId);
  if (!room) return false;
  const words = contentWords(arg);
  const feats = visibleFeatures(p, room);
  const dark = !canSee(p);

  // Ordered sequences: PRESS SUN, PRESS MOON…
  for (const f of feats) {
    const seq = f.sequence;
    if (!seq || seq.verb !== verb) continue;
    // Only the words that name a step matter ("press the sun carving" → "sun").
    const choices = [...seq.steps, ...(seq.decoys ?? [])];
    const stepWords = words.filter(w => choices.some(s => matchesWords([w], [s])));
    const step = stepWords.length ? choices.find(s => matchesWords(stepWords, [s])) : undefined;
    if (!step) continue;
    if (dark) { p.send('error', TOO_DARK); return true; }
    if (ch.getFlag(p, seq.flag)) { p.send('text', 'You have already solved this. Nothing more happens.'); return true; }
    const key = `seq:${room.id}:${f.id}`;
    const at = (p.session[key] as number | undefined) ?? 0;
    if (step === seq.steps[at]) {
      if (at + 1 >= seq.steps.length) {
        delete p.session[key];
        ch.setFlag(p, seq.flag);
        apply(seq.solved, { p });
        toRoom(p.roomId, 'text', `${p.name} has worked something out here.`, p);
      } else {
        p.session[key] = at + 1;
        p.send('text', seq.progress ?? 'Something shifts with a soft click. That felt right.');
      }
    } else {
      p.session[key] = step === seq.steps[0] ? 1 : 0;
      p.send('text', seq.fail);
    }
    return true;
  }

  // Custom actions.
  let best: { f: FeatureDef; a: ActionDef; i: number; score: number } | undefined;
  for (const f of feats) {
    (f.actions ?? []).forEach((a, i) => {
      if (!a.verbs.includes(verb)) return;
      let rest = [...words];
      if (a.arg) {
        const need = a.arg.toLowerCase().split(/\s+/);
        if (!need.every(n => rest.includes(n))) return;
        rest = rest.filter(w => !need.includes(w));
      }
      if (a.item) {
        const held = items.isHolding(p.id, a.item) ?? items.findCarried(p.id, a.item);
        const names = held ? items.matchNames(held) : [items.refLabel(a.item)];
        rest = rest.filter(w => !matchesWords([w], names));
      }
      const named = rest.length > 0 && matchesWords(rest, featureNames(f));
      if (rest.length > 0 && !named) return;
      if (namedOnly && !named) return;
      // Naming the feature counts most; after that, prefer the action whose item is already in hand.
      const score = (named ? 2 : 1) + (a.item && items.isHolding(p.id, a.item) ? 0.5 : 0);
      if (!best || score > best.score) best = { f, a, i, score };
    });
  }
  if (best) {
    if (dark) p.send('error', TOO_DARK);
    else runAction(p, room, best.f, best.a, best.i);
    return true;
  }
  return false;
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\b(a|an|the|it is|is it)\b/g, ' ').replace(/\s+/g, ' ').trim();
}

/** ANSWER <text> for a riddle-lock or inscription puzzle in the room. */
export function tryAnswer(p: Player, arg: string): boolean {
  const room = world.rooms.get(p.roomId);
  if (!room) return false;
  const f = visibleFeatures(p, room).find(x => x.answer && !ch.getFlag(p, x.answer.flag))
    ?? visibleFeatures(p, room).find(x => x.answer);
  if (!f?.answer) return false;
  // A lock, an inscription or a carved riddle has to be seen before it can be answered.
  if (!canSee(p)) { p.send('error', TOO_DARK); return true; }
  if (ch.getFlag(p, f.answer.flag)) { p.send('text', 'You have already answered this.'); return true; }
  const said = normalize(arg);
  if (!said) { p.send('text', 'ANSWER <your answer>'); return true; }
  const ok = f.answer.accept.some(a => { const n = normalize(a); return said === n || said.split(' ').includes(n) || (n.includes(' ') && said.includes(n)); });
  if (!ok) {
    p.send('text', f.answer.wrong);
    toRoom(p.roomId, 'text', `${p.name} speaks an answer aloud. Nothing happens.`, p);
    return true;
  }
  ch.setFlag(p, f.answer.flag);
  apply(f.answer.solved, { p });
  return true;
}

export function featureText(p: Player, f: FeatureDef): string {
  return resolveText(f.desc, { p });
}
