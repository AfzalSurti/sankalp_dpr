import { Router } from 'express';
import { z } from 'zod';
import { prisma, audit } from '../db.js';
import { authenticate, isAdmin } from '../auth.js';

export const router = Router();

/**
 * The operational DPR application keeps its working documents here — projects,
 * the stage checklist, bills, securities, visits, expenses and so on — one row
 * per key.
 *
 * Each row carries a version. A save states the version it was working from; if
 * the stored row has moved on since, the save is refused and the caller is
 * handed the current document to merge against. That is what stops two people
 * in the office silently overwriting each other, which a plain last-write-wins
 * store would do without anyone noticing.
 */

// Only the keys the application actually owns may be written.
const KEY = /^dpr:v4:[a-z]+$/;

const ALLOWED = new Set([
  'library', 'projects', 'team', 'former', 'profiles', 'assign', 'bills', 'rabills',
  'meetings', 'mpr', 'expenses', 'letters', 'seen', 'reviews',
].map((k) => `dpr:v4:${k}`));

// A document an employee may read. Everything else is the admin's.
const EMPLOYEE_READABLE = new Set([
  'dpr:v4:library', 'dpr:v4:projects', 'dpr:v4:team', 'dpr:v4:former',
  'dpr:v4:profiles', 'dpr:v4:assign', 'dpr:v4:meetings', 'dpr:v4:expenses', 'dpr:v4:seen',
]);

// What an employee is allowed to write back. Their own task progress, visits
// and expenses live inside these documents; the rest is read-only to them.
const EMPLOYEE_WRITABLE = new Set([
  'dpr:v4:assign', 'dpr:v4:meetings', 'dpr:v4:expenses', 'dpr:v4:profiles', 'dpr:v4:seen',
]);

function keyAllowed(key) {
  return KEY.test(key) && ALLOWED.has(key);
}

router.get('/', authenticate, async (req, res) => {
  const rows = await prisma.appState.findMany({
    select: { key: true, data: true, version: true, updatedAt: true },
  });
  const visible = isAdmin(req.user) ? rows : rows.filter((r) => EMPLOYEE_READABLE.has(r.key));
  const out = {};
  for (const r of visible) out[r.key] = { data: r.data, version: r.version, updatedAt: r.updatedAt };
  return res.json({ state: out });
});

router.get('/:key', authenticate, async (req, res) => {
  const { key } = req.params;
  if (!keyAllowed(key)) return res.status(400).json({ error: 'Unknown document' });
  if (!isAdmin(req.user) && !EMPLOYEE_READABLE.has(key)) {
    return res.status(403).json({ error: 'Not available on your account' });
  }
  const row = await prisma.appState.findUnique({ where: { key } });
  if (!row) return res.json({ key, data: null, version: 0 });
  return res.json({ key, data: row.data, version: row.version, updatedAt: row.updatedAt });
});

const putBody = z.object({
  data: z.unknown(),
  version: z.number().int().nonnegative().optional(),
});

router.put('/:key', authenticate, async (req, res) => {
  const { key } = req.params;
  if (!keyAllowed(key)) return res.status(400).json({ error: 'Unknown document' });
  if (!isAdmin(req.user) && !EMPLOYEE_WRITABLE.has(key)) {
    return res.status(403).json({ error: 'Not something your account can change' });
  }
  const parsed = putBody.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: 'A document and its version are required' });
  if (parsed.data.data === undefined) return res.status(400).json({ error: 'A document is required' });

  const current = await prisma.appState.findUnique({ where: { key } });
  const expected = parsed.data.version;

  if (current && expected !== undefined && expected !== current.version) {
    // Somebody else saved while this client was editing. Hand back what is
    // stored so the caller can merge rather than clobber.
    return res.status(409).json({
      error: 'Somebody else saved this while you were working',
      key,
      currentVersion: current.version,
      yourVersion: expected,
      data: current.data,
      updatedAt: current.updatedAt,
    });
  }

  const nextVersion = (current?.version ?? 0) + 1;
  const [saved] = await prisma.$transaction([
    prisma.appState.upsert({
      where: { key },
      create: { key, data: parsed.data.data, version: nextVersion, updatedBy: req.user.id },
      update: { data: parsed.data.data, version: nextVersion, updatedBy: req.user.id },
    }),
    prisma.appStateRevision.create({
      data: { key, version: nextVersion, data: parsed.data.data, updatedBy: req.user.id },
    }),
    // Keep a rolling window of revisions rather than every save for ever.
    prisma.appStateRevision.deleteMany({
      where: { key, version: { lt: nextVersion - 50 } },
    }),
  ]);

  return res.json({ key, version: saved.version, updatedAt: saved.updatedAt });
});

/** A snapshot of everything, for the Setup tab's backup button. */
router.get('/export/all', authenticate, async (req, res) => {
  if (!isAdmin(req.user)) return res.status(403).json({ error: 'Administrator access only' });
  const rows = await prisma.appState.findMany();
  const out = {};
  for (const r of rows) out[r.key] = r.data;
  await audit({ userId: req.user.id, action: 'state.exported', entity: 'AppState', ip: req.ip });
  res.setHeader('Content-Disposition', `attachment; filename="sankalp-backup-${new Date().toISOString().slice(0, 10)}.json"`);
  return res.json({ exportedAt: new Date().toISOString(), state: out });
});

/** The history of one document, so a bad save can be looked at and undone. */
router.get('/:key/revisions', authenticate, async (req, res) => {
  if (!isAdmin(req.user)) return res.status(403).json({ error: 'Administrator access only' });
  const { key } = req.params;
  if (!keyAllowed(key)) return res.status(400).json({ error: 'Unknown document' });
  const rows = await prisma.appStateRevision.findMany({
    where: { key },
    orderBy: { version: 'desc' },
    take: 50,
    select: { id: true, version: true, createdAt: true, updatedBy: true },
  });
  return res.json({ key, revisions: rows });
});

router.post('/:key/restore/:version', authenticate, async (req, res) => {
  if (!isAdmin(req.user)) return res.status(403).json({ error: 'Administrator access only' });
  const { key } = req.params;
  const version = Number(req.params.version);
  if (!keyAllowed(key) || !Number.isInteger(version)) return res.status(400).json({ error: 'Unknown document or version' });

  const revision = await prisma.appStateRevision.findFirst({ where: { key, version } });
  if (!revision) return res.status(404).json({ error: 'No such revision' });

  const current = await prisma.appState.findUnique({ where: { key } });
  const nextVersion = (current?.version ?? 0) + 1;
  await prisma.$transaction([
    prisma.appState.upsert({
      where: { key },
      create: { key, data: revision.data, version: nextVersion, updatedBy: req.user.id },
      update: { data: revision.data, version: nextVersion, updatedBy: req.user.id },
    }),
    prisma.appStateRevision.create({ data: { key, version: nextVersion, data: revision.data, updatedBy: req.user.id } }),
  ]);
  await audit({ userId: req.user.id, action: 'state.restored', entity: 'AppState', entityId: key, detail: { from: version }, ip: req.ip });
  return res.json({ key, version: nextVersion, restoredFrom: version });
});

export { ALLOWED as ALLOWED_STATE_KEYS, EMPLOYEE_READABLE, EMPLOYEE_WRITABLE };
