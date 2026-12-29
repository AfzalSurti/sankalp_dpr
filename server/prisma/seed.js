/**
 * First run: create the accounts, the projects and the application's starting
 * documents. Safe to run again — every write is an upsert, and an account that
 * already exists keeps the password it has.
 */
import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const here = path.dirname(fileURLToPath(import.meta.url));
const DOMAIN = process.env.ACCOUNT_DOMAIN || 'geoapp.in';

/** Readable but not guessable: three syllable groups and a number. */
function makePassword() {
  const words = ['anchor', 'basalt', 'cedar', 'delta', 'ember', 'fathom', 'girder', 'harbour',
    'indigo', 'juniper', 'kestrel', 'lantern', 'meridian', 'nimbus', 'onyx', 'pylon',
    'quarry', 'ridge', 'summit', 'tundra', 'umber', 'vertex', 'willow', 'zenith'];
  const pick = () => words[crypto.randomInt(words.length)];
  const n = crypto.randomInt(100, 1000);
  return `${pick()}-${pick()}-${n}`;
}

// The office's people. Group names in the old team list — "Survey Team",
// "Design Team" and the like — are not people and get no account.
const PEOPLE = [
  'Aasim', 'Ankit', 'Aum', 'Bhavesh', 'Gopal', 'Govardhan', 'Hardik', 'Harsh',
  'Jaimin', 'Jaydeep', 'Keyur', 'Krupesh', 'Mahesh', 'Mrinal', 'Prabhiksha',
  'Rahul', 'Rajnish', 'Shyam', 'Siddarth', 'Toshit', 'Viren', 'Yashshwini',
];

const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');

async function upsertUser({ email, name, role, created }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { user: existing, password: null };
  // the administrator may have changed the email since; never make a second one
  const named = await prisma.user.findFirst({ where: { name: { equals: name, mode: 'insensitive' } } });
  if (named) return { user: named, password: null };
  const password = makePassword();
  const user = await prisma.user.create({
    data: { email, name, role, passwordHash: await bcrypt.hash(password, 12), mustChangePw: true },
  });
  created.push({ name, email, role, password });
  return { user, password };
}

async function main() {
  const created = [];

  const adminEmail = (process.env.ADMIN_EMAIL || `admin@${DOMAIN}`).toLowerCase();
  await upsertUser({ email: adminEmail, name: 'DPR Co-Admin', role: 'ADMIN', created });

  for (const name of PEOPLE) {
    await upsertUser({ email: `${slug(name)}@${DOMAIN}`, name, role: 'EMPLOYEE', created });
  }

  // Projects, so a letter register can be linked to one.
  const seedPath = path.join(here, 'seed-data.json');
  if (fs.existsSync(seedPath)) {
    const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8'));

    for (const p of seed.projects ?? []) {
      if (!p.folder && !p.projNo) continue;
      const code = String(p.folder || p.projNo).trim();
      if (!code) continue;
      await prisma.project.upsert({
        where: { code },
        create: { code, number: String(p.projNo ?? ''), name: p.name ?? code, client: p.client ?? '' },
        update: { name: p.name ?? code, client: p.client ?? '' },
      });
    }

    // The application's starting documents: the activity library and the
    // projects it already knows about.
    const documents = {
      'dpr:v4:library': { stages: seed.stages ?? [], tasks: seed.tasks ?? [], rules: seed.rules ?? [], billTemplate: seed.billTemplate ?? [] },
      'dpr:v4:projects': seed.projects ?? [],
      'dpr:v4:team': seed.team ?? [],
    };
    for (const [key, data] of Object.entries(documents)) {
      const exists = await prisma.appState.findUnique({ where: { key } });
      if (exists) continue;
      await prisma.appState.create({ data: { key, data, version: 1 } });
      await prisma.appStateRevision.create({ data: { key, version: 1, data } });
    }
  }

  if (created.length) {
    const lines = [
      'Sankalp DPR 2.0 — first sign-in details',
      `Created ${new Date().toISOString()}`,
      '',
      'Everyone is asked to choose a new password the first time they sign in.',
      '',
      ...created.map((c) => `${c.role.padEnd(9)} ${c.name.padEnd(14)} ${c.email.padEnd(32)} ${c.password}`),
      '',
    ].join('\n');
    const out = path.resolve(here, '../../CREDENTIALS.txt');
    fs.writeFileSync(out, lines, { mode: 0o600 });
    console.log(lines);
    console.log(`Written to ${out} — keep it out of git and delete it once everyone has signed in.`);
  } else {
    console.log('Every account already exists; nothing was changed.');
  }

  const counts = {
    users: await prisma.user.count(),
    projects: await prisma.project.count(),
    documents: await prisma.appState.count(),
  };
  console.log('\nNow holding:', counts);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
