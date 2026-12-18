/**
 * Check the built-in world content for mistakes: dangling references, unreachable rooms,
 * one-way exits, malformed definitions. Uses a throw-away in-memory database, so it never
 * touches the live one (and admin-page overrides are not included).
 *
 *   npm run validate            errors and a summary
 *   npm run validate -- --all   also list every warning
 */
process.env.DB_PATH = ':memory:';

/* eslint-disable @typescript-eslint/no-var-requires */
const { initDatabase, closeDatabase } = require('../db') as typeof import('../db');
const { loadWorld, world, builtinDef } = require('../engine/world') as typeof import('../engine/world');
const { shapeProblems } = require('../engine/shape') as typeof import('../engine/shape');
const { PACK_KINDS } = require('../engine/types') as typeof import('../engine/types');
const { allCommands } = require('../engine/commands') as typeof import('../engine/commands');
/* eslint-enable @typescript-eslint/no-var-requires */

initDatabase();
const report = loadWorld();
const showAll = process.argv.includes('--all');

// The compiler checks built-in content, but a cast can hide a malformed definition.
for (const kind of PACK_KINDS) {
  for (const def of (world[kind] as Map<string, unknown>).values()) {
    const id = (def as { id: string }).id;
    if (builtinDef(kind, id) === undefined) continue;
    for (const p of shapeProblems(kind, def)) report.errors.push(`${kind} ${id}: ${p}`);
  }
}

console.log('Ceylon 1802 — world check\n');
const c = report.counts;
console.log(PACK_KINDS.map(k => `${String(c[k] ?? 0).padStart(5)}  ${k}`).join('\n'));
console.log(`${String(allCommands().length).padStart(5)}  commands\n`);

if (report.warnings.length) {
  console.log(`${report.warnings.length} warning(s)${showAll ? ':' : ' (run with --all to list them)'}`);
  if (showAll) for (const w of report.warnings) console.log(`  - ${w}`);
}
if (report.errors.length) {
  console.error(`\n${report.errors.length} ERROR(S):`);
  for (const e of report.errors) console.error(`  ✗ ${e}`);
} else {
  console.log('\nNo errors.');
}

closeDatabase();
process.exit(report.errors.length ? 1 : 0);
