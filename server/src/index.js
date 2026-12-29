import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

import { prisma } from './db.js';
import { router as authRoutes } from './routes/auth.js';
import { router as stateRoutes } from './routes/state.js';
import { router as letterRoutes } from './routes/letters.js';
import { router as peopleRoutes } from './routes/people.js';
import { router as fileRoutes } from './routes/files.js';
import { catchAsync, wrapHandler } from './lib/catchAsync.js';

// A stray rejection must be logged, not take the API down for everyone.
process.on('unhandledRejection', (reason) => {
  console.error('unhandled rejection:', reason);
});

const here = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 4000);

app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(express.json({ limit: '25mb' }));
app.use(cookieParser());

const origins = (process.env.CORS_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
app.use(cors({ origin: origins.length ? origins : true, credentials: true }));

app.use('/api', rateLimit({ windowMs: 60_000, max: 600, standardHeaders: true, legacyHeaders: false }));

app.get('/api/health', wrapHandler(async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.json({ ok: true, service: 'sankalp-dpr', time: new Date().toISOString() });
  } catch {
    return res.status(503).json({ ok: false, error: 'database unavailable' });
  }
}));

app.use('/api/auth', catchAsync(authRoutes));
app.use('/api/state', catchAsync(stateRoutes));
app.use('/api/people', catchAsync(peopleRoutes));
app.use('/api/letter-numbering', catchAsync(letterRoutes));
app.use('/api/letter-numbering', catchAsync(fileRoutes));

// The built front end is served from the same origin, so the session cookie
// needs no cross-site handling.
const webRoot = path.resolve(here, '../../web/dist');
if (fs.existsSync(webRoot)) {
  app.use(express.static(webRoot, { maxAge: '1h', index: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(webRoot, 'index.html'));
  });
}

app.use('/api', (_req, res) => res.status(404).json({ error: 'No such endpoint' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'That is too large to save' });
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'The request could not be read' });
  console.error(`${req.method} ${req.originalUrl}:`, err);
  if (res.headersSent) return undefined;
  return res.status(500).json({ error: 'Something went wrong on the server — try again, and tell the administrator if it keeps happening' });
});

const server = app.listen(PORT, () => console.log(`sankalp-dpr api on :${PORT}`));

for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => {
    server.close(async () => { await prisma.$disconnect(); process.exit(0); });
  });
}
