/**
 * Load the office's existing letter register — the export of 7 projects and
 * 1,078 letters — into the database.
 *
 * Every letter keeps the number it was filed under. Three years of a paper
 * register contain letters numbered in an older house style, letters filed
 * under the sender's own reference, and the odd typo; none of that is
 * "corrected" on the way in, because the number on the paper is the number the
 * office and the client both quote.
 *
 *   node scripts/import-letters.js <letters.json> [--dry-run] [--replace]
 */
import 'dotenv/config';
import fs from 'node:fs';
import { PrismaClient } from '@prisma/client';
import { formatOutwardSequence, parseSerial, deriveOutwardSequence } from '../src/lib/numbering.js';
import { parseLetterDate, healReplyLinks } from '../src/lib/letterRules.js';

const prisma = new PrismaClient();

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const dryRun = args.includes('--dry-run');
const replace = args.includes('--replace');

if (!file) {
  console.error('Usage: node scripts/import-letters.js <letters.json> [--dry-run] [--replace]');
  process.exit(1);
}

// The register records a couple of people by a personal address; map those on
// to the accounts the office actually uses.
const EMAIL_ALIASES = {
  'chauhanvirendra275@gmail.com': 'Viren',
  'prajapatirahulm@yahoo.com': 'Rahul',
};

async function resolveUser(email, displayName, usersByEmail, usersByName) {
  if (!email) return null;
  const direct = usersByEmail.get(String(email).toLowerCase());
  if (direct) return direct;
  const aliasName = EMAIL_ALIASES[String(email).toLowerCase()];
  if (aliasName && usersByName.has(aliasName.toLowerCase())) return usersByName.get(aliasName.toLowerCase());
  // fall back on the name written beside it
  const first = String(displayName ?? '').trim().split(/\s+/)[0]?.toLowerCase();
  if (first && usersByName.has(first)) return usersByName.get(first);
  return null;
}

async function main() {
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!Array.isArray(data)) throw new Error('Expected an array of registers');

  const users = await prisma.user.findMany({ select: { id: true, email: true, name: true } });
  const usersByEmail = new Map(users.map((u) => [u.email.toLowerCase(), u]));
  const usersByName = new Map(users.map((u) => [u.name.toLowerCase(), u]));
  const mainProjects = await prisma.project.findMany({ select: { id: true, code: true, name: true } });
  const projectByName = new Map(mainProjects.map((p) => [p.name.toLowerCase(), p]));
  const projectByCode = new Map(mainProjects.map((p) => [p.code.toLowerCase(), p]));

  const summary = { registers: 0, letters: 0, skipped: 0, unlinkedReferrals: 0, healed: 0 };

  for (const reg of data) {
    const key = { projectNumber: String(reg.projectNumber), projectCode: String(reg.projectCode) };
    const existing = await prisma.letterProject.findUnique({
      where: { projectNumber_projectCode: key },
      include: { _count: { select: { letters: true } } },
    });

    if (existing && !replace) {
      console.log(`· ${key.projectNumber}/${key.projectCode} already present with ${existing._count.letters} letters — skipped (use --replace to reload)`);
      summary.skipped += 1;
      continue;
    }

    // A project is known by its number in the DPR application — 376, 397 — while
    // the register also carries the tender code, so the number is tried first.
    const linked = projectByCode.get(key.projectNumber.toLowerCase())
      ?? projectByCode.get(key.projectCode.toLowerCase())
      ?? projectByName.get(String(reg.linkedProjectName ?? '').toLowerCase())
      ?? null;

    if (dryRun) {
      console.log(`· would load ${key.projectNumber}/${key.projectCode} "${reg.shortName}" — ${reg.letters.length} letters, link=${linked ? linked.code : 'none'}`);
      summary.registers += 1;
      summary.letters += reg.letters.length;
      continue;
    }

    if (existing && replace) {
      await prisma.letterEntry.deleteMany({ where: { letterProjectId: existing.id } });
    }

    const project = await prisma.letterProject.upsert({
      where: { projectNumber_projectCode: key },
      create: {
        ...key,
        shortName: reg.shortName ?? '',
        fullName: reg.fullName ?? '',
        projectCoordinator: reg.projectCoordinator ?? '',
        projectEngineer: reg.projectEngineer ?? '',
        linkedProjectId: linked?.id ?? null,
      },
      update: {
        shortName: reg.shortName ?? '',
        fullName: reg.fullName ?? '',
        linkedProjectId: linked?.id ?? null,
      },
    });

    const rows = [];
    for (const l of reg.letters) {
      if (!parseSerial(l.serialLabel)) {
        console.warn(`  ! ${key.projectNumber} serial "${l.serialLabel}" is not a serial — skipped`);
        continue;
      }
      const user = await resolveUser(l.referredToUserEmail, l.referredTo, usersByEmail, usersByName);
      if (l.referredToUserEmail && !user) summary.unlinkedReferrals += 1;

      const letterDate = parseLetterDate(l.letterDate);
      const isOutward = l.category === 'OUTWARD';
      const sequence = l.outwardSequence
        ? formatOutwardSequence(String(l.outwardSequence))
        : (isOutward ? deriveOutwardSequence(l.letterNumber) : null);

      rows.push({
        letterProjectId: project.id,
        sortOrder: Number(l.sortOrder ?? 0),
        serialLabel: String(l.serialLabel),
        letterDate: letterDate === undefined ? null : letterDate,
        // kept exactly as the register has it
        letterNumber: String(l.letterNumber ?? ''),
        category: l.category,
        sentBy: l.sentBy ?? '',
        sentTo: l.sentTo ?? '',
        subject: l.subject ?? '',
        ccTo: l.ccTo ?? '',
        referredTo: l.referredTo ?? '',
        referredToUserId: user?.id ?? null,
        subjectCategory: l.subjectCategory ?? '',
        letterLinkUrl: l.letterLinkUrl ?? null,
        outwardSequence: isOutward ? sequence : null,
        // an outward letter carries no reply state, whatever the export says
        needsReply: isOutward ? null : (l.needsReply ?? null),
        repliedAt: isOutward ? null : (parseLetterDate(l.repliedAt) ?? null),
        replyOfSerial: l.replyOfSerial ?? null,
        remark: l.remark ?? '',
        actionType: isOutward ? null : (l.actionType ?? null),
        actionStatus: isOutward ? null : (l.actionStatus ?? null),
        employeeRemark: l.employeeRemark ?? '',
      });
    }

    await prisma.letterEntry.createMany({ data: rows });

    // settle the reply flags against the links that came with the data
    const loaded = await prisma.letterEntry.findMany({ where: { letterProjectId: project.id } });
    const fixes = healReplyLinks(loaded);
    if (fixes.length) {
      await prisma.$transaction(fixes.map(({ id, reason, ...patch }) => {
        void reason;
        return prisma.letterEntry.update({ where: { id }, data: patch });
      }));
      summary.healed += fixes.length;
    }

    console.log(`✓ ${key.projectNumber}/${key.projectCode} "${project.shortName}" — ${rows.length} letters${linked ? `, linked to ${linked.code}` : ''}`);
    summary.registers += 1;
    summary.letters += rows.length;
  }

  console.log('\n', dryRun ? 'Dry run:' : 'Imported:', summary);
  if (summary.unlinkedReferrals) {
    console.log(`  ${summary.unlinkedReferrals} letters name somebody with no account — the name is kept, the link is not.`);
  }
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
