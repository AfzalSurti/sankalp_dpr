import { parseSerialList } from './numbering.js';

/**
 * The rules a letter obeys, kept free of the database so they can be tested on
 * plain objects. Each function takes the current row and returns the fields to
 * change — the caller decides how to persist them.
 */

/**
 * Reply tracking.
 *
 * An outward letter has no reply state at all: `needsReply` and `repliedAt` are
 * null, which means "does not apply" and is a different thing from false,
 * which means "applies, and no reply is wanted".
 */
export function resolveReplyFields({ category, needsReply, repliedAt, markReplied = null }) {
  if (category === 'OUTWARD') return { needsReply: null, repliedAt: null };

  const wants = needsReply === true;
  if (!wants) return { needsReply: needsReply ?? null, repliedAt: null };

  if (markReplied === true) return { needsReply: true, repliedAt: repliedAt ?? new Date() };
  if (markReplied === false) return { needsReply: true, repliedAt: null };
  return { needsReply: true, repliedAt: repliedAt ?? null };
}

/**
 * Assigning work on a letter.
 *
 * Giving a letter an action makes a reply expected and starts a fresh cycle.
 * Changing the action restarts it, and the previous remark goes with it, so
 * nobody reads an answer that belonged to a different question. An outward
 * letter can never carry an action.
 */
export function resolveActionFields({ category, actionType, current = {} }) {
  if (category === 'OUTWARD') {
    return { actionType: null, actionStatus: null, employeeRemark: '', needsReply: null, repliedAt: null };
  }
  const next = actionType ?? null;
  if (!next) return { actionType: null, actionStatus: null };

  const unchanged = current.actionType === next && current.actionStatus;
  if (unchanged) return { actionType: next, actionStatus: current.actionStatus };

  return { actionType: next, actionStatus: 'PENDING', employeeRemark: '', needsReply: true, repliedAt: null };
}

/**
 * What an employee's submission does. There is no waiting room: submitting is
 * closing. The remark is required, because a closed action with no answer on it
 * tells the next reader nothing.
 */
export function resolveSubmission({ letter, userId, remark, now = new Date() }) {
  if (!letter) return { ok: false, code: 404, error: 'Letter not found' };
  if (!letter.referredToUserId || letter.referredToUserId !== userId) {
    return { ok: false, code: 403, error: 'This letter is not referred to you' };
  }
  if (letter.actionStatus !== 'PENDING') {
    return { ok: false, code: 409, error: `This letter is ${String(letter.actionStatus ?? 'not assigned').toLowerCase()}, not pending` };
  }
  const text = String(remark ?? '').trim();
  if (!text) return { ok: false, code: 400, error: 'A remark is required' };
  if (text.length > 4000) return { ok: false, code: 400, error: 'Remark is too long (4000 characters)' };

  return { ok: true, data: { actionStatus: 'CLOSE', employeeRemark: text, repliedAt: now, needsReply: true } };
}

/** The optional admin sign-off, for the variant where a reviewer closes it. */
export function resolveReview({ letter, approve, now = new Date() }) {
  if (!letter) return { ok: false, code: 404, error: 'Letter not found' };
  if (letter.actionStatus !== 'COMPLETED') {
    return { ok: false, code: 409, error: 'Only a completed action can be reviewed' };
  }
  return approve
    ? { ok: true, data: { actionStatus: 'CLOSE', repliedAt: letter.repliedAt ?? now } }
    : { ok: true, data: { actionStatus: 'PENDING', repliedAt: null } };
}

/**
 * Reply links heal themselves.
 *
 * `replyOfSerial` is the fact (one serial, or several: "3, 12"); the reply flags are a summary of it, and a
 * summary drifts — a letter gets deleted, a link is repointed, a row is
 * imported with the flags already wrong. So the flags are recomputed from the
 * links rather than trusted: a letter that something points at is replied to,
 * and one that nothing points at any more is open again.
 *
 * Returns the rows to change, so a register already in order writes nothing.
 */
export function healReplyLinks(letters, now = new Date()) {
  const pointedAt = new Set();
  for (const l of letters) {
    for (const target of parseSerialList(l.replyOfSerial)) pointedAt.add(target.toLowerCase());
  }

  const changes = [];
  for (const l of letters) {
    if (l.category === 'OUTWARD') {
      // an outward letter carries no reply state, whatever it was imported with
      if (l.needsReply !== null || l.repliedAt !== null || l.actionType !== null) {
        if (l.needsReply !== null || l.repliedAt !== null) {
          changes.push({ id: l.id, needsReply: null, repliedAt: null, reason: 'outward carries no reply state' });
        }
      }
      continue;
    }

    const isAnswered = pointedAt.has(String(l.serialLabel ?? '').toLowerCase());

    if (isAnswered) {
      const patch = {};
      if (l.needsReply !== true) patch.needsReply = true;
      if (!l.repliedAt) patch.repliedAt = now;
      if (l.actionType && l.actionStatus && l.actionStatus !== 'CLOSE') patch.actionStatus = 'CLOSE';
      if (Object.keys(patch).length) changes.push({ id: l.id, ...patch, reason: 'a reply points at it' });
      continue;
    }

    // nothing points at it any more — reopen it, unless a person closed it by hand
    if (l.repliedAt && !l.employeeRemark && l.actionStatus !== 'CLOSE') {
      changes.push({ id: l.id, repliedAt: null, reason: 'the reply that pointed at it is gone' });
    }
  }
  return changes;
}

/** Days allowed to answer a letter once it has been put to someone. */
export const REPLY_DAYS = 7;

/** Is this letter still waiting for a reply or an action? */
export function isAwaiting(letter) {
  if (letter.category === 'OUTWARD') return false;
  return letter.actionStatus === 'PENDING' || (letter.needsReply === true && !letter.repliedAt);
}

/**
 * Does an edit start the reply clock again? It does when the letter begins to
 * wait, when it goes to a different person, or when the action on it changes.
 * Correcting a subject or a date does not buy anybody more time.
 */
export function restartsReplyClock(before, after) {
  if (!isAwaiting(after)) return false;
  if (!isAwaiting(before)) return true;
  if ((before.actionType ?? null) !== (after.actionType ?? null)) return true;
  const who = (l) => l.referredToUserId || String(l.referredTo ?? '').trim().toLowerCase();
  return !!who(after) && who(after) !== who(before);
}

const DAY = 24 * 3600 * 1000;
// days are counted as the office's calendar has them, not as UTC does
const indianDay = (d) => Math.floor((new Date(d).getTime() + 5.5 * 3600 * 1000) / DAY);

/**
 * Where a waiting letter stands against its deadline; null when it is not
 * waiting. daysLeft is 0 on the last day and negative once it is late.
 */
export function replyDeadline(letter, now = new Date()) {
  if (!isAwaiting(letter)) return null;
  const since = letter.awaitingSince ?? letter.letterDate ?? letter.createdAt;
  if (!since) return null;
  const last = indianDay(since) + REPLY_DAYS;
  return { dueOn: new Date(last * DAY).toISOString(), daysLeft: last - indianDay(now) };
}

/** The one-line status a register row shows. */
export function displayStatus(letter) {
  if (letter.category === 'OUTWARD') return { label: '—', tone: 'muted' };
  if (letter.actionType) {
    if (letter.actionStatus === 'CLOSE') return { label: 'Close', tone: 'muted' };
    if (letter.actionStatus === 'COMPLETED') return { label: 'Completed', tone: 'info' };
    const kind = letter.actionType === 'FOLLOW_UP' ? 'Follow Up' : 'Reply';
    return { label: `${kind} · Pending`, tone: 'warning' };
  }
  if (letter.needsReply && letter.repliedAt) return { label: 'Reply Done', tone: 'success' };
  if (letter.needsReply) return { label: 'Yes — Pending', tone: 'warning' };
  if (letter.needsReply === false) return { label: 'No', tone: 'muted' };
  return { label: '—', tone: 'muted' };
}

/**
 * Dates arrive as dd/mm/yyyy from the register, yyyy-mm-dd from a date input,
 * or full ISO from an import. A date with no time is pinned to midday UTC, so
 * that reading it back in any Indian or European timezone still gives the day
 * that was typed.
 */
export function parseLetterDate(input) {
  if (input === null || input === undefined || input === '') return null;
  if (input instanceof Date) return Number.isNaN(input.getTime()) ? undefined : input;

  const s = String(input).trim();
  if (!s) return null;

  let m = /^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/.exec(s);
  if (m) {
    const [, d, mo, y] = m;
    const dt = new Date(Date.UTC(+y, +mo - 1, +d, 12, 0, 0));
    return validDay(dt, +y, +mo, +d) ? dt : undefined;
  }
  m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (m) {
    const [, y, mo, d] = m;
    const dt = new Date(Date.UTC(+y, +mo - 1, +d, 12, 0, 0));
    return validDay(dt, +y, +mo, +d) ? dt : undefined;
  }
  const dt = new Date(s);
  return Number.isNaN(dt.getTime()) ? undefined : dt;
}

function validDay(dt, y, mo, d) {
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}
