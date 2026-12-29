import { prisma } from '../db.js';
import { hashPassword } from '../auth.js';
import { saveDocument } from './documents.js';
import { renameInDocs, handOverDocs, leaveDocs, returnDocs } from './peopleDocs.js';

export class PeopleError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

const same = (name) => ({ equals: name, mode: 'insensitive' });
const DOCS = ['team', 'former', 'profiles', 'library', 'assign', 'mpr', 'projects', 'meetings', 'expenses'].map((k) => `dpr:v4:${k}`);

/** The one active login with this name; none when it is ambiguous. */
export async function loginNamed(name, db = prisma) {
  const n = String(name ?? '').trim();
  if (!n) return null;
  const found = await db.user.findMany({ where: { name: same(n), active: true }, take: 2 });
  return found.length === 1 ? found[0] : null;
}

/** Letters referred to this name before it had a login now belong to the login. */
export async function claimLetters(user, db = prisma) {
  const owner = await loginNamed(user.name, db);
  if (owner?.id !== user.id) return 0;
  const { count } = await db.letterEntry.updateMany({
    where: { referredToUserId: null, referredTo: same(user.name) },
    data: { referredToUserId: user.id, referredTo: user.name },
  });
  return count;
}

/**
 * Change the documents and the accounts together or not at all. Somebody saving
 * a document at the same moment makes it start again from the newer copy.
 */
async function changeDocs(userId, transform, alongside) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await prisma.$transaction(async (tx) => {
        const rows = await tx.appState.findMany({ where: { key: { in: DOCS } } });
        const docs = Object.fromEntries(rows.map((r) => [r.key, r.data]));
        docs['dpr:v4:former'] ??= [];
        const result = await alongside(tx, docs);
        const next = transform(docs, result);
        for (const [key, data] of Object.entries(next)) {
          if (JSON.stringify(data) === JSON.stringify(docs[key])) continue;
          const expected = rows.find((r) => r.key === key)?.version ?? 0;
          if (await saveDocument(tx, { key, data, expected, userId }) === null) throw new Error('moved on');
        }
        return result;
      }, { timeout: 30_000 });
    } catch (e) {
      if (e.message !== 'moved on') throw e;
    }
  }
  throw new PeopleError(409, 'The data was being changed by somebody else — try again');
}

const known = (docs, name) => [...(docs['dpr:v4:team'] ?? []), ...(docs['dpr:v4:former'] ?? [])]
  .find((n) => n.toLowerCase() === name.toLowerCase());

/** Nobody else may already have this name: the work is kept by name. */
export async function assertNameFree(name, exceptUserId = null, db = prisma) {
  const clash = await db.user.findFirst({ where: { name: same(name), ...(exceptUserId ? { NOT: { id: exceptUserId } } : {}) } });
  if (clash) throw new PeopleError(409, `${clash.name} already has a login (${clash.email}) — two people cannot share a name`);
}

async function createLogin(tx, { name, email, password, role = 'EMPLOYEE', mustChangePw = true }) {
  await assertNameFree(name, null, tx);
  if (await tx.user.findUnique({ where: { email } })) throw new PeopleError(409, 'Somebody already uses that email address');
  return tx.user.create({ data: { name, email, role, mustChangePw, passwordHash: await hashPassword(password) } });
}

/** A new login. The person joins the team list too, so work can be given to them. */
export async function addLogin(actor, input) {
  return changeDocs(actor.id, (docs, user) => (user.role === 'EMPLOYEE' ? returnDocs(docs, user.name) : {}), async (tx, docs) => {
    // the team list's own spelling wins, or the person would not see their work
    const user = await createLogin(tx, { ...input, name: known(docs, input.name) ?? input.name });
    const letters = await claimLetters(user, tx);
    return { ...user, letters };
  });
}

/** Correct a person's name everywhere it is recorded, the login included. */
export async function renamePerson(actor, from, to) {
  if (from === to) return { letters: 0 };
  return changeDocs(actor.id, (docs) => renameInDocs(docs, from, to), async (tx, docs) => {
    const taken = known(docs, to);
    if (taken && taken.toLowerCase() !== from.toLowerCase()) {
      throw new PeopleError(409, `${taken} is already in the team — use Replace to give one person's work to another`);
    }
    const user = await tx.user.findFirst({ where: { name: same(from) } });
    await assertNameFree(to, user?.id ?? null, tx);
    if (user) await tx.user.update({ where: { id: user.id }, data: { name: to } });
    const { count } = await tx.letterEntry.updateMany({
      where: user ? { OR: [{ referredToUserId: user.id }, { referredToUserId: null, referredTo: same(from) }] } : { referredToUserId: null, referredTo: same(from) },
      data: { referredTo: to, ...(user ? { referredToUserId: user.id } : {}) },
    });
    return { letters: count };
  });
}

async function closeLogin(tx, actor, name) {
  const user = await tx.user.findFirst({ where: { name: same(name) } });
  if (!user) return null;
  if (user.id === actor.id) throw new PeopleError(409, 'You cannot replace or remove the login you are signed in with');
  if (user.role !== 'EMPLOYEE') throw new PeopleError(409, `${user.name} is an administrator — change them to an employee first`);
  await tx.user.update({ where: { id: user.id }, data: { active: false } });
  await tx.session.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } });
  return user;
}

/**
 * One person takes over from another: the work moves, the old login is switched
 * off, and open letters go across with their deadlines unchanged.
 */
export async function replacePerson(actor, { from, to, login = null, finished = false }) {
  if (from.toLowerCase() === to.toLowerCase()) throw new PeopleError(400, 'Choose a different person to take over');
  // the office's calendar day, not the server's
  const today = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
  return changeDocs(actor.id, (docs, r) => handOverDocs(docs, from, r.to, { finished, today }), async (tx, docs) => {
    const off = await tx.user.findFirst({ where: { name: same(to), active: false } });
    if (off) throw new PeopleError(409, `${off.name}'s login is switched off — switch it on first`);
    const old = await closeLogin(tx, actor, from);
    const name = known(docs, to) ?? to;
    const user = login ? await createLogin(tx, { ...login, name }) : await loginNamed(name, tx);
    const { count: letters } = await tx.letterEntry.updateMany({
      where: {
        AND: [
          { OR: [...(old ? [{ referredToUserId: old.id }] : []), { referredToUserId: null, referredTo: same(from) }] },
          { category: { not: 'OUTWARD' }, OR: [{ actionStatus: 'PENDING' }, { needsReply: true, repliedAt: null }] },
        ],
      },
      data: { referredToUserId: user?.id ?? null, referredTo: user?.name ?? name },
    });
    if (user) await claimLetters(user, tx);
    return { to: user?.name ?? name, letters, hasLogin: !!user };
  });
}

/** Somebody has left and nobody takes over yet. */
export const personLeft = (actor, name) => changeDocs(actor.id, (docs) => leaveDocs(docs, name), (tx) => closeLogin(tx, actor, name));

/** They are back: on the team list, with their login on again. */
export const personBack = (actor, name) => changeDocs(actor.id, (docs) => returnDocs(docs, name), (tx) => tx.user.updateMany({
  where: { name: same(name) }, data: { active: true },
}));
