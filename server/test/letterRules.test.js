import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveReplyFields, resolveActionFields, resolveSubmission, resolveReview,
  healReplyLinks, displayStatus, parseLetterDate, replyDeadline, restartsReplyClock,
} from '../src/lib/letterRules.js';

const NOW = new Date('2026-11-30T12:00:00Z');

test('an outward letter has no reply state at all', () => {
  assert.deepEqual(
    resolveReplyFields({ category: 'OUTWARD', needsReply: true, repliedAt: NOW }),
    { needsReply: null, repliedAt: null },
  );
});

test('null and false are different things on an inward letter', () => {
  // null = does not apply; false = applies, no reply wanted
  assert.deepEqual(resolveReplyFields({ category: 'INWARD', needsReply: null }), { needsReply: null, repliedAt: null });
  assert.deepEqual(resolveReplyFields({ category: 'INWARD', needsReply: false }), { needsReply: false, repliedAt: null });
});

test('marking replied stamps the time, reopening clears it', () => {
  const a = resolveReplyFields({ category: 'INWARD', needsReply: true, repliedAt: null, markReplied: true });
  assert.equal(a.needsReply, true);
  assert.ok(a.repliedAt instanceof Date);
  const b = resolveReplyFields({ category: 'INWARD', needsReply: true, repliedAt: NOW, markReplied: false });
  assert.equal(b.repliedAt, null);
});

test('assigning an action starts a fresh pending cycle and forces a reply', () => {
  const r = resolveActionFields({ category: 'INWARD', actionType: 'REPLY', current: {} });
  assert.equal(r.actionType, 'REPLY');
  assert.equal(r.actionStatus, 'PENDING');
  assert.equal(r.needsReply, true);
  assert.equal(r.employeeRemark, '');
});

test('changing the action restarts the cycle and drops the old answer', () => {
  const r = resolveActionFields({
    category: 'INWARD', actionType: 'FOLLOW_UP',
    current: { actionType: 'REPLY', actionStatus: 'CLOSE', employeeRemark: 'answered the other question' },
  });
  assert.equal(r.actionStatus, 'PENDING');
  assert.equal(r.employeeRemark, '');
});

test('re-setting the same action leaves the cycle where it is', () => {
  const r = resolveActionFields({
    category: 'INWARD', actionType: 'REPLY',
    current: { actionType: 'REPLY', actionStatus: 'PENDING', employeeRemark: 'half written' },
  });
  assert.equal(r.actionStatus, 'PENDING');
  assert.equal(r.employeeRemark, undefined, 'the remark in progress is untouched');
});

test('an outward letter can never be given an action', () => {
  const r = resolveActionFields({ category: 'OUTWARD', actionType: 'REPLY', current: {} });
  assert.equal(r.actionType, null);
  assert.equal(r.actionStatus, null);
});

test('only the person it was referred to may submit', () => {
  const letter = { referredToUserId: 'u1', actionStatus: 'PENDING' };
  assert.equal(resolveSubmission({ letter, userId: 'u2', remark: 'x' }).code, 403);
  assert.equal(resolveSubmission({ letter: { ...letter, referredToUserId: null }, userId: 'u2', remark: 'x' }).code, 403);
  assert.equal(resolveSubmission({ letter, userId: 'u1', remark: 'x' }).ok, true);
});

test('submitting is closing — there is no waiting room', () => {
  const r = resolveSubmission({ letter: { referredToUserId: 'u1', actionStatus: 'PENDING' }, userId: 'u1', remark: ' spoke to the EE ', now: NOW });
  assert.equal(r.ok, true);
  assert.equal(r.data.actionStatus, 'CLOSE');
  assert.equal(r.data.employeeRemark, 'spoke to the EE');
  assert.equal(r.data.repliedAt, NOW);
});

test('a submission needs a remark, and only while pending', () => {
  const letter = { referredToUserId: 'u1', actionStatus: 'PENDING' };
  assert.equal(resolveSubmission({ letter, userId: 'u1', remark: '   ' }).code, 400);
  assert.equal(resolveSubmission({ letter, userId: 'u1', remark: 'x'.repeat(4001) }).code, 400);
  assert.equal(resolveSubmission({ letter: { ...letter, actionStatus: 'CLOSE' }, userId: 'u1', remark: 'x' }).code, 409);
});

test('the optional admin review approves or sends back', () => {
  const letter = { actionStatus: 'COMPLETED', repliedAt: null };
  assert.equal(resolveReview({ letter, approve: true, now: NOW }).data.actionStatus, 'CLOSE');
  assert.equal(resolveReview({ letter, approve: false }).data.actionStatus, 'PENDING');
  assert.equal(resolveReview({ letter: { actionStatus: 'PENDING' }, approve: true }).code, 409);
});

test('a reply link closes the letter it points at', () => {
  const letters = [
    { id: 'a', category: 'INWARD', serialLabel: '3', needsReply: true, repliedAt: null, actionType: 'REPLY', actionStatus: 'PENDING', replyOfSerial: null },
    { id: 'b', category: 'OUTWARD', serialLabel: '4', needsReply: null, repliedAt: null, actionType: null, actionStatus: null, replyOfSerial: '3' },
  ];
  const changes = healReplyLinks(letters, NOW);
  const a = changes.find((c) => c.id === 'a');
  assert.ok(a, 'the inward letter was closed');
  assert.equal(a.repliedAt, NOW);
  assert.equal(a.actionStatus, 'CLOSE');
});

test('removing the reply reopens the letter it pointed at', () => {
  const letters = [
    { id: 'a', category: 'INWARD', serialLabel: '3', needsReply: true, repliedAt: NOW, actionType: null, actionStatus: null, employeeRemark: '', replyOfSerial: null },
    { id: 'b', category: 'OUTWARD', serialLabel: '4', needsReply: null, repliedAt: null, actionType: null, actionStatus: null, replyOfSerial: null },
  ];
  const changes = healReplyLinks(letters, NOW);
  assert.deepEqual(changes.find((c) => c.id === 'a'), { id: 'a', repliedAt: null, reason: 'the reply that pointed at it is gone' });
});

test('a person who answered it by hand is not reopened', () => {
  const letters = [
    { id: 'a', category: 'INWARD', serialLabel: '3', needsReply: true, repliedAt: NOW, actionType: 'REPLY', actionStatus: 'CLOSE', employeeRemark: 'called them', replyOfSerial: null },
  ];
  assert.deepEqual(healReplyLinks(letters, NOW), []);
});

test('healing is idempotent — a register in order writes nothing', () => {
  const letters = [
    { id: 'a', category: 'INWARD', serialLabel: '3', needsReply: true, repliedAt: NOW, actionType: null, actionStatus: null, employeeRemark: '', replyOfSerial: null },
    { id: 'b', category: 'OUTWARD', serialLabel: '4', needsReply: null, repliedAt: null, actionType: null, actionStatus: null, replyOfSerial: '3' },
  ];
  assert.deepEqual(healReplyLinks(letters, NOW), []);
});

test('healing strips reply state that should never have been on an outward row', () => {
  const letters = [{ id: 'z', category: 'OUTWARD', serialLabel: '9', needsReply: true, repliedAt: NOW, actionType: null, actionStatus: null, replyOfSerial: null }];
  assert.deepEqual(healReplyLinks(letters, NOW), [
    { id: 'z', needsReply: null, repliedAt: null, reason: 'outward carries no reply state' },
  ]);
});

test('the register shows one status per row', () => {
  assert.equal(displayStatus({ category: 'OUTWARD' }).label, '—');
  assert.equal(displayStatus({ category: 'INWARD', actionType: 'FOLLOW_UP', actionStatus: 'PENDING' }).label, 'Follow Up · Pending');
  assert.equal(displayStatus({ category: 'INWARD', actionType: 'REPLY', actionStatus: 'PENDING' }).label, 'Reply · Pending');
  assert.equal(displayStatus({ category: 'INWARD', actionType: 'REPLY', actionStatus: 'COMPLETED' }).label, 'Completed');
  assert.equal(displayStatus({ category: 'INWARD', actionType: 'REPLY', actionStatus: 'CLOSE' }).label, 'Close');
  assert.equal(displayStatus({ category: 'INWARD', needsReply: true, repliedAt: NOW }).label, 'Reply Done');
  assert.equal(displayStatus({ category: 'INWARD', needsReply: true }).label, 'Yes — Pending');
  assert.equal(displayStatus({ category: 'INWARD', needsReply: false }).label, 'No');
  assert.equal(displayStatus({ category: 'OTHER', needsReply: null }).label, '—');
});

test('dates are read in every shape the register uses', () => {
  assert.equal(parseLetterDate('10/08/2023').toISOString(), '2023-08-10T12:00:00.000Z');
  assert.equal(parseLetterDate('2023-08-10').toISOString(), '2023-08-10T12:00:00.000Z');
  assert.equal(parseLetterDate('2023-08-10T05:30:00.000Z').toISOString(), '2023-08-10T05:30:00.000Z');
  assert.equal(parseLetterDate('1/8/2023').toISOString(), '2023-08-01T12:00:00.000Z');
  assert.equal(parseLetterDate(''), null);
  assert.equal(parseLetterDate(null), null);
  assert.equal(parseLetterDate('31/02/2023'), undefined, 'an impossible day is rejected, not rolled over');
  assert.equal(parseLetterDate('rubbish'), undefined);
});

test('a date typed as dd/mm/yyyy still reads as that day in India', () => {
  const d = parseLetterDate('01/04/2026');
  const inIndia = new Date(d.getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
  assert.equal(inIndia, '2026-04-01');
});

test('one reply closes every letter it lists, and dropping one reopens only that one', () => {
  const inward = (id, serialLabel) => ({ id, category: 'INWARD', serialLabel, needsReply: true, repliedAt: null, actionType: null, actionStatus: null, employeeRemark: '', replyOfSerial: null });
  const reply = { id: 'r', category: 'OUTWARD', serialLabel: '20', needsReply: null, repliedAt: null, actionType: null, actionStatus: null, replyOfSerial: '3, 12a' };
  const closed = healReplyLinks([inward('a', '3'), inward('b', '12A'), inward('c', '1'), reply], NOW);
  assert.deepEqual(closed.map((c) => c.id), ['a', 'b'], 'and not 1 or 12 by partial match');

  const answered = [inward('a', '3'), inward('b', '12a')].map((l) => ({ ...l, repliedAt: NOW }));
  const after = healReplyLinks([...answered, { ...reply, replyOfSerial: '3' }], NOW);
  assert.deepEqual(after.map((c) => [c.id, c.repliedAt]), [['b', null]]);
});

test('a waiting letter counts down seven days, then goes late', () => {
  const l = { category: 'INWARD', needsReply: true, repliedAt: null, awaitingSince: new Date('2026-12-21T06:00:00Z') };
  const left = (iso) => replyDeadline(l, new Date(iso)).daysLeft;
  assert.equal(left('2026-12-21T10:00:00Z'), 7);
  assert.equal(left('2026-12-26T10:00:00Z'), 2);
  assert.equal(left('2026-12-28T10:00:00Z'), 0);
  assert.equal(left('2026-12-28T19:00:00Z'), -1, 'the day turns at midnight in India');
  assert.equal(replyDeadline(l, NOW).dueOn.slice(0, 10), '2026-12-28');
});

test('the deadline falls back to the letter date, and goes once answered', () => {
  const l = { category: 'INWARD', needsReply: true, repliedAt: null, letterDate: new Date('2026-11-28T12:00:00Z') };
  assert.equal(replyDeadline(l, NOW).daysLeft, 5);
  assert.equal(replyDeadline({ ...l, repliedAt: NOW }, NOW), null);
  assert.equal(replyDeadline({ category: 'OUTWARD', letterDate: NOW }, NOW), null);
});

test('the clock restarts for a new person or action, not for a correction', () => {
  const l = { category: 'INWARD', needsReply: true, repliedAt: null, referredTo: 'Aum', referredToUserId: 'u1', actionType: 'REPLY', actionStatus: 'PENDING' };
  assert.equal(restartsReplyClock({ ...l, needsReply: null, actionType: null, actionStatus: null }, l), true);
  assert.equal(restartsReplyClock(l, { ...l, subject: 'corrected' }), false);
  assert.equal(restartsReplyClock(l, { ...l, referredTo: 'Outside Person', referredToUserId: null }), true);
  assert.equal(restartsReplyClock(l, { ...l, actionType: 'FOLLOW_UP' }), true);
  assert.equal(restartsReplyClock(l, { ...l, repliedAt: NOW, actionStatus: 'CLOSE' }), false);
});

test('a letter marked as needing a reply can be answered without an action on it', () => {
  const letter = { category: 'INWARD', referredToUserId: 'u1', needsReply: true, repliedAt: null, actionType: null, actionStatus: null };
  const r = resolveSubmission({ letter, userId: 'u1', remark: 'sent', now: NOW });
  assert.equal(r.ok, true);
  assert.equal('actionStatus' in r.data, false, 'no action is invented for it');
  assert.equal(r.data.repliedAt, NOW);
  assert.equal(resolveSubmission({ letter: { ...letter, repliedAt: NOW }, userId: 'u1', remark: 'x' }).code, 409);
});
