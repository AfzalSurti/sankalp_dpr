/**
 * Letter numbering — pure functions, no database, no framework.
 *
 * Two independent counters run per register:
 *   serialLabel     the register's own Sr. No.      1, 2, 3, 3a, 3b, 4 …
 *   outwardSequence a second counter, outward only  01, 02, 02a, 03 …
 *
 * Both use a whole number with an optional letter suffix, so a back-dated letter
 * can be slotted between two existing ones without renumbering the register —
 * exactly as a clerk would write 3a in the margin of a paper register.
 */

const SERIAL_RE = /^(\d+)([a-z]*)$/i;

/** Split "12b" into { num: 12, suffix: "b" }, or null if it is not a serial. */
export function parseSerial(serial) {
  const m = SERIAL_RE.exec(String(serial ?? '').trim());
  if (!m) return null;
  return { num: parseInt(m[1], 10), suffix: (m[2] || '').toLowerCase() };
}

export function isValidSerial(serial) {
  return parseSerial(serial) !== null;
}

/** Suffix ordering: "" < a < b < … < z < aa < ab … (length first, then alphabetical). */
function suffixRank(suffix) {
  if (!suffix) return 0;
  let n = 0;
  for (const ch of suffix) n = n * 26 + (ch.charCodeAt(0) - 96);
  return n;
}

/** The suffix that follows: "" -> a, a -> b, z -> aa, az -> ba. */
export function nextSuffix(suffix) {
  if (!suffix) return 'a';
  const chars = suffix.toLowerCase().split('');
  let i = chars.length - 1;
  for (;;) {
    if (chars[i] !== 'z') {
      chars[i] = String.fromCharCode(chars[i].charCodeAt(0) + 1);
      return chars.join('');
    }
    chars[i] = 'a';
    if (i === 0) return 'a' + chars.join('');
    i -= 1;
  }
}

/** Sort comparator for serials, so "3a" lands between "3" and "4". */
export function compareSerials(a, b) {
  const pa = parseSerial(a);
  const pb = parseSerial(b);
  if (!pa || !pb) return String(a).localeCompare(String(b));
  if (pa.num !== pb.num) return pa.num - pb.num;
  const ra = suffixRank(pa.suffix);
  const rb = suffixRank(pb.suffix);
  if (ra !== rb) return ra - rb;
  return pa.suffix.length - pb.suffix.length;
}

/**
 * The next whole number for a register: one past the highest whole number
 * already used. With 1, 2, 3a, 5b present the highest whole number is 5, so
 * the next letter is 6 — a letter-suffixed serial still occupies its number.
 */
export function nextWholeSerial(existingSerials) {
  let max = 0;
  for (const s of existingSerials || []) {
    const p = parseSerial(s);
    if (p && p.num > max) max = p.num;
  }
  return String(max + 1);
}

/**
 * The serial for a letter being slotted in after `afterSerial`.
 * After "3" gives "3a"; if 3a exists, "3b"; after "3b" also gives "3c",
 * because an insert always extends the number it was anchored to.
 */
export function nextInsertSerial(existingSerials, afterSerial) {
  const anchor = parseSerial(afterSerial);
  if (!anchor) throw new Error(`Cannot insert after an invalid serial: ${afterSerial}`);
  const used = new Set(
    (existingSerials || [])
      .map(parseSerial)
      .filter((p) => p && p.num === anchor.num && p.suffix)
      .map((p) => p.suffix),
  );
  let suffix = nextSuffix('');
  while (used.has(suffix)) suffix = nextSuffix(suffix);
  return `${anchor.num}${suffix}`;
}

/**
 * How a serial is written inside a letter number: a bare whole number is padded
 * to two digits, a suffixed one is left exactly as the register has it.
 */
export function formatSerialForLetter(serial) {
  const raw = String(serial ?? '').trim();
  const p = parseSerial(raw);
  if (!p) return raw;
  // The suffix is echoed exactly as the register has it — this office writes
  // both 82a and 82A, and the number should read back the way it was entered.
  if (p.suffix) return raw.replace(/^(\d+)/, (m) => String(parseInt(m, 10)));
  return String(p.num).padStart(2, '0');
}

/**
 * One letter can answer several, so `replyOfSerial` holds a list: "3, 12, 45a".
 * A single serial is simply a list of one. Repeats are dropped.
 */
export function parseSerialList(value) {
  const seen = new Set();
  return String(value ?? '').split(/[,;&\s]+/).filter((s) => {
    const key = s.toLowerCase();
    if (!s || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** The same list as it is stored, or null when it names nothing. */
export const formatSerialList = (value) => parseSerialList(value).join(', ') || null;

/* ---------------- outward sequence ---------------- */

export function nextOutwardSequence(existingSequences) {
  let max = 0;
  for (const s of existingSequences || []) {
    const p = parseSerial(s);
    if (p && p.num > max) max = p.num;
  }
  return formatOutwardSequence(String(max + 1));
}

/** Inserting after sequence 02 extends it to 02a rather than bumping to 03. */
export function nextInsertOutwardSequence(existingSequences, afterSequence) {
  const anchor = parseSerial(afterSequence);
  if (!anchor) throw new Error(`Cannot insert after an invalid sequence: ${afterSequence}`);
  const used = new Set(
    (existingSequences || [])
      .map(parseSerial)
      .filter((p) => p && p.num === anchor.num && p.suffix)
      .map((p) => p.suffix),
  );
  let suffix = nextSuffix('');
  while (used.has(suffix)) suffix = nextSuffix(suffix);
  return formatOutwardSequence(`${anchor.num}${suffix}`);
}

export function formatOutwardSequence(sequence) {
  const p = parseSerial(sequence);
  if (!p) return String(sequence ?? '');
  return `${String(p.num).padStart(2, '0')}${p.suffix}`;
}

/**
 * Recompute every outward letter's sequence in register order. Run after a
 * reorder or a bulk edit. Returns only the rows whose sequence actually moved,
 * so a no-op replan writes nothing.
 */
export function planOutwardSequences(letters) {
  const outward = (letters || [])
    .filter((l) => l.category === 'OUTWARD')
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  const changes = [];
  outward.forEach((letter, i) => {
    const next = formatOutwardSequence(String(i + 1));
    if (letter.outwardSequence !== next) {
      changes.push({ id: letter.id, outwardSequence: next, previous: letter.outwardSequence ?? null });
    }
  });
  return changes;
}

/* ---------------- the letter number itself ---------------- */

/** April–March financial year of a date, written 25-26. */
export function financialYear(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getUTCFullYear();
  const start = d.getUTCMonth() + 1 >= 4 ? y : y - 1;
  return `${String(start % 100).padStart(2, '0')}-${String((start + 1) % 100).padStart(2, '0')}`;
}

/**
 * Build the number a letter is filed under.
 *
 *   OUTWARD          {projectNumber}/{projectCode}/{serial}/{sequence}
 *                    e.g. 376/GSIR2305R/02/02
 *   INWARD / OTHER   the sender's own reference, typed in as received. These
 *                    are never generated; the serial is used only when no
 *                    reference was given at all.
 *
 * A register may carry its own `outwardFormat` template — the placeholders are
 * {projectNumber} {projectCode} {serial} {sequence} {fy} — for an office whose
 * older letters were written a different way.
 */
export function buildLetterNumber({
  category,
  serialLabel,
  projectNumber,
  projectCode,
  outwardSequence,
  outwardFormat = '',
  letterDate = null,
  manualNumber = '',
}) {
  const manual = String(manualNumber ?? '').trim();
  if (category !== 'OUTWARD') return manual || formatSerialForLetter(serialLabel);
  if (manual) return manual;

  const serial = formatSerialForLetter(serialLabel);
  const sequence = formatOutwardSequence(outwardSequence ?? '');
  const template = String(outwardFormat || '').trim();
  if (template) {
    return template
      .replaceAll('{projectNumber}', String(projectNumber ?? ''))
      .replaceAll('{projectCode}', String(projectCode ?? ''))
      .replaceAll('{serial}', serial)
      .replaceAll('{sequence}', sequence)
      .replaceAll('{fy}', letterDate ? financialYear(letterDate) : '');
  }
  return [projectNumber, projectCode, serial, sequence].map((x) => String(x ?? '')).join('/');
}

/**
 * Read an outward sequence back out of a number the admin typed by hand, so the
 * counter carries on from the edited point instead of repeating it.
 */
export function deriveOutwardSequence(letterNumber) {
  const parts = String(letterNumber ?? '').split('/').map((s) => s.trim()).filter(Boolean);
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    if (parseSerial(parts[i])) return formatOutwardSequence(parts[i]);
  }
  return null;
}

const PROJECT_CODE_RE = /^[a-z]{2,}\d{2,}[a-z]*$/i;

/**
 * The sequence in a number written in this office's own format, or null.
 *
 * Stricter than deriveOutwardSequence, because the counter carries on from the
 * answer: an outward letter filed under somebody else's reference, such as
 * PB/4345/2025, must not send the counter to 2026.
 */
export function readOutwardSequence(letterNumber, outwardFormat = '') {
  const number = String(letterNumber ?? '').trim();
  const template = String(outwardFormat || '').trim();
  if (template.includes('{sequence}')) {
    const fields = { serial: '\\d+[a-z]*', sequence: '(\\d+[a-z]*)', fy: '[\\d-]*' };
    const pattern = template.split(/(\{\w+\})/).map((part) => {
      const field = /^\{(\w+)\}$/.exec(part);
      return field ? (fields[field[1]] ?? '.+?') : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('');
    const m = new RegExp(`^${pattern}$`, 'i').exec(number);
    if (m) return formatOutwardSequence(m[1]);
  }

  // {projectNumber}/{projectCode}/{serial}/{sequence}, or the older house style
  // that ends the same way with the project code somewhere before it
  const parts = number.split('/').map((s) => s.trim());
  if (parts.length < 4 || !parseSerial(parts.at(-1)) || !parseSerial(parts.at(-2))) return null;
  const ours = (parts.length === 4 && /^\d+$/.test(parts[0]))
    || parts.slice(0, -2).some((s) => PROJECT_CODE_RE.test(s));
  return ours ? formatOutwardSequence(parts.at(-1)) : null;
}

/**
 * The sequence an outward letter really holds. The number on the letter is the
 * fact; the stored sequence is used only when the number does not show one.
 */
export function outwardSequenceOf(letter, outwardFormat = '') {
  return readOutwardSequence(letter.letterNumber, outwardFormat) ?? letter.outwardSequence ?? null;
}

/** Every outward sequence in use in a register, for the next-number functions. */
export function outwardSequencesOf(letters, outwardFormat = '') {
  return (letters || [])
    .filter((l) => l.category === 'OUTWARD')
    .map((l) => outwardSequenceOf(l, outwardFormat))
    .filter(Boolean);
}

/**
 * A sortOrder that lands strictly between two rows, so an inserted letter sits
 * where it belongs without touching any other row. With no row after it, it
 * goes a whole step past the anchor.
 */
export function sortOrderBetween(before, after) {
  const a = Number.isFinite(before) ? before : 0;
  if (!Number.isFinite(after)) return a + 1000;
  return a + (after - a) / 2;
}

export const SERIAL_PATTERN = SERIAL_RE;
