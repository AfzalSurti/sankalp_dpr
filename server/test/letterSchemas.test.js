import { test } from 'node:test';
import assert from 'node:assert/strict';
import { letterBody, letterPatch, letterInsert } from '../src/lib/letterSchemas.js';

// What the Edit form sends when Action, Needs a reply and Referred To are set.
const editForm = {
  category: 'INWARD', letterDate: '2026-12-30', letterNumber: 'PB/3741/202',
  actionType: 'FOLLOW_UP', replyOfSerial: null, sentBy: 'EE, District (R&B) Division, Vadodara',
  sentTo: 'Executive Engineer', subject: 'Confirmation of Proposed Profile', ccTo: 'Deputy EE',
  referredToUserId: 'cuid123', subjectCategory: 'Utility', needsReply: true, remark: '', letterLinkUrl: null,
};

test('the edit form body is accepted (this threw before: .partial() after .superRefine())', () => {
  const r = letterPatch.safeParse(editForm);
  assert.equal(r.success, true, JSON.stringify(r.error?.issues));
  assert.equal(r.data.actionType, 'FOLLOW_UP');
});

test('an edit may send only some fields', () => {
  assert.equal(letterPatch.safeParse({ remark: 'checked' }).success, true);
});

test('the outward rules still apply to an edit', () => {
  const r = letterPatch.safeParse({ category: 'OUTWARD', actionType: 'REPLY' });
  assert.equal(r.success, false);
  assert.match(r.error.issues[0].message, /cannot carry an action/);
});

test('a new letter still needs a category', () => {
  assert.equal(letterBody.safeParse({ subject: 'x' }).success, false);
  assert.equal(letterBody.safeParse({ category: 'INWARD' }).success, true);
});

test('insert-after needs the serial it goes after, and keeps the letter fields', () => {
  assert.equal(letterInsert.safeParse({ category: 'INWARD' }).success, false);
  const r = letterInsert.safeParse({ afterSerial: '3', category: 'INWARD', subject: 's' });
  assert.equal(r.success, true);
  assert.equal(r.data.subject, 's');
});
