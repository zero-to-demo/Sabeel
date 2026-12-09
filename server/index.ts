/**
 * Sabeel server: only the AI assistant needs it. Run: `npm start` (from /server).
 * Keys come from server/.env (git-ignored): `node --env-file=.env` is used by the scripts below.
 */
import express from 'express';
import { config } from './config.js';
import { assistantRouter } from './routes/assistant.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1); // Replit/Vercel put the real visitor IP in X-Forwarded-For
  app.disable('x-powered-by');
  app.use(express.json({ limit: '4kb' }));

  // CORS: only the Sabeel web app may call this from a browser.
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    const allowed = config.allowedOrigins.length === 0 || (origin && config.allowedOrigins.includes(origin));
    if (origin && allowed) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') return void res.sendStatus(allowed ? 204 : 403);
    next();
  });

  app.get('/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/assistant', assistantRouter);

  // Bad JSON and anything unexpected: a clean error, never a stack trace.
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = (err as { status?: number })?.status === 400 || err instanceof SyntaxError ? 400 : 500;
    res.status(status).json({ error: status === 400 ? 'bad_request' : 'server_error' });
  });
  return app;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop()!)) {
  createApp().listen(config.port, () => console.log(`Sabeel server on :${config.port}`));
}
