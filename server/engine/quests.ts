import * as ch from './character';
import { check, fillText, resolveText } from './cond';
import * as items from './items';
import { npcLocation } from './npcs';
import type { Player, QuestState } from './state';
import { fmtDuration, listJoin, money } from './text';
import type { Id, ObjectiveDef, QuestDef } from './types';
import { world } from './world';

/** Quest tracking: offering, progress from game events, turn-in and rewards. */

export function isDone(p: Player, questId: Id): boolean {
  const q = p.quests.get(questId);
  return !!q && (q.status === 'done' || q.times > 0);
}

/** Is this objective open to work on yet (its `after` objective, if any, is complete)? */
export function unlocked(p: Player, quest: QuestDef, obj: ObjectiveDef): boolean {
  if (!obj.after) return true;
  const prev = quest.objectives.find(o => o.id === obj.after);
  return !prev || objectiveStatus(p, quest, prev).done;
}

export function objectiveStatus(p: Player, quest: QuestDef, obj: ObjectiveDef): { have: number; need: number; done: boolean } {
  const state = p.quests.get(quest.id);
  const need = obj.qty ?? 1;
  let have = state?.progress[obj.id] ?? 0;
  if (obj.type === 'have') have = items.countCarried(p.id, obj.target);
  else if (obj.type === 'skill') have = ch.baseSkill(p, obj.target);
  // Something already in the journal does not have to be found a second time.
  else if (obj.type === 'discover' && p.journal.has(obj.target)) have = need;
  have = Math.min(have, need);
  return { have, need, done: have >= need };
}

/** Is this objective the one to work on now: its quest in hand, its `after` step complete, itself unfinished? */
export function objectiveOpen(p: Player, questId: Id, objectiveId: string): boolean {
  const quest = world.quests.get(questId);
  const state = p.quests.get(questId);
  if (!quest || !state || state.status !== 'active') return false;
  const o = quest.objectives.find(x => x.id === objectiveId);
  return !!o && unlocked(p, quest, o) && !objectiveStatus(p, quest, o).done;
}

/** Has this objective been completed, in a quest still in hand or already finished? */
export function objectiveDone(p: Player, questId: Id, objectiveId: string): boolean {
  const quest = world.quests.get(questId);
  const state = p.quests.get(questId);
  if (!quest || !state) return false;
  if (state.status !== 'active') return isDone(p, questId);
  const o = quest.objectives.find(x => x.id === objectiveId);
  return !!o && objectiveStatus(p, quest, o).done;
}

export function isReady(p: Player, questId: Id): boolean {
  const quest = world.quests.get(questId);
  const state = p.quests.get(questId);
  if (!quest || !state || state.status !== 'active') return false;
  return quest.objectives.every(o => objectiveStatus(p, quest, o).done);
}

/** Can this quest be offered to the player right now? */
export function canOffer(p: Player, quest: QuestDef): boolean {
  const state = p.quests.get(quest.id);
  if (state?.status === 'active') return false;
  if (state && state.times > 0) {
    if (!quest.repeat) return false;
    if (Date.now() - (state.completedAt ?? 0) < quest.repeat * 1000) return false;
  }
  if (p.level < quest.level - 3) return false;
  return check(quest.if, { p, npcId: quest.giver });
}

/** Asked for work when there is none to give: say why, so that nobody is left guessing. */
export function noWorkNote(p: Player, npcId: Id, name: string): string {
  const all = world.questsByGiver.get(npcId) ?? [];
  const times = (q: QuestDef) => p.quests.get(q.id)?.times ?? 0;
  const active = all.filter(q => p.quests.get(q.id)?.status === 'active');
  if (active.length) return `${name} has already given you ${listJoin(active.map(q => `**${q.name}**`))}. (QUEST <name> shows how it stands.)`;
  const resting = all
    .filter(q => q.repeat && times(q) > 0)
    .map(q => ({ q, left: (q.repeat ?? 0) * 1000 - (Date.now() - (p.quests.get(q.id)?.completedAt ?? 0)) }))
    .filter(x => x.left > 0)
    .sort((a, b) => a.left - b.left)[0];
  if (resting) return `${name} has nothing more for you just now. **${resting.q.name}** will be wanted again in about ${fmtDuration(Math.ceil(resting.left / 1000))}.`;
  const later = all.filter(q => times(q) === 0 && p.level < q.level - 3).sort((a, b) => a.level - b.level)[0];
  if (later) return `${name} looks you over, and keeps the matter back: there is work here, but not yet for somebody of your experience. (Come back at about level ${later.level - 3}.)`;
  if (all.some(q => times(q) === 0)) return `${name} has no work for you just now. (That may change with what you do elsewhere.)`;
  return `${name} has no work to offer you.`;
}

export function availableFrom(p: Player, npcId: Id): QuestDef[] {
  return (world.questsByGiver.get(npcId) ?? []).filter(q => canOffer(p, q));
}
export function readyFor(p: Player, npcId: Id): QuestDef[] {
  return (world.questsByTurnIn.get(npcId) ?? []).filter(q => isReady(p, q.id));
}
export function activeWith(p: Player, npcId: Id): QuestDef[] {
  return (world.questsByTurnIn.get(npcId) ?? []).filter(q => p.quests.get(q.id)?.status === 'active');
}

function objectiveLine(p: Player, quest: QuestDef, o: ObjectiveDef): string {
  const s = objectiveStatus(p, quest, o);
  const count = s.need > 1 ? ` (${s.have}/${s.need})` : '';
  return `${s.done ? '[x]' : '[ ]'} ${o.text}${count}`;
}

export function startQuest(p: Player, questId: Id): boolean {
  const quest = world.quests.get(questId);
  if (!quest) return false;
  const prev = p.quests.get(questId);
  if (prev?.status === 'active') return false;
  if (prev && prev.times > 0 && !quest.repeat) return false;
  const state: QuestState = { status: 'active', progress: {}, startedAt: Date.now(), completedAt: prev?.completedAt ?? null, times: prev?.times ?? 0 };
  p.quests.set(questId, state);
  ch.saveQuest(p, questId);
  const lines = quest.objectives.filter(o => unlocked(p, quest, o)).map(o => `  ${objectiveLine(p, quest, o)}`);
  p.send('quest', `**New quest: ${quest.name}**\n${quest.desc}\n${lines.join('\n')}`);
  // Whatever the giver lends or entrusts is handed over once only, however often the quest is taken up.
  if (quest.grant?.length && !ch.getFlag(p, `granted_${questId}`)) {
    ch.setFlag(p, `granted_${questId}`);
    const got: string[] = [];
    for (const [id, qty] of quest.grant) {
      const def = world.items.get(id);
      if (!def) continue;
      // Nobody is lent a second line or a second knife when they are carrying one already. (Several
      // of a thing are materials for the work, not a tool on loan, and are always handed over.)
      if (qty === 1 && (def.stack ?? 1) <= 1 && def.tool?.length && items.countCarried(p.id, id) > 0) continue;
      const res = items.giveItem(ch.receiver(p), id, qty, items.freshState(def, 50));
      const where = res.ground ? (res.hand + res.stowed ? ' (some at your feet)' : ' (at your feet)') : res.stowed ? (res.hand ? ' (the rest stowed)' : ' (stowed)') : '';
      got.push((res.inst ? items.nameOf(res.inst, { qty }) : def.name) + where);
    }
    if (got.length) p.send('loot', `You are given ${listJoin(got)}.`);
  }
  maybeAutoComplete(p, quest);
  return true;
}

export function abandonQuest(p: Player, questId: Id): boolean {
  const state = p.quests.get(questId);
  if (!state || state.status !== 'active') return false;
  // The main story of a country leaves marks that cannot be unmade, so it cannot be dropped half-way and begun again.
  if (world.quests.get(questId)?.category === 'main') return false;
  if (state.times > 0) { state.status = 'done'; } else { p.quests.delete(questId); }
  ch.saveQuest(p, questId);
  return true;
}

function matchesTarget(target: string, id: string, tags?: string[]): boolean {
  if (target.startsWith('tag:')) return (tags ?? []).includes(target.slice(4));
  return target === id;
}

export interface QuestEventExtra { tags?: string[]; topic?: string; npc?: Id }

/**
 * Report something the player did. Every active quest with a matching objective advances.
 * Types `have` and `skill` are computed on demand, so reporting them only triggers a completion check.
 */
export function questEvent(p: Player, type: ObjectiveDef['type'], id: string, qty = 1, extra: QuestEventExtra = {}): void {
  for (const [questId, state] of p.quests) {
    if (state.status !== 'active') continue;
    const quest = world.quests.get(questId);
    if (!quest) continue;
    let changed = false;
    for (const o of quest.objectives) {
      if (o.type !== type || !unlocked(p, quest, o)) continue;
      if (type === 'have' || type === 'skill') { changed = changed || matchesTarget(o.target, id, extra.tags); continue; }
      if (!matchesTarget(o.target, id, extra.tags)) continue;
      if (o.type === 'talk' && o.topic && o.topic !== extra.topic) continue;
      if (o.type === 'deliver' && o.to && o.to !== extra.npc) continue;
      const need = o.qty ?? 1;
      const before = state.progress[o.id] ?? 0;
      if (before >= need) continue;
      state.progress[o.id] = Math.min(need, before + qty);
      changed = true;
      p.send('quest', `*${quest.name}: ${o.text}${need > 1 ? ` (${state.progress[o.id]}/${need})` : ''}${state.progress[o.id] >= need ? ' — done' : ''}*`);
      // Reveal follow-on objectives.
      if (state.progress[o.id] >= need) {
        if (o.done) p.send('text', o.done);
        for (const next of quest.objectives) {
          if (next.after === o.id) p.send('quest', `*${quest.name}: next — ${next.text}*`);
        }
      }
    }
    if (changed) {
      ch.saveQuest(p, questId);
      if (isReady(p, questId) && !maybeAutoComplete(p, quest) && type !== 'have') {
        announceReady(p, quest);
      }
    }
  }
}

/** Advance a custom ("flag") objective directly. */
export function advanceObjective(p: Player, questId: Id, objectiveId: string, by = 1): void {
  const quest = world.quests.get(questId);
  const state = p.quests.get(questId);
  if (!quest || !state || state.status !== 'active') return;
  const o = quest.objectives.find(x => x.id === objectiveId);
  if (!o || !unlocked(p, quest, o)) return;
  const need = o.qty ?? 1;
  const before = state.progress[o.id] ?? 0;
  if (before >= need) return;
  state.progress[o.id] = Math.min(need, before + by);
  ch.saveQuest(p, questId);
  p.send('quest', `*${quest.name}: ${o.text}${need > 1 ? ` (${state.progress[o.id]}/${need})` : ''}${state.progress[o.id] >= need ? ' — done' : ''}*`);
  if (state.progress[o.id] >= need) {
    if (o.done) p.send('text', o.done);
    for (const next of quest.objectives) if (next.after === o.id) p.send('quest', `*${quest.name}: next — ${next.text}*`);
  }
  if (isReady(p, questId) && !maybeAutoComplete(p, quest)) {
    announceReady(p, quest);
  }
}

/** Everything asked has been done: say who is waiting to hear of it. */
function announceReady(p: Player, quest: QuestDef): void {
  const npc = world.npcs.get(quest.turnIn ?? quest.giver ?? '');
  if (!npc) { p.send('quest', `**${quest.name}** — all done.`); return; }
  const known = p.npc.get(npc.id)?.met;
  const who = known ? npc.name : (npc.short ?? npc.name).replace(/^an? /, 'the ');
  const here = npcLocation(npc.id) === p.roomId;
  p.send('quest', `**${quest.name}** — all done. ${here ? `Speak to ${who}.` : `Return to ${who}.`}`);
}

/** Quests with nobody to report to finish themselves. */
function maybeAutoComplete(p: Player, quest: QuestDef): boolean {
  if (quest.turnIn || quest.giver) return false;
  if (!isReady(p, quest.id)) return false;
  // With nobody to say how it ended, the ending is told plainly.
  const ending = fillText(resolveText(quest.complete, { p }), { p });
  if (!completeQuest(p, quest)) return false;
  if (ending) p.send('quest', `*${ending}*`);
  return true;
}

/** Finish a quest: take hand-in items, pay rewards. `choice` is the chosen reward item, when the quest offers a choice. */
export function completeQuest(p: Player, quest: QuestDef, choice?: Id): boolean {
  const state = p.quests.get(quest.id);
  if (!state || state.status !== 'active' || !isReady(p, quest.id)) return false;
  for (const o of quest.objectives) {
    if (o.type === 'have' && !o.keep) items.consumeCarried(p.id, o.target, o.qty ?? 1);
  }
  state.status = 'done';
  state.completedAt = Date.now();
  state.times += 1;
  ch.saveQuest(p, quest.id);

  const r = quest.rewards;
  const got: string[] = [];
  if (r.coins) { ch.addCoins(p, r.coins); got.push(money(r.coins)); }
  const grant = (id: Id, qty: number) => {
    const def = world.items.get(id);
    if (!def) return;
    // A reward is put away if there is anywhere to put it: hands are for what you are doing next.
    const res = items.giveItem(ch.receiver(p), id, qty, items.freshState(def, 60), true);
    const where = res.ground ? (res.hand + res.stowed ? ' (some at your feet)' : ' (at your feet)') : res.stowed ? (res.hand ? ' (some in hand)' : '') : ' (in hand)';
    got.push((res.inst ? items.nameOf(res.inst, { qty }) : def.name) + where);
  };
  for (const [id, qty] of r.items ?? []) grant(id, qty);
  if (choice && (r.choice ?? []).includes(choice)) grant(choice, 1);
  p.send('quest', `**Quest complete: ${quest.name}**${got.length ? `\nYou receive ${listJoin(got)}.` : ''}`);
  if (r.xp) ch.gainXp(p, r.xp);
  for (const [skill, xp] of r.skillXp ?? []) ch.gainSkill(p, skill, xp);
  for (const [faction, n] of r.rep ?? []) ch.changeRep(p, faction, n);
  for (const recipe of r.recipes ?? []) ch.learnRecipe(p, recipe);
  if (r.title) ch.addTitle(p, r.title);
  if (r.flag) ch.setFlag(p, r.flag);
  ch.bump(p, 'quests');
  ch.savePlayer(p);
  if (quest.category === 'main') ch.logDeed('quest', `${p.name} completed "${quest.name}".`);
  return true;
}

/** The quest journal. */
export function journalText(p: Player): string {
  const active: string[] = [];
  let done = 0;
  for (const [id, state] of p.quests) {
    const quest = world.quests.get(id);
    if (!quest) continue;
    if (state.status !== 'active') { if (state.times > 0) done++; continue; }
    const lines = quest.objectives.filter(o => unlocked(p, quest, o)).map(o => `    ${objectiveLine(p, quest, o)}`);
    const npc = world.npcs.get(quest.turnIn ?? quest.giver ?? '');
    const ready = isReady(p, id) ? (npc ? ` — *return to ${npc.name}*` : '') : '';
    active.push(`  **${quest.name}** (level ${quest.level})${ready}\n${lines.join('\n')}`);
  }
  if (!active.length) return `You have no quests in hand. Talk to people — most of Ceylon wants something done.\nQuests completed: ${done}.`;
  return `**Your quests**\n${active.join('\n')}\nQuests completed: ${done}.   (QUEST <name> for details, ABANDON <name> to give one up.)`;
}

export function findQuestByName(p: Player, text: string, pool?: QuestDef[]): QuestDef | undefined {
  const q = text.trim().toLowerCase();
  const list = pool ?? [...p.quests.keys()].map(id => world.quests.get(id)).filter((x): x is QuestDef => !!x);
  if (!q) return list[0];
  return list.find(x => x.name.toLowerCase() === q) ?? list.find(x => x.name.toLowerCase().includes(q)) ?? list.find(x => x.id.includes(q.replace(/\s+/g, '_')));
}

export function questDetail(p: Player, quest: QuestDef): string {
  const state = p.quests.get(quest.id);
  const lines = quest.objectives.filter(o => unlocked(p, quest, o)).map(o => `  ${objectiveLine(p, quest, o)}`);
  const r = quest.rewards;
  const rewards: string[] = [];
  if (r.xp) rewards.push(`${r.xp} experience`);
  if (r.coins) rewards.push(money(r.coins));
  for (const [id, qty] of r.items ?? []) rewards.push(`${qty > 1 ? `${qty} × ` : ''}${world.items.get(id)?.name ?? id}`);
  if (r.choice?.length) rewards.push(`a choice of ${listJoin(r.choice.map(id => world.items.get(id)?.name ?? id), 'or')}`);
  if (r.title) rewards.push(`the title "${r.title}"`);
  const giver = world.npcs.get(quest.giver ?? '');
  return `**${quest.name}** (level ${quest.level}${giver ? `, from ${giver.name}` : ''})\n${quest.desc}\n${state?.status === 'active' ? lines.join('\n') + '\n' : ''}Reward: ${rewards.length ? listJoin(rewards) : 'gratitude'}.`;
}
