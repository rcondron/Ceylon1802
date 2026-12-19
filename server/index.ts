import http from 'http';
import { createApp } from './app';
import { ensureAdminPassword, lockSeededAccounts, purgeExpiredSessions } from './auth';
import { bootWorld } from './boot';
import { config } from './config';
import { closeDatabase } from './db';
import { attachGame, shutdownGame, startTicks } from './net';

/** Ceylon 1802 — server entry point: HTTP API, static client and the WebSocket game. */

const report = bootWorld();
if (report.world.errors.length) {
  console.error(`[world] ${report.world.errors.length} problem(s) in the world definitions (listed above). The game will run, but fix them: npm run validate`);
}
ensureAdminPassword();
lockSeededAccounts();
purgeExpiredSessions();

const server = http.createServer(createApp());
attachGame(server);
startTicks();

server.listen(config.port, () => {
  console.log(`Ceylon 1802 is listening on http://localhost:${config.port}  (admin page: /admin)`);
  if (!config.baseUrl) console.log('[config] BASE_URL is not set: invitation links will use whatever address each player reaches the game by.');
  console.log(config.openRegistration
    ? '[config] Registration is open to anyone (OPEN_REGISTRATION=1).'
    : `[config] New accounts are by invitation only${config.inviteLimit > 0 ? `; each player may have ${config.inviteLimit} link(s) waiting` : '; only keepers may invite (INVITE_LIMIT=0)'}. The first invitation comes from the admin page.`);
});

let closing = false;
function shutdown(signal: string): void {
  if (closing) return;
  closing = true;
  console.log(`\n${signal} received — saving the world and shutting down.`);
  try { shutdownGame(); } catch (e) { console.error('[shutdown]', e); }
  server.close(() => {
    try { closeDatabase(); } catch (e) { console.error('[shutdown]', e); }
    process.exit(0);
  });
  // Do not hang on a connection that will not close.
  setTimeout(() => {
    try { closeDatabase(); } catch { /* already closed */ }
    process.exit(0);
  }, 4000).unref();
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', reason => { console.error('[unhandled rejection]', reason); });
