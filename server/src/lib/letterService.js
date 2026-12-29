import { prisma } from '../db.js';
import {
  buildLetterNumber, nextWholeSerial, nextInsertSerial, nextOutwardSequence,
  nextInsertOutwardSequence, formatOutwardSequence, parseSerial, compareSerials,
  readOutwardSequence, outwardSequenceOf, outwardSequencesOf,
  sortOrderBetween, planOutwardSequences, formatSerialList,
} from './numbering.js';
import { loginNamed } from './people.js';
import { healReplyLinks, resolveReplyFields, resolveActionFields, parseLetterDate, isAwaiting, restartsReplyClock, resolveSubmission } from './letterRules.js';

export class LetterError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}
const bad = (msg) => new LetterError(400, msg);

const lettersOf = (letterProjectId) =>
  prisma.letterEntry.findMany({ where: { letterProjectId }, orderBy: { sortOrder: 'asc' } });

/**
 * Bring a register's reply flags back in line with its reply links. Runs on
 * read as well as on write, because `replyOfSerial` is the fact and the flags
 * are only a summary of it — a summary that drifts when rows are deleted,
 * repointed or imported.
 */
export async function healProject(letterProjectId) {
  const letters = await lettersOf(letterProjectId);
  const changes = healReplyLinks(letters);
  if (!changes.length) return 0;
  await prisma.$transaction(changes.map(({ id, reason, ...data }) => {
    void reason;
    return prisma.letterEntry.update({ where: { id }, data });
  }));
  return changes.length;
}

/** Every serial already used in this register, for the next-number functions. */
async function registerState(letterProjectId, outwardFormat = '') {
  const letters = await lettersOf(letterProjectId);
  return {
    letters,
    serials: letters.map((l) => l.serialLabel),
    sequences: outwardSequencesOf(letters, outwardFormat),
  };
}

function assertSerialFree(serials, serial) {
  const p = parseSerial(serial);
  if (!p) throw bad(`"${serial}" is not a serial — use a number, optionally with a letter, like 12 or 3a`);
  const norm = `${p.num}${p.suffix}`;
  const clash = serials.some((s) => {
    const q = parseSerial(s);
    return q && `${q.num}${q.suffix}` === norm;
  });
  if (clash) throw bad(`Serial ${serial} is already used in this register`);
}

async function assertNumberFree(letterProjectId, letterNumber, exceptId = null) {
  const n = String(letterNumber ?? '').trim();
  if (!n) return;
  const clash = await prisma.letterEntry.findFirst({
    where: { letterProjectId, letterNumber: n, ...(exceptId ? { NOT: { id: exceptId } } : {}) },
    select: { id: true, serialLabel: true },
  });
  if (clash) throw bad(`Letter number ${n} is already used in this register (Sr. ${clash.serialLabel})`);
}

/**
 * Add one letter. The same path serves a single add, a bulk import row and an
 * inserted back-dated row, so all three number letters the same way.
 */
export async function addLetter(letterProjectId, input = {}, opts = {}) {
  const project = await prisma.letterProject.findUnique({ where: { id: letterProjectId } });
  if (!project) throw new LetterError(404, 'No such register');

  const category = input.category;
  if (!['INWARD', 'OUTWARD', 'OTHER'].includes(category)) throw bad('Category must be Inward, Outward or Other');

  const { letters, serials, sequences } = await registerState(letterProjectId, project.outwardFormat);
  // a number typed or imported already says which outward letter this is
  const typedSequence = category === 'OUTWARD' ? readOutwardSequence(input.letterNumber, project.outwardFormat) : null;

  // --- where it sits, and what it is called -------------------------------
  let serialLabel;
  let sortOrder;
  let outwardSequence = null;

  if (opts.insertAfterSerial) {
    const anchor = letters.find((l) => parseSerial(l.serialLabel) && parseSerial(l.serialLabel).num === parseSerial(opts.insertAfterSerial)?.num
      && (parseSerial(l.serialLabel).suffix === (parseSerial(opts.insertAfterSerial)?.suffix ?? '')));
    if (!anchor) throw bad(`There is no letter ${opts.insertAfterSerial} to insert after`);
    const following = letters.filter((l) => l.sortOrder > anchor.sortOrder).sort((a, b) => a.sortOrder - b.sortOrder)[0];
    serialLabel = input.serialLabel ? String(input.serialLabel).trim() : nextInsertSerial(serials, anchor.serialLabel);
    sortOrder = sortOrderBetween(anchor.sortOrder, following?.sortOrder);
    if (category === 'OUTWARD') {
      outwardSequence = input.outwardSequence
        ? formatOutwardSequence(String(input.outwardSequence).trim())
        : (typedSequence ?? nextInsertOutwardSequence(
          sequences, outwardSequenceOf(anchor, project.outwardFormat) ?? nextOutwardSequence(sequences),
        ));
    }
  } else {
    serialLabel = input.serialLabel ? String(input.serialLabel).trim() : nextWholeSerial(serials);
    const maxSort = letters.reduce((m, l) => Math.max(m, l.sortOrder), 0);
    sortOrder = Number.isFinite(input.sortOrder) ? input.sortOrder : maxSort + 1000;
    if (category === 'OUTWARD') {
      outwardSequence = input.outwardSequence
        ? formatOutwardSequence(String(input.outwardSequence).trim())
        : (typedSequence ?? nextOutwardSequence(sequences));
    }
  }

  assertSerialFree(serials, serialLabel);

  const letterDate = parseLetterDate(input.letterDate);
  if (letterDate === undefined) throw bad(`"${input.letterDate}" is not a date — use dd/mm/yyyy`);

  const letterNumber = buildLetterNumber({
    category, serialLabel, projectNumber: project.projectNumber, projectCode: project.projectCode,
    outwardSequence, outwardFormat: project.outwardFormat, letterDate,
    manualNumber: input.letterNumber,
  });
  await assertNumberFree(letterProjectId, letterNumber);

  // --- reply and action state ---------------------------------------------
  const reply = resolveReplyFields({ category, needsReply: input.needsReply ?? null, repliedAt: null });
  const action = resolveActionFields({ category, actionType: input.actionType ?? null, current: {} });

  // a typed name that has a login means that person, or they would never see it
  const referredToUserId = input.referredToUserId || (await loginNamed(input.referredTo))?.id || null;
  let referredTo = String(input.referredTo ?? '').trim();
  if (referredToUserId) {
    const u = await prisma.user.findUnique({ where: { id: referredToUserId }, select: { name: true } });
    if (!u) throw bad('The person this is referred to no longer has an account');
    referredTo = u.name;
  }

  // an imported row was put to someone long ago, so it is not started afresh
  const waiting = isAwaiting({ category, ...reply, ...action });
  const awaitingSince = waiting && !opts.imported ? new Date() : null;

  const created = await prisma.letterEntry.create({
    data: {
      awaitingSince,
      letterProjectId,
      sortOrder,
      serialLabel,
      letterDate: letterDate ?? null,
      letterNumber,
      category,
      sentBy: String(input.sentBy ?? '').trim(),
      sentTo: String(input.sentTo ?? '').trim(),
      subject: String(input.subject ?? '').trim(),
      ccTo: String(input.ccTo ?? '').trim(),
      referredTo,
      referredToUserId,
      subjectCategory: String(input.subjectCategory ?? '').trim(),
      letterLinkUrl: input.letterLinkUrl || null,
      outwardSequence,
      remark: String(input.remark ?? '').trim(),
      employeeRemark: String(input.employeeRemark ?? '').trim(),
      replyOfSerial: formatSerialList(input.replyOfSerial),
      ...reply,
      ...action,
      ...(input.repliedAt ? { repliedAt: parseLetterDate(input.repliedAt) ?? null } : {}),
      ...(input.actionStatus && action.actionType ? { actionStatus: input.actionStatus } : {}),
    },
  });

  if (created.replyOfSerial) await healProject(letterProjectId);
  return created;
}

/** Update one letter, re-deriving whatever the change invalidates. */
export async function updateLetter(letterId, input = {}) {
  const letter = await prisma.letterEntry.findUnique({
    where: { id: letterId }, include: { letterProject: true },
  });
  if (!letter) throw new LetterError(404, 'No such letter');
  const project = letter.letterProject;
  const data = {};

  const category = input.category ?? letter.category;
  if (input.category && !['INWARD', 'OUTWARD', 'OTHER'].includes(input.category)) throw bad('Unknown category');
  if (input.category) data.category = input.category;

  if (input.serialLabel !== undefined) {
    const next = String(input.serialLabel).trim();
    if (next !== letter.serialLabel) {
      const { serials } = await registerState(letter.letterProjectId);
      assertSerialFree(serials.filter((s) => s !== letter.serialLabel), next);
      data.serialLabel = next;
    }
  }

  if (input.letterDate !== undefined) {
    const d = parseLetterDate(input.letterDate);
    if (d === undefined) throw bad(`"${input.letterDate}" is not a date — use dd/mm/yyyy`);
    data.letterDate = d;
  }

  for (const f of ['sentBy', 'sentTo', 'subject', 'ccTo', 'subjectCategory', 'remark']) {
    if (input[f] !== undefined) data[f] = String(input[f] ?? '').trim();
  }
  if (input.letterLinkUrl !== undefined) data.letterLinkUrl = input.letterLinkUrl || null;

  if (input.referredToUserId !== undefined) {
    data.referredToUserId = input.referredToUserId || (await loginNamed(input.referredTo))?.id || null;
    if (data.referredToUserId) {
      const u = await prisma.user.findUnique({ where: { id: data.referredToUserId }, select: { name: true } });
      if (!u) throw bad('The person this is referred to no longer has an account');
      data.referredTo = u.name;
    } else {
      // somebody without an account is kept by name alone
      data.referredTo = String(input.referredTo ?? '').trim();
    }
  } else if (input.referredTo !== undefined) {
    data.referredTo = String(input.referredTo ?? '').trim();
  }

  // --- the outward sequence and the number --------------------------------
  const serialLabel = data.serialLabel ?? letter.serialLabel;
  let outwardSequence = letter.category === 'OUTWARD'
    ? outwardSequenceOf(letter, project.outwardFormat) : letter.outwardSequence;

  if (category !== 'OUTWARD') {
    outwardSequence = null;
    data.outwardSequence = null;
  } else if (input.outwardSequence !== undefined && input.outwardSequence !== null) {
    outwardSequence = formatOutwardSequence(String(input.outwardSequence).trim());
    data.outwardSequence = outwardSequence;
  } else if (!outwardSequence) {
    // it has just become an outward letter and needs a place in that counter
    const { sequences } = await registerState(letter.letterProjectId, project.outwardFormat);
    outwardSequence = nextOutwardSequence(sequences);
    data.outwardSequence = outwardSequence;
  }

  const manual = input.letterNumber !== undefined ? String(input.letterNumber).trim() : null;
  const categoryChanged = input.category !== undefined && input.category !== letter.category;

  if (manual !== null && manual !== '') {
    await assertNumberFree(letter.letterProjectId, manual, letter.id);
    data.letterNumber = manual;
    if (category === 'OUTWARD') {
      // carry the counter on from the number that was typed, so the next
      // auto-number does not repeat it
      const derived = readOutwardSequence(manual, project.outwardFormat);
      if (derived) { outwardSequence = derived; data.outwardSequence = derived; }
    }
  } else if (manual === '' || categoryChanged || data.serialLabel || data.outwardSequence !== undefined) {
    const rebuilt = buildLetterNumber({
      category, serialLabel, projectNumber: project.projectNumber, projectCode: project.projectCode,
      outwardSequence, outwardFormat: project.outwardFormat,
      letterDate: data.letterDate ?? letter.letterDate,
      manualNumber: category === 'OUTWARD' ? '' : (manual ?? letter.letterNumber),
    });
    await assertNumberFree(letter.letterProjectId, rebuilt, letter.id);
    data.letterNumber = rebuilt;
    if (category === 'OUTWARD') data.outwardSequence = outwardSequence;
  }

  // --- reply and action ----------------------------------------------------
  if (input.actionType !== undefined || categoryChanged) {
    Object.assign(data, resolveActionFields({
      category,
      actionType: input.actionType !== undefined ? input.actionType : letter.actionType,
      current: letter,
    }));
  }
  // A letter with an action always expects a reply; the form's "Needs a reply"
  // must not undo that, or the action vanishes from the pending lists.
  const hasAction = category !== 'OUTWARD'
    && !!(data.actionType !== undefined ? data.actionType : letter.actionType);
  if (input.needsReply !== undefined || input.markReplied !== undefined || categoryChanged) {
    Object.assign(data, resolveReplyFields({
      category,
      needsReply: hasAction ? true
        : (input.needsReply !== undefined ? input.needsReply : (data.needsReply ?? letter.needsReply)),
      repliedAt: letter.repliedAt,
      markReplied: input.markReplied,
    }));
  }
  if (input.replyOfSerial !== undefined) {
    data.replyOfSerial = formatSerialList(input.replyOfSerial);
  }
  if (input.actionStatus !== undefined && (data.actionType ?? letter.actionType)) {
    data.actionStatus = input.actionStatus;
  }
  if (restartsReplyClock(letter, { ...letter, ...data })) data.awaitingSince = new Date();

  const updated = await prisma.letterEntry.update({ where: { id: letterId }, data });
  await healProject(letter.letterProjectId);
  return prisma.letterEntry.findUnique({ where: { id: updated.id } });
}

/**
 * The outward letters a referred person may answer with, and the number a new
 * one would get. That number is only settled when the reply is sent.
 */
export async function outwardChoices(letterId, userId) {
  const letter = await prisma.letterEntry.findUnique({ where: { id: letterId }, include: { letterProject: true } });
  if (!letter) throw new LetterError(404, 'No such letter');
  if (letter.referredToUserId !== userId) throw new LetterError(403, 'This letter is not referred to you');
  const project = letter.letterProject;
  const { letters, serials, sequences } = await registerState(project.id, project.outwardFormat);
  return {
    nextNumber: buildLetterNumber({
      category: 'OUTWARD', serialLabel: nextWholeSerial(serials),
      projectNumber: project.projectNumber, projectCode: project.projectCode,
      outwardSequence: nextOutwardSequence(sequences), outwardFormat: project.outwardFormat, letterDate: new Date(),
    }),
    letters: letters.filter((l) => l.category === 'OUTWARD').reverse().map((l) => ({
      id: l.id, serialLabel: l.serialLabel, letterNumber: l.letterNumber, letterDate: l.letterDate,
      sentBy: l.sentBy, sentTo: l.sentTo, ccTo: l.ccTo, subject: l.subject,
    })),
  };
}

/**
 * The person a letter was referred to answers it, usually with an outward
 * letter: a new one, or one already in the register. On an existing letter only
 * the blanks are filled in; what the office has written there is left alone.
 */
export async function submitReply(letterId, user, { remark, outward }) {
  const letter = await prisma.letterEntry.findUnique({ where: { id: letterId } });
  const verdict = resolveSubmission({ letter, userId: user.id, remark });
  if (!verdict.ok) throw new LetterError(verdict.code, verdict.error);

  let reply = null;
  if (outward?.letterId) {
    const existing = await prisma.letterEntry.findUnique({ where: { id: outward.letterId } });
    if (!existing || existing.category !== 'OUTWARD' || existing.letterProjectId !== letter.letterProjectId) {
      throw bad('Choose an outward letter from this register');
    }
    const data = { replyOfSerial: formatSerialList(`${existing.replyOfSerial ?? ''}, ${letter.serialLabel}`) };
    for (const f of ['sentBy', 'sentTo', 'ccTo', 'subject']) if (!existing[f]) data[f] = outward[f];
    if (!existing.remark) data.remark = verdict.data.employeeRemark;
    if (!existing.letterDate) data.letterDate = parseLetterDate(outward.letterDate) ?? null;
    reply = await prisma.letterEntry.update({ where: { id: existing.id }, data });
  } else if (outward) {
    reply = await addLetter(letter.letterProjectId, {
      category: 'OUTWARD', letterDate: outward.letterDate, sentBy: outward.sentBy, sentTo: outward.sentTo,
      ccTo: outward.ccTo, subject: outward.subject, remark: verdict.data.employeeRemark, replyOfSerial: letter.serialLabel,
    });
  }

  const updated = await prisma.letterEntry.update({
    where: { id: letter.id },
    data: {
      ...verdict.data,
      replySubmittedAt: new Date(), replySubmittedBy: user.name, replyLetterId: reply?.id ?? null, replySeenAt: null,
    },
  });
  return { letter: updated, reply };
}

/** Delete a letter. Nothing is renumbered — the gap is the register's history. */
export async function deleteLetter(letterId) {
  const letter = await prisma.letterEntry.findUnique({ where: { id: letterId } });
  if (!letter) throw new LetterError(404, 'No such letter');
  await prisma.letterEntry.delete({ where: { id: letterId } });
  await healProject(letter.letterProjectId);
  return letter;
}

/**
 * Import many rows. Every row goes through the single-add path, and a row that
 * fails is reported rather than taking the rest of the import down with it.
 */
export async function bulkAddLetters(letterProjectId, rows = []) {
  const created = [];
  const failed = [];
  for (const [i, row] of rows.entries()) {
    try {
      const letter = await addLetter(letterProjectId, row, { imported: true });
      created.push({ row: i + 1, id: letter.id, serialLabel: letter.serialLabel, letterNumber: letter.letterNumber, category: letter.category });
    } catch (e) {
      failed.push({ row: i + 1, serialLabel: row.serialLabel ?? '', error: e.message });
    }
  }
  await healProject(letterProjectId);
  return { created, failed };
}

/**
 * Renaming a register renumbers its outward letters, so none is left printed
 * with a code the project no longer uses. A letter whose number was typed by
 * hand is left exactly as it is.
 */
export async function regenerateNumbers(letterProjectId, { previous } = {}) {
  const project = await prisma.letterProject.findUnique({ where: { id: letterProjectId } });
  if (!project) throw new LetterError(404, 'No such register');
  const letters = await lettersOf(letterProjectId);

  const updates = [];
  for (const l of letters) {
    if (l.category !== 'OUTWARD') continue;
    // only regenerate what the old name would have produced — anything else was
    // written by a person and is left alone
    if (previous) {
      const asItWas = buildLetterNumber({
        category: 'OUTWARD', serialLabel: l.serialLabel,
        projectNumber: previous.projectNumber, projectCode: previous.projectCode,
        outwardSequence: l.outwardSequence, outwardFormat: previous.outwardFormat ?? '',
        letterDate: l.letterDate,
      });
      if (l.letterNumber && l.letterNumber !== asItWas) continue;
    }
    const next = buildLetterNumber({
      category: 'OUTWARD', serialLabel: l.serialLabel,
      projectNumber: project.projectNumber, projectCode: project.projectCode,
      outwardSequence: l.outwardSequence, outwardFormat: project.outwardFormat,
      letterDate: l.letterDate,
    });
    if (next !== l.letterNumber) updates.push({ id: l.id, letterNumber: next });
  }
  if (updates.length) {
    await prisma.$transaction(updates.map((u) => prisma.letterEntry.update({ where: { id: u.id }, data: { letterNumber: u.letterNumber } })));
  }
  return updates.length;
}

/** Recompute every outward sequence in register order, then the numbers. */
export async function replanSequences(letterProjectId) {
  const letters = await lettersOf(letterProjectId);
  const changes = planOutwardSequences(letters);
  if (changes.length) {
    await prisma.$transaction(changes.map((c) => prisma.letterEntry.update({
      where: { id: c.id }, data: { outwardSequence: c.outwardSequence },
    })));
    await regenerateNumbers(letterProjectId);
  }
  return changes.length;
}

export { compareSerials };
