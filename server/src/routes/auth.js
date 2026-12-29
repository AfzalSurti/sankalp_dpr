import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma, audit } from '../db.js';
import {
  authenticate, checkPassword, hashPassword, issueSession, revokeSession,
  requireAdmin, isAdmin, COOKIE, cookieOptions,
} from '../auth.js';
import { addLogin, renamePerson, claimLetters, PeopleError } from '../lib/people.js';

export const router = Router();

// Slow down guessing without locking a real person out of their own account.
const loginLimiter = rateLimit({
  windowMs: 10 * 60_000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many sign-in attempts. Try again in a few minutes.' },
});

const credentials = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

const publicUser = (u) => ({
  id: u.id, email: u.email, name: u.name, role: u.role, mustChangePw: u.mustChangePw,
});

router.post('/login', loginLimiter, async (req, res) => {
  const parsed = credentials.safeParse(req.body ?? {});
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid sign-in' });
  }
  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  // Same answer and roughly the same work whether or not the address exists, so
  // the response cannot be used to find out who has an account.
  const ok = user ? await checkPassword(password, user.passwordHash) : await checkPassword(password, '$2a$12$' + 'x'.repeat(53));
  if (!user || !ok) {
    await audit({ userId: user?.id ?? null, action: 'login.failed', entity: 'User', entityId: user?.id ?? '', detail: { email }, ip: req.ip });
    return res.status(401).json({ error: 'Email or password is incorrect' });
  }
  if (!user.active) return res.status(403).json({ error: 'This account has been disabled' });

  const { token } = await issueSession(user, { userAgent: req.headers['user-agent'] ?? '', ip: req.ip ?? '' });
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await audit({ userId: user.id, action: 'login', entity: 'User', entityId: user.id, ip: req.ip });

  res.cookie(COOKIE, token, cookieOptions());
  return res.json({ user: publicUser(user), token });
});

router.post('/logout', authenticate, async (req, res) => {
  await revokeSession(req.token);
  res.clearCookie(COOKIE, { ...cookieOptions(), maxAge: undefined });
  await audit({ userId: req.user.id, action: 'logout', entity: 'User', entityId: req.user.id, ip: req.ip });
  return res.json({ ok: true });
});

router.get('/me', authenticate, (req, res) => res.json({ user: publicUser(req.user) }));

const passwordChange = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(10, 'Use at least 10 characters'),
});

router.post('/change-password', authenticate, async (req, res) => {
  const parsed = passwordChange.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

  const ok = await checkPassword(parsed.data.currentPassword, req.user.passwordHash);
  if (!ok) return res.status(400).json({ error: 'Your current password is not correct' });

  await prisma.user.update({
    where: { id: req.user.id },
    data: { passwordHash: await hashPassword(parsed.data.newPassword), mustChangePw: false },
  });
  // every other session of this user is dropped, in case one is not theirs
  await prisma.session.updateMany({
    where: { userId: req.user.id, revokedAt: null, NOT: { id: req.sessionId } },
    data: { revokedAt: new Date() },
  });
  await audit({ userId: req.user.id, action: 'password.changed', entity: 'User', entityId: req.user.id, ip: req.ip });
  return res.json({ ok: true, signedOutElsewhere: true });
});

/* ---------------- user administration ---------------- */

router.get('/users', authenticate, requireAdmin, async (_req, res) => {
  const users = await prisma.user.findMany({
    orderBy: [{ role: 'asc' }, { name: 'asc' }],
    select: { id: true, email: true, name: true, role: true, active: true, mustChangePw: true, lastLoginAt: true },
  });
  return res.json({ users });
});

const newUser = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  name: z.string().trim().min(1, 'A name is required'),
  role: z.enum(['ADMIN', 'PMO', 'EMPLOYEE']).default('EMPLOYEE'),
  password: z.string().min(10, 'Use at least 10 characters for the password'),
  mustChangePw: z.boolean().default(true),
});

const fail = (res, e) => {
  if (e instanceof PeopleError) return res.status(e.code).json({ error: e.message });
  if (e?.code === 'P2002') return res.status(409).json({ error: 'Somebody already uses that email address' });
  throw e;
};

router.post('/users', authenticate, requireAdmin, async (req, res) => {
  const parsed = newUser.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  try {
    const user = await addLogin(req.user, parsed.data);
    await audit({ userId: req.user.id, action: 'user.created', entity: 'User', entityId: user.id, detail: { email: user.email, role: user.role }, ip: req.ip });
    return res.status(201).json({ user: publicUser(user), letters: user.letters });
  } catch (e) { return fail(res, e); }
});

const userPatch = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address').optional(),
  name: z.string().trim().min(1).optional(),
  role: z.enum(['ADMIN', 'PMO', 'EMPLOYEE']).optional(),
  active: z.boolean().optional(),
  password: z.string().min(10, 'Use at least 10 characters for the password').optional(),
  // with a new password: must they choose their own at the next sign-in?
  mustChangePw: z.boolean().optional(),
});

router.patch('/users/:id', authenticate, requireAdmin, async (req, res) => {
  const parsed = userPatch.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target) return res.status(404).json({ error: 'No such user' });

  // Never leave the system with nobody who can administer it.
  if (target.role === 'ADMIN' && (parsed.data.role === 'EMPLOYEE' || parsed.data.active === false)) {
    const admins = await prisma.user.count({ where: { role: 'ADMIN', active: true } });
    if (admins <= 1) return res.status(409).json({ error: 'This is the only administrator — promote somebody else first' });
  }

  if (target.id === req.user.id && (parsed.data.active === false || (parsed.data.role && parsed.data.role !== target.role))) {
    return res.status(409).json({ error: 'You cannot switch off or change the role of the login you are signed in with' });
  }

  const { name, password, mustChangePw, ...data } = parsed.data;
  if (data.email && data.email !== target.email && await prisma.user.findUnique({ where: { email: data.email } })) {
    return res.status(409).json({ error: 'Somebody already uses that email address' });
  }
  try {
    // the name is what ties a person to their work, so it changes everywhere
    if (name && name !== target.name) await renamePerson(req.user, target.name, name);
  } catch (e) { return fail(res, e); }
  if (password) {
    data.passwordHash = await hashPassword(password);
    data.mustChangePw = mustChangePw ?? true;
  }
  const user = await prisma.user.update({ where: { id: target.id }, data });
  if (password || data.active === false) {
    await prisma.session.updateMany({
      where: { userId: target.id, revokedAt: null, NOT: { id: req.sessionId } }, data: { revokedAt: new Date() },
    });
  }
  if (data.active) await claimLetters(user);
  await audit({ userId: req.user.id, action: 'user.updated', entity: 'User', entityId: user.id, detail: Object.keys(parsed.data), ip: req.ip });
  return res.json({ user: publicUser(user) });
});

export { isAdmin };
