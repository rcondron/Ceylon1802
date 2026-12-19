import db, { hasLegacyStaging } from '../db';
import * as items from './items';
import { MAX_SKILL } from './character';
import type { WearSlot } from './types';
import { world } from './world';

/**
 * Finishes the upgrade of a version-1 database once the world is loaded: the staged rows in
 * `legacy_inventory` / `legacy_skills` (old item and skill keys) become real item instances
 * and skill ranks, and the staging tables are dropped.
 */

const SKILL_RENAMES: Record<string, string> = { dodge_skill: 'dodge' };
const ITEM_RENAMES: Record<string, string> = {};

interface InvRow { character_id: string; item_key: string; quantity: number; equipped: number; equipped_slot: string | null }
interface SkillRow { character_id: string; skill_key: string; level: number; experience: number }

export interface LegacyReport { characters: number; items: number; skills: number; unknownItems: string[]; unknownSkills: string[] }

/** Is there still room to wear one more thing there? (Some places take more than one: two rings, a pack over a satchel.) */
function roomIn(charId: string, slot: WearSlot): boolean {
  return items.wornInSlot(charId, slot).length < items.slotCapacity(slot);
}

function tableExists(name: string): boolean {
  return !!db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(name);
}

export function convertLegacy(): LegacyReport | null {
  if (!hasLegacyStaging()) return null;
  const report: LegacyReport = { characters: 0, items: 0, skills: 0, unknownItems: [], unknownSkills: [] };
  const known = new Set((db.prepare('SELECT id FROM characters').all() as { id: string }[]).map(r => r.id));
  const touched = new Set<string>();

  const run = db.transaction(() => {
    if (tableExists('legacy_skills')) {
      const rows = db.prepare('SELECT * FROM legacy_skills').all() as SkillRow[];
      for (const r of rows) {
        if (!known.has(r.character_id)) continue;
        const id = SKILL_RENAMES[r.skill_key] ?? r.skill_key;
        if (!world.skills.has(id)) { if (!report.unknownSkills.includes(r.skill_key)) report.unknownSkills.push(r.skill_key); continue; }
        const rank = Math.max(0, Math.min(MAX_SKILL, Math.round(r.level)));
        db.prepare(`INSERT INTO character_skills (character_id, skill_id, rank, xp) VALUES (?, ?, ?, 0)
                    ON CONFLICT(character_id, skill_id) DO UPDATE SET rank = MAX(rank, excluded.rank)`).run(r.character_id, id, rank);
        report.skills++;
        touched.add(r.character_id);
      }
      db.exec('DROP TABLE legacy_skills');
    }

    if (tableExists('legacy_inventory')) {
      const rows = db.prepare('SELECT * FROM legacy_inventory ORDER BY character_id, equipped DESC').all() as InvRow[];
      const byChar = new Map<string, InvRow[]>();
      for (const r of rows) {
        if (!known.has(r.character_id)) continue;
        if (!byChar.has(r.character_id)) byChar.set(r.character_id, []);
        (byChar.get(r.character_id) as InvRow[]).push(r);
      }
      for (const [charId, list] of byChar) {
        touched.add(charId);
        const loose: items.Inst[] = [];
        for (const r of list) {
          const defId = ITEM_RENAMES[r.item_key] ?? r.item_key;
          const def = world.items.get(defId);
          if (!def) { if (!report.unknownItems.includes(r.item_key)) report.unknownItems.push(r.item_key); continue; }
          let left = Math.max(1, Math.min(r.quantity, 9999));
          report.items += left;
          // Whatever was worn goes back on, and whatever was in a hand goes back into one, if the place is free.
          if (r.equipped && left > 0) {
            const wasHeld = r.equipped_slot === 'right_hand' || r.equipped_slot === 'left_hand';
            const slot = def.slot && roomIn(charId, def.slot) ? def.slot
              : !def.slot && (def.weapon || wasHeld) ? items.freeHand(charId) : null;
            if (slot && (def.hands !== 2 || items.bothHandsFree(charId))) {
              const state = def.container && def.container.closable !== false ? { ...items.freshState(def, 45), open: true } : items.freshState(def, 45);
              items.createItem(defId, 1, { owner: charId, slot }, state);
              left--;
            }
          }
          const stack = Math.max(1, def.stack ?? 1);
          while (left > 0) {
            const n = Math.min(left, stack);
            loose.push(items.createItem(defId, n, { nowhere: true }, items.freshState(def, 45)));
            left -= n;
          }
        }
        // Everyone needs something to carry things in.
        let bags = items.wornBy(charId).filter(i => i.def.container);
        const sack = world.items.get('canvas_sack');
        if (!bags.length && sack?.slot && sack.container && roomIn(charId, sack.slot)) {
          items.createItem(sack.id, 1, { owner: charId, slot: sack.slot }, { open: true });
          bags = items.wornBy(charId).filter(i => i.def.container);
        }
        const vault = items.vaultOf(charId);
        for (const inst of loose) {
          const bag = bags.find(b => !items.fitError(b, inst));
          items.place(inst, { container: (bag ?? vault).id });
        }
      }
      db.exec('DROP TABLE legacy_inventory');
    }

    for (const id of touched) {
      db.prepare("INSERT OR REPLACE INTO character_flags (character_id, key, value) VALUES (?, 'legacy_note', '1')").run(id);
    }
  });
  run();
  report.characters = touched.size;
  return report;
}
