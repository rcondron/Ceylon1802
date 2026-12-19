import { ensureAdminPassword, lockSeededAccounts } from './auth';
import { bootWorld } from './boot';
import { closeDatabase } from './db';

/**
 * Prepare the database: create or upgrade the tables, check the world, and make sure the admin
 * page has a password. Safe to run at any time — it never deletes accounts, characters or items.
 *
 *   npm run seed                     first-time setup (prints the keeper password once)
 *   npm run seed -- --reset-admin    replace the keeper password (from ADMIN_PASSWORD, or a new random one)
 */

const resetAdmin = process.argv.includes('--reset-admin');

const report = bootWorld();
ensureAdminPassword(resetAdmin);
lockSeededAccounts();

const { errors, warnings } = report.world;
if (errors.length) console.error(`\n${errors.length} problem(s) found in the world definitions. Run "npm run validate" for the full list.`);
else console.log(`\nThe world is in order${warnings.length ? ` (${warnings.length} minor warning(s); "npm run validate" lists them)` : ''}. Start the game with: npm start`);

closeDatabase();
process.exit(errors.length ? 1 : 0);
