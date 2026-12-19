import { initDatabase } from './db';
import { initClock } from './engine/clock';
import { resetWorldFlagCache } from './engine/cond';
import * as events from './engine/events';
import * as items from './engine/items';
import { convertLegacy } from './engine/legacy';
import * as npcs from './engine/npcs';
import { reloadStructures } from './engine/vocations';
import { loadWorld, type WorldReport } from './engine/world';

export interface BootReport {
  world: WorldReport;
  items: { loaded: number; skipped: number };
}

/**
 * Bring the game world up: database, definitions, item instances, clock, NPC positions, events.
 * Safe to call again (the admin page does, after editing definitions).
 */
export function bootWorld(quiet = false): BootReport {
  initDatabase();
  const report = loadWorld();
  const log = (line: string): void => { if (!quiet) console.log(line); };

  for (const w of report.warnings.slice(0, 20)) log(`[world] warning: ${w}`);
  if (report.warnings.length > 20) log(`[world] ...and ${report.warnings.length - 20} more warnings (npm run validate lists them all).`);
  for (const e of report.errors) console.error(`[world] ERROR: ${e}`);

  initClock();
  resetWorldFlagCache();
  const loaded = items.loadItems();
  const legacy = convertLegacy();
  if (legacy) {
    log(`[legacy] Converted ${legacy.items} carried item(s) and ${legacy.skills} skill(s) for ${legacy.characters} character(s).`);
    if (legacy.unknownItems.length) log(`[legacy] Item keys with no modern equivalent were dropped: ${legacy.unknownItems.join(', ')}`);
    if (legacy.unknownSkills.length) log(`[legacy] Skill keys with no modern equivalent were dropped: ${legacy.unknownSkills.join(', ')}`);
  }
  items.syncFixtures();
  items.upkeepItems();
  reloadStructures();
  npcs.initNpcs();
  events.loadEvents();

  const c = report.counts;
  log(`[world] ${c.regions ?? 0} regions, ${c.rooms ?? 0} rooms, ${c.npcs ?? 0} people, ${c.creatures ?? 0} creatures, ${c.items ?? 0} items, `
    + `${c.quests ?? 0} quests, ${c.recipes ?? 0} recipes; ${loaded.loaded} item instances${loaded.skipped ? ` (${loaded.skipped} of unknown kind left untouched)` : ''}.`);
  return { world: report, items: loaded };
}

/**
 * Re-read the definitions (after an admin edit) without disturbing anyone who is playing:
 * item instances, characters and running events stay as they are.
 */
export function reloadDefinitions(): WorldReport {
  const report = loadWorld();
  items.refreshDefs();
  items.syncFixtures();
  npcs.initNpcs();
  events.loadEvents();
  return report;
}
