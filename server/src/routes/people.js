import { Router } from 'express';
import { z } from 'zod';
import { audit } from '../db.js';
import { authenticate, requireAdmin } from '../auth.js';
import { PeopleError, renamePerson, replacePerson, personLeft, personBack } from '../lib/people.js';

export const router = Router();
router.use(authenticate, requireAdmin);

const name = z.string().trim().min(1, 'A name is required').max(120);

const handle = (schema, action, run) => async (req, res) => {
  const parsed = schema.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  try {
    const result = await run(req.user, parsed.data);
    const { login, ...detail } = parsed.data;
    await audit({ userId: req.user.id, action, entity: 'Person', detail: { ...detail, newLogin: login?.email ?? null }, ip: req.ip });
    return res.json({ ok: true, ...(result?.to || result?.letters !== undefined ? result : {}) });
  } catch (e) {
    if (e instanceof PeopleError) return res.status(e.code).json({ error: e.message });
    if (e?.code === 'P2002') return res.status(409).json({ error: 'Somebody already uses that email address' });
    throw e;
  }
};

router.post('/rename', handle(z.object({ from: name, to: name }), 'person.renamed',
  (actor, d) => renamePerson(actor, d.from, d.to)));

router.post('/replace', handle(z.object({
  from: name,
  to: name,
  finished: z.boolean().default(false),
  login: z.object({
    email: z.string().trim().toLowerCase().email('Enter a valid email address'),
    password: z.string().min(10, 'Use at least 10 characters for the password'),
    mustChangePw: z.boolean().default(true),
  }).nullish(),
}), 'person.replaced', replacePerson));

router.post('/left', handle(z.object({ name }), 'person.left', (actor, d) => personLeft(actor, d.name).then(() => null)));
router.post('/back', handle(z.object({ name }), 'person.back', (actor, d) => personBack(actor, d.name).then(() => null)));
