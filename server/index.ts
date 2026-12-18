import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { ensureAdminPassword, lockSeededAccounts, purgeExpiredSessions } from './auth';
import { bootWorld } from './boot';
import { config } from './config';
import { closeDatabase } from './db';
import { attachGame, shutdownGame, startTicks } from './net';
import { adminRouter } from './routes/admin';
import { apiRouter } from './routes/api';

/** Ceylon 1802 — server entry point: HTTP API, static client and the WebSocket game. */

const report = bootWorld();
if (report.world.errors.length) {
  console.error(`[world] ${report.world.errors.length} problem(s) in the world definitions (listed above). The game will run, but fix them: npm run validate`);
}
ensureAdminPassword();
lockSeededAccounts();
purgeExpiredSessions();

const app = express();
app.disable('x-powered-by');
if (config.trustProxy) app.set('trust proxy', /^\d+$/.test(config.trustProxy) ? Number(config.trustProxy) : config.trustProxy);

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  // Invitation links carry a token in the address: never pass it on to other sites.
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self' ws: wss:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  next();
});
app.use(express.json({ limit: '512kb' }));

// The client is plain files: served from client/public in development, dist/client after a build.
const cwd = process.cwd();
const staticDir = [path.join(cwd, 'client', 'public'), path.join(cwd, 'dist', 'client')].find(d => fs.existsSync(path.join(d, 'index.html')))
  ?? path.join(cwd, 'client', 'public');

app.use('/api/admin', (_req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); }, adminRouter);
app.use('/api', (_req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); }, apiRouter);
app.use('/api', (_req, res) => { res.status(404).json({ error: 'Not found.' }); });

app.get('/admin', (_req, res) => { res.sendFile(path.join(staticDir, 'admin.html')); });
app.get('/invite/:token', (_req, res) => { res.sendFile(path.join(staticDir, 'invite.html')); });
app.use(express.static(staticDir, { maxAge: 0, extensions: ['html'] }));

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  const status = (err as { status?: number; statusCode?: number })?.status ?? (err as { statusCode?: number })?.statusCode ?? 500;
  if (status >= 500) console.error(`[http] ${req.method} ${req.path} failed:`, err);
  if (res.headersSent) return;
  const message = status === 413 ? 'That request is too large.' : status >= 400 && status < 500 ? 'That request could not be read.' : 'Something went wrong on the server.';
  res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
});

const server = http.createServer(app);
attachGame(server);
startTicks();

server.listen(config.port, () => {
  console.log(`Ceylon 1802 is listening on http://localhost:${config.port}  (admin page: /admin)`);
  if (!config.baseUrl) console.log('[config] BASE_URL is not set: invitation links will point at localhost.');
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
