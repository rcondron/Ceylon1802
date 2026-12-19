import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { config } from './config';
import { adminRouter } from './routes/admin';
import { apiRouter } from './routes/api';

/** The HTTP side of the game: security headers, the JSON API, the keeper API and the static client. */
export function createApp(): Express {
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
  // An invitation opens the same page however its link is written: /join/<code>, /join?code=<code>,
  // or the /invite/<code> of links sent out by earlier versions.
  app.get(['/join', '/join/:code', '/invite/:code'], (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    res.sendFile(path.join(staticDir, 'join.html'));
  });
  app.use(express.static(staticDir, { maxAge: 0, extensions: ['html'] }));

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    const status = (err as { status?: number; statusCode?: number })?.status ?? (err as { statusCode?: number })?.statusCode ?? 500;
    // An invitation's code is as good as the invitation itself, so it is kept out of the log.
    if (status >= 500) console.error(`[http] ${req.method} ${req.path.replace(/\/(invite|join)\/[^/]+/g, '/$1/…')} failed:`, err);
    if (res.headersSent) return;
    const message = status === 413 ? 'That request is too large.' : status >= 400 && status < 500 ? 'That request could not be read.' : 'Something went wrong on the server.';
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
  });

  return app;
}
