/**
 * Conformance against the office's real register — 7 projects, 1,078 letters
 * exported from the existing system.
 *
 * The point of these tests is not that every historical number can be
 * regenerated: a paper register that ran for three years contains letters filed
 * under the counterparty's own reference, an older house format, and the odd
 * typo. Those are preserved exactly as they were written. What must hold is
 * that the generator agrees with the office's current convention, and that the
 * register's own structure — serials, ordering, sequences — is sound.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildLetterNumber, parseSerial, compareSerials,
  formatOutwardSequence, deriveOutwardSequence, nextWholeSerial,
} from '../src/lib/numbering.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = path.join(here, 'fixtures-letters.json');
const data = fs.existsSync(fixture) ? JSON.parse(fs.readFileSync(fixture, 'utf8')) : null;
const skip = data ? false : 'fixtures-letters.json not present';

test('the fixture is the full register', { skip }, () => {
  assert.equal(data.length, 7);
  assert.equal(data.reduce((n, p) => n + p.letters.length, 0), 1078);
});

test('every serial in the register parses', { skip }, () => {
  const bad = [];
  for (const p of data) {
    for (const l of p.letters) if (!parseSerial(l.serialLabel)) bad.push(`${p.projectNumber}:${l.serialLabel}`);
  }
  assert.deepEqual(bad, []);
});

test('serials are unique within each register', { skip }, () => {
  for (const p of data) {
    const seen = new Set();
    for (const l of p.letters) {
      const k = parseSerial(l.serialLabel);
      const norm = `${k.num}${k.suffix}`;
      assert.ok(!seen.has(norm), `${p.projectNumber} has serial ${l.serialLabel} twice`);
      seen.add(norm);
    }
  }
});

test('display order agrees with serial order in every register', { skip }, () => {
  for (const p of data) {
    const bySort = [...p.letters].sort((a, b) => a.sortOrder - b.sortOrder).map((l) => l.serialLabel);
    const bySerial = [...bySort].sort(compareSerials);
    assert.deepEqual(bySort, bySerial, `register ${p.projectNumber} is out of order`);
  }
});

test('the generator matches the office convention on the letters that follow it', { skip }, () => {
  let followsConvention = 0;
  let reproduced = 0;
  for (const p of data) {
    for (const l of p.letters) {
      if (l.category !== 'OUTWARD' || !l.letterNumber) continue;
      // the current house style: number/code/serial/sequence
      if (!new RegExp(`^${p.projectNumber}/${p.projectCode}/`).test(l.letterNumber)) continue;
      followsConvention += 1;
      const built = buildLetterNumber({
        category: 'OUTWARD', serialLabel: l.serialLabel, projectNumber: p.projectNumber,
        projectCode: p.projectCode, outwardSequence: l.outwardSequence,
      });
      if (built.toLowerCase() === l.letterNumber.toLowerCase()) reproduced += 1;
    }
  }
  assert.ok(followsConvention > 550, `expected most outward letters in house style, got ${followsConvention}`);
  const rate = reproduced / followsConvention;
  assert.ok(rate > 0.97, `generator reproduced only ${(rate * 100).toFixed(1)}% of house-style numbers`);
});

test('the outward counter can be read back out of a printed number', { skip }, () => {
  let ok = 0;
  let total = 0;
  for (const p of data) {
    for (const l of p.letters) {
      if (l.category !== 'OUTWARD' || !l.letterNumber || !l.outwardSequence) continue;
      total += 1;
      if (deriveOutwardSequence(l.letterNumber) === formatOutwardSequence(l.outwardSequence)) ok += 1;
    }
  }
  assert.ok(ok / total > 0.98, `recovered only ${ok}/${total}`);
});

test('a new letter continues past the highest serial in each register', { skip }, () => {
  // The next whole number is one past the highest already used, which is lower
  // than the letter count wherever the register carries suffixed inserts.
  const expected = { 376: '383', 397: '346', 421: '90', 422: '137', 424: '12', 428: '7', 431: '2' };
  for (const p of data) {
    const next = nextWholeSerial(p.letters.map((l) => l.serialLabel));
    if (expected[p.projectNumber]) {
      assert.equal(next, expected[p.projectNumber], `register ${p.projectNumber}`);
    }
    assert.ok(Number(next) > 0);
  }
});

test('OUTWARD letters never carry a reply flag, per the register', { skip }, () => {
  for (const p of data) {
    for (const l of p.letters) {
      if (l.category !== 'OUTWARD') continue;
      assert.equal(l.needsReply ?? null, null, `${p.projectNumber}/${l.serialLabel} has needsReply set`);
      assert.equal(l.actionType ?? null, null, `${p.projectNumber}/${l.serialLabel} has an action`);
    }
  }
});
