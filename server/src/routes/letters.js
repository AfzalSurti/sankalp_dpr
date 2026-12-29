import { Router } from 'express';
import { z } from 'zod';
import { prisma, audit } from '../db.js';
import { authenticate, requireAdmin } from '../auth.js';
import {
  addLetter, updateLetter, deleteLetter, bulkAddLetters,
  outwardChoices, submitReply, healProject, regenerateNumbers, replanSequences, LetterError,
} from '../lib/letterService.js';
import { resolveReview, displayStatus, replyDeadline } from '../lib/letterRules.js';
import { nextWholeSerial, nextOutwardSequence, outwardSequencesOf } from '../lib/numbering.js';
import { claimLetters } from '../lib/people.js';
import { letterBody, letterPatch, letterInsert, letterSubmission } from '../lib/letterSchemas.js';

export const router = Router();

const fail = (res, e) => {
  if (e instanceof LetterError) return res.status(e.code).json({ error: e.message });
  if (e?.code === 'P2025') return res.status(404).json({ error: 'That letter or register no longer exists — reload the page' });
  if (e?.code === 'P2002') return res.status(409).json({ error: 'That would duplicate a letter already in this register' });
  // eslint-disable-next-line no-console
  console.error(e);
  return res.status(500).json({ error: 'Something went wrong handling that letter' });
};

// the same test as isAwaiting(), as a query
const WAITING = {
  category: { not: 'OUTWARD' },
  OR: [{ actionStatus: 'PENDING' }, { needsReply: true, repliedAt: null }],
};

const withStatus = (l) => ({ ...l, status: displayStatus(l), deadline: replyDeadline(l) });

/* ======================= employee-scoped ======================= */
/* Any signed-in user. The service checks the letter is theirs — the UI
   hiding it is not the control. */

router.get('/my/pending-replies', authenticate, async (req, res) => {
  // a letter referred by typing the name is theirs just the same
  await claimLetters(req.user);
  const letters = await prisma.letterEntry.findMany({
    where: {
      referredToUserId: req.user.id,
      ...WAITING,
    },
    include: {
      letterProject: {
        select: {
          id: true, projectNumber: true, projectCode: true, shortName: true,
          files: { select: { id: true, name: true }, orderBy: { createdAt: 'asc' } },
        },
      },
    },
    orderBy: [{ letterDate: 'desc' }, { sortOrder: 'desc' }],
  });
  return res.json({ letters: letters.map(withStatus) });
});

router.get('/my/letters/:letterId/outward', authenticate, async (req, res) => {
  try { return res.json(await outwardChoices(req.params.letterId, req.user.id)); } catch (e) { return fail(res, e); }
});

router.patch('/my/letters/:letterId/submit', authenticate, async (req, res) => {
  const parsed = letterSubmission.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  try {
    const { letter, reply } = await submitReply(req.params.letterId, req.user, parsed.data);
    await audit({ userId: req.user.id, action: 'letter.submitted', entity: 'LetterEntry', entityId: letter.id, detail: { replyLetterId: reply?.id ?? null }, ip: req.ip });
    return res.json({ letter: withStatus(letter), outwardNumber: reply?.letterNumber ?? null });
  } catch (e) { return fail(res, e); }
});

/* ======================= admin-scoped ======================= */

const admin = [authenticate, requireAdmin];

router.get('/projects', ...admin, async (_req, res) => {
  const projects = await prisma.letterProject.findMany({
    orderBy: [{ projectNumber: 'asc' }],
    include: {
      linkedProject: { select: { id: true, name: true, code: true } },
      _count: { select: { letters: true } },
    },
  });
  return res.json({
    projects: projects.map((p) => ({
      ...p, letterCount: p._count.letters, synced: !!p.linkedProjectId, _count: undefined,
    })),
  });
});

/**
 * Every letter still waiting for a reply, in any register, most urgent first,
 * and the replies sent in that nobody in the office has said OK to yet.
 */
router.get('/pending', ...admin, async (_req, res) => {
  const include = { letterProject: { select: { id: true, projectNumber: true, projectCode: true, shortName: true } } };
  const [letters, submitted] = await Promise.all([
    prisma.letterEntry.findMany({ where: WAITING, include }),
    prisma.letterEntry.findMany({
      where: { replySubmittedAt: { not: null }, replySeenAt: null }, include, orderBy: { replySubmittedAt: 'desc' },
    }),
  ]);
  const replies = await prisma.letterEntry.findMany({
    where: { id: { in: submitted.map((l) => l.replyLetterId).filter(Boolean) } },
    select: { id: true, letterNumber: true, sentTo: true, subject: true },
  });
  return res.json({
    submitted: submitted.map((l) => ({ ...withStatus(l), replyLetter: replies.find((r) => r.id === l.replyLetterId) ?? null })),
    letters: letters.map(withStatus)
      .sort((a, b) => (a.deadline?.daysLeft ?? Infinity) - (b.deadline?.daysLeft ?? Infinity)),
  });
});

router.get('/projects/:id', ...admin, async (req, res) => {
  await healProject(req.params.id).catch(() => {});
  const project = await prisma.letterProject.findUnique({
    where: { id: req.params.id },
    include: {
      linkedProject: { select: { id: true, name: true, code: true } },
      letters: { orderBy: { sortOrder: 'asc' } },
    },
  });
  if (!project) return res.status(404).json({ error: 'No such register' });
  return res.json({
    project: { ...project, letters: undefined, synced: !!project.linkedProjectId },
    letters: project.letters.map(withStatus),
    next: {
      serial: nextWholeSerial(project.letters.map((l) => l.serialLabel)),
      outwardSequence: nextOutwardSequence(outwardSequencesOf(project.letters, project.outwardFormat)),
    },
  });
});

router.get('/projects/:id/letters', ...admin, async (req, res) => {
  await healProject(req.params.id).catch(() => {});
  const letters = await prisma.letterEntry.findMany({
    where: { letterProjectId: req.params.id }, orderBy: { sortOrder: 'asc' },
  });
  return res.json({ letters: letters.map(withStatus) });
});

const projectBody = z.object({
  projectNumber: z.string().trim().min(1, 'Project number is required'),
  projectCode: z.string().trim().min(1, 'Project code is required'),
  shortName: z.string().trim().min(1, 'Short name is required'),
  fullName: z.string().trim().default(''),
  projectCoordinator: z.string().trim().default(''),
  projectEngineer: z.string().trim().default(''),
  outwardFormat: z.string().trim().default(''),
  linkedProjectId: z.string().nullish(),
  createMainProject: z.boolean().optional(),
});

router.post('/projects', ...admin, async (req, res) => {
  const parsed = projectBody.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const { createMainProject, ...data } = parsed.data;

  const clash = await prisma.letterProject.findUnique({
    where: { projectNumber_projectCode: { projectNumber: data.projectNumber, projectCode: data.projectCode } },
  });
  if (clash) return res.status(409).json({ error: `A register already exists for ${data.projectNumber}/${data.projectCode}` });

  let linkedProjectId = data.linkedProjectId || null;
  if (!linkedProjectId && createMainProject) {
    const main = await prisma.project.upsert({
      where: { code: data.projectCode },
      create: { code: data.projectCode, number: data.projectNumber, name: data.shortName },
      update: {},
    });
    linkedProjectId = main.id;
  }

  const project = await prisma.letterProject.create({ data: { ...data, linkedProjectId } });
  await audit({ userId: req.user.id, action: 'letterProject.created', entity: 'LetterProject', entityId: project.id, ip: req.ip });
  return res.status(201).json({ project });
});

/** Start a register from a project that already exists. */
router.post('/projects/import', ...admin, async (req, res) => {
  const body = z.object({
    projectId: z.string().min(1),
    projectNumber: z.string().trim().optional(),
    projectCode: z.string().trim().optional(),
  }).safeParse(req.body ?? {});
  if (!body.success) return res.status(400).json({ error: 'Choose a project to import' });

  const main = await prisma.project.findUnique({ where: { id: body.data.projectId } });
  if (!main) return res.status(404).json({ error: 'No such project' });

  const projectNumber = body.data.projectNumber ?? main.number ?? '';
  const projectCode = body.data.projectCode ?? main.code;
  if (!projectNumber) return res.status(400).json({ error: 'That project has no number — type one in' });

  const clash = await prisma.letterProject.findUnique({
    where: { projectNumber_projectCode: { projectNumber, projectCode } },
  });
  if (clash) return res.status(409).json({ error: 'That project already has a register' });

  const project = await prisma.letterProject.create({
    data: { projectNumber, projectCode, shortName: main.name, fullName: main.name, linkedProjectId: main.id },
  });
  await audit({ userId: req.user.id, action: 'letterProject.imported', entity: 'LetterProject', entityId: project.id, ip: req.ip });
  return res.status(201).json({ project });
});

/** Link a standalone register to a project after the fact. */
router.post('/projects/:id/sync-to-main', ...admin, async (req, res) => {
  const project = await prisma.letterProject.findUnique({ where: { id: req.params.id } });
  if (!project) return res.status(404).json({ error: 'No such register' });
  if (project.linkedProjectId) return res.status(409).json({ error: 'This register is already linked' });

  const main = await prisma.project.upsert({
    where: { code: project.projectCode },
    create: { code: project.projectCode, number: project.projectNumber, name: project.shortName },
    update: {},
  });
  const updated = await prisma.letterProject.update({
    where: { id: project.id }, data: { linkedProjectId: main.id },
  });
  await audit({ userId: req.user.id, action: 'letterProject.synced', entity: 'LetterProject', entityId: project.id, ip: req.ip });
  return res.json({ project: updated, mainProject: main });
});

router.patch('/projects/:id', ...admin, async (req, res) => {
  const parsed = projectBody.partial().safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const before = await prisma.letterProject.findUnique({ where: { id: req.params.id } });
  if (!before) return res.status(404).json({ error: 'No such register' });

  const { createMainProject, ...data } = parsed.data;
  void createMainProject;

  if ((data.projectNumber && data.projectNumber !== before.projectNumber)
    || (data.projectCode && data.projectCode !== before.projectCode)) {
    const clash = await prisma.letterProject.findFirst({
      where: {
        projectNumber: data.projectNumber ?? before.projectNumber,
        projectCode: data.projectCode ?? before.projectCode,
        NOT: { id: before.id },
      },
    });
    if (clash) return res.status(409).json({ error: 'Another register already uses that number and code' });
  }

  const project = await prisma.letterProject.update({ where: { id: before.id }, data });
  // the project it is linked to was named after it, so it follows the rename
  if (project.linkedProjectId && project.shortName !== before.shortName) {
    await prisma.project.updateMany({
      where: { id: project.linkedProjectId, name: before.shortName }, data: { name: project.shortName },
    });
  }

  // A rename must not leave letters printed with a code the project dropped.
  let renumbered = 0;
  if (project.projectNumber !== before.projectNumber
    || project.projectCode !== before.projectCode
    || project.outwardFormat !== before.outwardFormat) {
    renumbered = await regenerateNumbers(project.id, { previous: before });
  }
  await audit({ userId: req.user.id, action: 'letterProject.updated', entity: 'LetterProject', entityId: project.id, detail: { renumbered }, ip: req.ip });
  return res.json({ project, renumbered });
});

router.delete('/projects/:id', ...admin, async (req, res) => {
  const project = await prisma.letterProject.findUnique({
    where: { id: req.params.id }, include: { _count: { select: { letters: true } } },
  });
  if (!project) return res.status(404).json({ error: 'No such register' });
  await prisma.letterProject.delete({ where: { id: project.id } });
  await audit({ userId: req.user.id, action: 'letterProject.deleted', entity: 'LetterProject', entityId: project.id, detail: { letters: project._count.letters }, ip: req.ip });
  return res.json({ ok: true, deletedLetters: project._count.letters });
});

/* ---------------- letters ---------------- */

router.post('/projects/:id/letters', ...admin, async (req, res) => {
  const parsed = letterBody.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  try {
    const letter = await addLetter(req.params.id, parsed.data);
    await audit({ userId: req.user.id, action: 'letter.created', entity: 'LetterEntry', entityId: letter.id, ip: req.ip });
    return res.status(201).json({ letter: withStatus(letter) });
  } catch (e) { return fail(res, e); }
});

router.post('/projects/:id/letters/insert', ...admin, async (req, res) => {
  const body = letterInsert.safeParse(req.body ?? {});
  if (!body.success) return res.status(400).json({ error: body.error.issues[0].message });
  const { afterSerial, ...rest } = body.data;
  try {
    const letter = await addLetter(req.params.id, { category: 'INWARD', ...rest }, { insertAfterSerial: afterSerial });
    await audit({ userId: req.user.id, action: 'letter.inserted', entity: 'LetterEntry', entityId: letter.id, detail: { afterSerial }, ip: req.ip });
    return res.status(201).json({ letter: withStatus(letter) });
  } catch (e) { return fail(res, e); }
});

router.post('/projects/:id/letters/bulk', ...admin, async (req, res) => {
  const body = z.object({ rows: z.array(z.record(z.unknown())).max(5000) }).safeParse(req.body ?? {});
  if (!body.success) return res.status(400).json({ error: 'Send the rows to import' });
  try {
    const result = await bulkAddLetters(req.params.id, body.data.rows);
    await audit({
      userId: req.user.id, action: 'letter.bulkImported', entity: 'LetterProject', entityId: req.params.id,
      detail: { created: result.created.length, failed: result.failed.length }, ip: req.ip,
    });
    return res.json(result);
  } catch (e) { return fail(res, e); }
});

router.patch('/letters/:letterId', ...admin, async (req, res) => {
  const parsed = letterPatch.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  try {
    const letter = await updateLetter(req.params.letterId, { ...parsed.data, markReplied: req.body?.markReplied });
    await audit({ userId: req.user.id, action: 'letter.updated', entity: 'LetterEntry', entityId: req.params.letterId, ip: req.ip });
    return res.json({ letter: withStatus(letter) });
  } catch (e) { return fail(res, e); }
});

router.patch('/letters/:letterId/review', ...admin, async (req, res) => {
  const body = z.object({ approve: z.boolean() }).safeParse(req.body ?? {});
  if (!body.success) return res.status(400).json({ error: 'Say whether this is approved' });
  const letter = await prisma.letterEntry.findUnique({ where: { id: req.params.letterId } });
  const verdict = resolveReview({ letter, approve: body.data.approve });
  if (!verdict.ok) return res.status(verdict.code).json({ error: verdict.error });
  const updated = await prisma.letterEntry.update({ where: { id: letter.id }, data: verdict.data });
  await audit({ userId: req.user.id, action: `letter.${body.data.approve ? 'approved' : 'sentBack'}`, entity: 'LetterEntry', entityId: letter.id, ip: req.ip });
  return res.json({ letter: withStatus(updated) });
});

/** The office has seen the reply that was sent in; it leaves the top of the page. */
router.patch('/letters/:letterId/seen', ...admin, async (req, res) => {
  try {
    const letter = await prisma.letterEntry.update({ where: { id: req.params.letterId }, data: { replySeenAt: new Date() } });
    await audit({ userId: req.user.id, action: 'letter.replySeen', entity: 'LetterEntry', entityId: letter.id, ip: req.ip });
    return res.json({ letter: withStatus(letter) });
  } catch (e) { return fail(res, e); }
});

router.delete('/letters/:letterId', ...admin, async (req, res) => {
  try {
    const letter = await deleteLetter(req.params.letterId);
    await audit({ userId: req.user.id, action: 'letter.deleted', entity: 'LetterEntry', entityId: letter.id, detail: { serialLabel: letter.serialLabel, letterNumber: letter.letterNumber }, ip: req.ip });
    return res.json({ ok: true, deleted: { id: letter.id, serialLabel: letter.serialLabel } });
  } catch (e) { return fail(res, e); }
});

router.post('/projects/:id/replan', ...admin, async (req, res) => {
  try {
    const moved = await replanSequences(req.params.id);
    return res.json({ ok: true, moved });
  } catch (e) { return fail(res, e); }
});

/* ---------------- pickers ---------------- */

router.get('/employees', ...admin, async (_req, res) => {
  const users = await prisma.user.findMany({
    where: { active: true },
    orderBy: { name: 'asc' },
    select: { id: true, name: true, email: true, role: true },
  });
  // names typed under "Other" on any letter, offered again the next time
  const typed = await prisma.letterEntry.findMany({
    where: { referredToUserId: null, referredTo: { not: '' } },
    distinct: ['referredTo'], select: { referredTo: true },
  });
  const seen = new Set(users.map((u) => u.name.trim().toLowerCase()));
  const others = [];
  for (const name of typed.map((r) => r.referredTo.trim()).sort((a, b) => a.localeCompare(b))) {
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    others.push(name);
  }
  return res.json({ employees: users, others });
});

router.get('/main-projects', ...admin, async (_req, res) => {
  const projects = await prisma.project.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, code: true, number: true, name: true },
  });
  return res.json({ projects });
});

/** Recent distinct values, so the register's own history fills the form in. */
router.get('/suggestions', ...admin, async (req, res) => {
  const where = req.query.projectId ? { letterProjectId: String(req.query.projectId) } : {};
  const rows = await prisma.letterEntry.findMany({
    where,
    select: { sentBy: true, sentTo: true, subject: true, ccTo: true, subjectCategory: true },
    orderBy: { updatedAt: 'desc' },
    take: 4000,
  });
  const pick = (field) => {
    const seen = new Map();
    for (const r of rows) {
      const v = String(r[field] ?? '').trim();
      if (!v) continue;
      seen.set(v.toLowerCase(), (seen.get(v.toLowerCase()) ?? { value: v, n: 0 }));
      seen.get(v.toLowerCase()).n += 1;
    }
    return [...seen.values()].sort((a, b) => b.n - a.n).slice(0, 60).map((x) => x.value);
  };
  return res.json({
    sentBy: pick('sentBy'), sentTo: pick('sentTo'), subject: pick('subject'),
    ccTo: pick('ccTo'), subjectCategory: pick('subjectCategory'),
  });
});
