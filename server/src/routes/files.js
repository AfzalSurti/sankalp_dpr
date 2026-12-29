import express, { Router } from 'express';
import { prisma, audit } from '../db.js';
import { authenticate, requireAdmin, isAdmin } from '../auth.js';

/** The RFP and other papers kept with a letter register. */
export const router = Router();

const MAX = 30 * 1024 * 1024;
// by extension, because a browser on an office machine often sends no type
const TYPES = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  zip: 'application/zip',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png',
};
const LISTED = { id: true, letterProjectId: true, name: true, size: true, uploadedBy: true, createdAt: true };

router.get('/projects/:id/files', authenticate, requireAdmin, async (req, res) => {
  const files = await prisma.registerFile.findMany({
    where: { letterProjectId: req.params.id }, select: LISTED, orderBy: { createdAt: 'asc' },
  });
  return res.json({ files });
});

router.post('/projects/:id/files', authenticate, requireAdmin, express.raw({ type: () => true, limit: MAX }), async (req, res) => {
  const name = String(req.query.name ?? '').replace(/[\u0000-\u001f\\/]/g, ' ').trim().slice(0, 200);
  const mime = TYPES[name.split('.').pop().toLowerCase()];
  if (!mime) return res.status(400).json({ error: 'Choose a PDF, Word, Excel, picture or zip file' });
  if (!Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'That file is empty' });
  const project = await prisma.letterProject.findUnique({ where: { id: req.params.id }, select: { id: true } });
  if (!project) return res.status(404).json({ error: 'No such register' });

  const file = await prisma.registerFile.create({
    data: { letterProjectId: project.id, name, mime, size: req.body.length, data: req.body, uploadedBy: req.user.name },
    select: LISTED,
  });
  await audit({ userId: req.user.id, action: 'file.added', entity: 'RegisterFile', entityId: file.id, detail: { name }, ip: req.ip });
  return res.status(201).json({ file });
});

/** The office, and anybody a letter of this register has been referred to. */
router.get('/files/:id', authenticate, async (req, res) => {
  const listed = await prisma.registerFile.findUnique({ where: { id: req.params.id }, select: LISTED });
  if (!listed) return res.status(404).json({ error: 'No such file' });
  if (!isAdmin(req.user)) {
    const theirs = await prisma.letterEntry.findFirst({
      where: { letterProjectId: listed.letterProjectId, referredToUserId: req.user.id }, select: { id: true },
    });
    if (!theirs) return res.status(403).json({ error: 'Not available on your account' });
  }
  const file = await prisma.registerFile.findUnique({ where: { id: listed.id } });
  res.setHeader('Content-Type', file.mime);
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Disposition',
    `${file.mime === 'application/pdf' ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(file.name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`);
  return res.end(Buffer.from(file.data));
});

router.delete('/files/:id', authenticate, requireAdmin, async (req, res) => {
  const { count } = await prisma.registerFile.deleteMany({ where: { id: req.params.id } });
  if (!count) return res.status(404).json({ error: 'No such file' });
  await audit({ userId: req.user.id, action: 'file.deleted', entity: 'RegisterFile', entityId: req.params.id, ip: req.ip });
  return res.json({ ok: true });
});
