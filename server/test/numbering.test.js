import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseSerial, isValidSerial, nextSuffix, compareSerials,
  nextWholeSerial, nextInsertSerial, formatSerialForLetter,
  nextOutwardSequence, nextInsertOutwardSequence, formatOutwardSequence,
  planOutwardSequences, buildLetterNumber, deriveOutwardSequence,
  sortOrderBetween, financialYear, parseSerialList, formatSerialList,
  readOutwardSequence, outwardSequencesOf,
} from '../src/lib/numbering.js';

test('parseSerial accepts a whole number and a letter suffix', () => {
  assert.deepEqual(parseSerial('12'), { num: 12, suffix: '' });
  assert.deepEqual(parseSerial('3a'), { num: 3, suffix: 'a' });
  assert.deepEqual(parseSerial('3A'), { num: 3, suffix: 'a' });
  assert.deepEqual(parseSerial(' 7b '), { num: 7, suffix: 'b' });
  assert.equal(parseSerial('a3'), null);
  assert.equal(parseSerial(''), null);
  assert.equal(parseSerial('3-a'), null);
  assert.equal(isValidSerial('3aa'), true);
});

test('nextSuffix rolls into a second letter past z', () => {
  assert.equal(nextSuffix(''), 'a');
  assert.equal(nextSuffix('a'), 'b');
  assert.equal(nextSuffix('y'), 'z');
  assert.equal(nextSuffix('z'), 'aa');
  assert.equal(nextSuffix('az'), 'ba');
  assert.equal(nextSuffix('zz'), 'aaa');
});

test('serials sort so 3a lands between 3 and 4', () => {
  const sorted = ['4', '3a', '10', '3', '3b', '1'].sort(compareSerials);
  assert.deepEqual(sorted, ['1', '3', '3a', '3b', '4', '10']);
});

test('nextWholeSerial takes one past the highest whole number', () => {
  assert.equal(nextWholeSerial(['1', '2', '3a', '5b']), '6');
  assert.equal(nextWholeSerial([]), '1');
  assert.equal(nextWholeSerial(['7']), '8');
  // a gap left by a deleted letter is never reused
  assert.equal(nextWholeSerial(['1', '2', '9']), '10');
});

test('nextInsertSerial extends the serial it is anchored to', () => {
  assert.equal(nextInsertSerial(['1', '2', '3', '4'], '3'), '3a');
  assert.equal(nextInsertSerial(['1', '3', '3a', '4'], '3'), '3b');
  assert.equal(nextInsertSerial(['3', '3a', '3b'], '3'), '3c');
  // anchoring on an already-suffixed row still extends its number
  assert.equal(nextInsertSerial(['3', '3a'], '3a'), '3b');
  assert.throws(() => nextInsertSerial(['1'], 'x'), /invalid serial/);
});

test('nextInsertSerial rolls past z', () => {
  const used = ['3', ...Array.from({ length: 26 }, (_, i) => `3${String.fromCharCode(97 + i)}`)];
  assert.equal(nextInsertSerial(used, '3'), '3aa');
});

test('formatSerialForLetter pads a whole number, leaves a suffixed one alone', () => {
  assert.equal(formatSerialForLetter('1'), '01');
  assert.equal(formatSerialForLetter('9'), '09');
  assert.equal(formatSerialForLetter('12'), '12');
  assert.equal(formatSerialForLetter('123'), '123');
  assert.equal(formatSerialForLetter('3a'), '3a');
});

test('outward sequence counts and pads independently of the serial', () => {
  assert.equal(nextOutwardSequence([]), '01');
  assert.equal(nextOutwardSequence(['01', '02']), '03');
  assert.equal(nextOutwardSequence(['01', '02a', '02']), '03');
  assert.equal(formatOutwardSequence('2'), '02');
  assert.equal(formatOutwardSequence('2a'), '02a');
  assert.equal(formatOutwardSequence('2A'), '02a');
  assert.equal(nextInsertOutwardSequence(['01', '02', '03'], '02'), '02a');
  assert.equal(nextInsertOutwardSequence(['02', '02a'], '02'), '02b');
});

test('buildLetterNumber — outward is project-scoped, never per-year', () => {
  assert.equal(buildLetterNumber({
    category: 'OUTWARD', serialLabel: '2', projectNumber: '376',
    projectCode: 'VDR', outwardSequence: '2',
  }), '376/VDR/02/02');
  assert.equal(buildLetterNumber({
    category: 'OUTWARD', serialLabel: '3a', projectNumber: '397',
    projectCode: 'GPIR2307R', outwardSequence: '14a',
  }), '397/GPIR2307R/3a/14a');
});

test('buildLetterNumber — inward and other keep the sender’s own reference', () => {
  assert.equal(buildLetterNumber({
    category: 'INWARD', serialLabel: '1', manualNumber: 'AB/TC/3558',
  }), 'AB/TC/3558');
  assert.equal(buildLetterNumber({
    category: 'OTHER', serialLabel: '7', manualNumber: 'PB/4535/2023',
  }), 'PB/4535/2023');
  // only when nothing was given does it fall back to the serial
  assert.equal(buildLetterNumber({ category: 'INWARD', serialLabel: '7' }), '07');
});

test('buildLetterNumber — a manual outward number is never overwritten', () => {
  assert.equal(buildLetterNumber({
    category: 'OUTWARD', serialLabel: '2', projectNumber: '376',
    projectCode: 'VDR', outwardSequence: '2', manualNumber: 'GDR/OLD/99',
  }), 'GDR/OLD/99');
});

test('buildLetterNumber — a register may carry its own template', () => {
  assert.equal(buildLetterNumber({
    category: 'OUTWARD', serialLabel: '1', projectNumber: '376',
    projectCode: 'GSIR2305R', outwardSequence: '1',
    outwardFormat: 'GDR/{projectCode}/DPR/{fy}/{projectNumber}/{serial}/{sequence}',
    letterDate: '2023-08-10T12:00:00.000Z',
  }), 'GDR/GSIR2305R/DPR/23-24/376/01/01');
});

test('financialYear runs April to March', () => {
  assert.equal(financialYear('2023-08-10T12:00:00Z'), '23-24');
  assert.equal(financialYear('2024-03-31T12:00:00Z'), '23-24');
  assert.equal(financialYear('2024-04-01T12:00:00Z'), '24-25');
  assert.equal(financialYear('not a date'), '');
});

test('deriveOutwardSequence reads the counter back out of an edited number', () => {
  assert.equal(deriveOutwardSequence('376/VDR/02/07'), '07');
  assert.equal(deriveOutwardSequence('GDR/GSIR2305R/DPR/23-24/376/5/4'), '04');
  assert.equal(deriveOutwardSequence('376/VDR/02/07a'), '07a');
  assert.equal(deriveOutwardSequence('AB/TC/XYZ'), null);
});

test('planOutwardSequences renumbers in register order and reports only real moves', () => {
  const letters = [
    { id: 'a', category: 'OUTWARD', sortOrder: 3, outwardSequence: '09' },
    { id: 'b', category: 'INWARD', sortOrder: 1, outwardSequence: null },
    { id: 'c', category: 'OUTWARD', sortOrder: 2, outwardSequence: '01' },
  ];
  assert.deepEqual(planOutwardSequences(letters), [
    { id: 'a', outwardSequence: '02', previous: '09' },
  ]);
  // already in order -> nothing to write
  assert.deepEqual(planOutwardSequences([
    { id: 'c', category: 'OUTWARD', sortOrder: 1, outwardSequence: '01' },
    { id: 'a', category: 'OUTWARD', sortOrder: 2, outwardSequence: '02' },
  ]), []);
});

test('sortOrderBetween slots a row in without disturbing its neighbours', () => {
  assert.equal(sortOrderBetween(1000, 2000), 1500);
  assert.equal(sortOrderBetween(1000, undefined), 2000);
  assert.equal(sortOrderBetween(1000, 1001), 1000.5);
  // repeated inserts keep producing a strictly-between value
  let lo = 1000; const hi = 1001;
  for (let i = 0; i < 20; i += 1) {
    const mid = sortOrderBetween(lo, hi);
    assert.ok(mid > lo && mid < hi, `insert ${i} stayed between`);
    lo = mid;
  }
});

test('deleting a letter leaves a permanent gap — nothing renumbers', () => {
  const after = ['1', '2', '4', '5'];           // 3 was deleted
  assert.equal(nextWholeSerial(after), '6');     // carries on past the highest
  assert.equal(nextInsertSerial(after, '2'), '2a'); // the gap is not reused
});

test('a reply list reads one serial or several, and drops repeats', () => {
  assert.deepEqual(parseSerialList('3'), ['3']);
  assert.deepEqual(parseSerialList(' 3,12 ; 45a & 12, 45A '), ['3', '12', '45a']);
  assert.deepEqual(parseSerialList(null), []);
  assert.equal(formatSerialList('3,12,3'), '3, 12');
  assert.equal(formatSerialList(' , '), null);
});

test('readOutwardSequence reads our own numbers and ignores other references', () => {
  assert.equal(readOutwardSequence('396/GSPM2301R/275/120'), '120');
  assert.equal(readOutwardSequence('376/VDR/02/07a'), '07a');
  assert.equal(readOutwardSequence('421/GSIR2507R /8/2'), '02');
  assert.equal(readOutwardSequence('GDR/GSIR2305R/DPR/23-24/376/5/4'), '04');
  for (const other of ['PB/4345/2025', 'CB/808/2026', 'TECH/PMC/107/Pt/2023-24/1996', 'GDR/OLD/99', '', null]) {
    assert.equal(readOutwardSequence(other), null, String(other));
  }
});

test('readOutwardSequence follows a register with its own format', () => {
  assert.equal(readOutwardSequence('422/X/26-27/65-136', '{projectNumber}/{projectCode}/{fy}/{sequence}-{serial}'), '65');
  assert.equal(readOutwardSequence('422/GSIR2509R/65/136', '{projectNumber}/{projectCode}/{sequence}/{serial}'), '65');
});

test('next outward follows the number on the letter, not a stale stored count', () => {
  const letters = [
    { category: 'OUTWARD', letterNumber: '396/GSPM2301R/274/119', outwardSequence: '118' },
    { category: 'OTHER', letterNumber: 'TECH/PMC/107/Pt/2023-24/1996', outwardSequence: null },
    { category: 'OUTWARD', letterNumber: '396/GSPM2301R/275/120', outwardSequence: '119' },
  ];
  assert.equal(nextOutwardSequence(outwardSequencesOf(letters)), '121');
});
