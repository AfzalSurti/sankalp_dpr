import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from './db.js';

const SECRET = process.env.JWT_SECRET;
if (!SECRET || SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to at least 32 characters — see .env.example');
}
const TTL_DAYS = Number(process.env.SESSION_DAYS || 30);
export const COOKIE = 'sankalp_session';

export const hashPassword = (plain) => bcrypt.hash(plain, 12);
export const checkPassword = (plain, hash) => bcrypt.compare(plain, hash);
const digest = (token) => crypto.createHash('sha256').update(token).digest('hex');

export async function issueSession(user, { userAgent = '', ip = '' } = {}) {
  const expiresAt = new Date(Date.now() + TTL_DAYS * 86400_000);
  const token = jwt.sign({ sub: user.id, role: user.role }, SECRET, { expiresIn: `${TTL_DAYS}d` });
  await prisma.session.create({
    data: { userId: user.id, tokenHash: digest(token), userAgent: userAgent.slice(0, 300), ip, expiresAt },
  });
  return { token, expiresAt };
}

export async function revokeSession(token) {
  if (!token) return;
  await prisma.session.updateMany({ where: { tokenHash: digest(token) }, data: { revokedAt: new Date() } });
}

/**
 * A request is authenticated only when the token verifies *and* its session row
 * is still live — so signing out, or disabling an account, takes effect at once
 * rather than whenever the token happens to expire.
 */
export async function authenticate(req, res, next) {
  const bearer = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const token = req.cookies?.[COOKIE] || bearer;
  if (!token) return res.status(401).json({ error: 'Not signed in' });

  let claims;
  try {
    claims = jwt.verify(token, SECRET);
  } catch {
    return res.status(401).json({ error: 'Session expired, please sign in again' });
  }

  const session = await prisma.session.findUnique({
    where: { tokenHash: digest(token) },
    include: { user: true },
  });
  if (!session || session.revokedAt || session.expiresAt < new Date()) {
    return res.status(401).json({ error: 'Session expired, please sign in again' });
  }
  if (!session.user?.active) return res.status(403).json({ error: 'This account has been disabled' });

  req.user = session.user;
  req.token = token;
  req.sessionId = session.id;
  return next();
}

const ADMIN_ROLES = new Set(['ADMIN', 'PMO']);
export const isAdmin = (user) => !!user && ADMIN_ROLES.has(user.role);

export function requireAdmin(req, res, next) {
  if (!isAdmin(req.user)) return res.status(403).json({ error: 'Administrator access only' });
  return next();
}

export function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE !== 'false',
    maxAge: TTL_DAYS * 86400_000,
    path: '/',
  };
}
