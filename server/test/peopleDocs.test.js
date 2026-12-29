import test from 'node:test';
import assert from 'node:assert/strict';
import { renameInDocs, handOverDocs, swapInText } from '../src/lib/peopleDocs.js';

const docs = () => ({
  'dpr:v4:team': ['Aum', 'Rahul'],
  'dpr:v4:former': ['Old'],
  'dpr:v4:profiles': { Rahul: { phone: '1' } },
  'dpr:v4:library': { stages: [], tasks: [{ id: 't1', owner: 'Rahul' }, { id: 't2' }] },
  'dpr:v4:assign': {
    'p|1': { owner: 'Rahul', status: 'In progress' },
    'p|2': { owner: 'Rahul', status: 'Submitted', history: [{ by: 'Rahul' }] },
    'p|3': { owner: 'Aum' },
  },
  'dpr:v4:mpr': { 'p|2026-11': { owner: 'Rahul', submitted: '2026-11-09' }, 'p|2026-12': { owner: 'Rahul' } },
  'dpr:v4:projects': [{ id: 'p', mprOwner: 'Rahul', rfpTeam: [{ id: 'r', name: 'Rahul' }] }],
  'dpr:v4:meetings': { p: [
    { id: 'a', by: 'Rahul', date: '2026-12-01', momSubmitted: '2026-12-02', attendees: 'Rahul, Rahulkumar' },
    { id: 'b', by: 'Rahul', date: '2026-12-30', attendees: 'Rahul, Rahulkumar' },
  ] },
  'dpr:v4:expenses': [{ id: 'e', emp: 'Rahul' }],
});

test('a rename reaches every document and leaves similar names alone', () => {
  const before = docs();
  const out = renameInDocs(before, 'Rahul', 'Rahul P');
  assert.deepEqual(before, docs(), 'the originals are not changed');
  assert.deepEqual(out['dpr:v4:team'], ['Aum', 'Rahul P']);
  assert.deepEqual(out['dpr:v4:profiles'], { 'Rahul P': { phone: '1' } });
  assert.equal(out['dpr:v4:assign']['p|2'].history[0].by, 'Rahul P');
  assert.equal(out['dpr:v4:assign']['p|3'].owner, 'Aum');
  assert.equal(out['dpr:v4:meetings'].p[0].attendees, 'Rahul P, Rahulkumar');
  assert.equal(out['dpr:v4:expenses'][0].emp, 'Rahul P');
  assert.equal(out['dpr:v4:projects'][0].rfpTeam[0].name, 'Rahul P');
});

test('a handover moves open work only, unless finished work is asked for', () => {
  const out = handOverDocs(docs(), 'Rahul', 'Neha', { today: '2026-12-29' });
  assert.deepEqual(out['dpr:v4:team'], ['Aum', 'Neha']);
  assert.deepEqual(out['dpr:v4:former'], ['Old', 'Rahul']);
  assert.equal(out['dpr:v4:assign']['p|1'].owner, 'Neha');
  assert.equal(out['dpr:v4:assign']['p|2'].owner, 'Rahul');
  assert.equal(out['dpr:v4:mpr']['p|2026-11'].owner, 'Rahul');
  assert.equal(out['dpr:v4:mpr']['p|2026-12'].owner, 'Neha');
  assert.equal(out['dpr:v4:meetings'].p[0].by, 'Rahul');
  assert.equal(out['dpr:v4:meetings'].p[0].attendees, 'Rahul, Rahulkumar');
  assert.equal(out['dpr:v4:meetings'].p[1].attendees, 'Neha, Rahulkumar');
  assert.equal(out['dpr:v4:expenses'], undefined, 'expenses stay with who spent them');
  assert.equal(out['dpr:v4:profiles'], undefined);
});

test('finished work handed over still credits who finished it', () => {
  const r = handOverDocs(docs(), 'Rahul', 'Neha', { finished: true, today: '2026-12-29' })['dpr:v4:assign']['p|2'];
  assert.equal(r.owner, 'Neha');
  assert.equal(r.doneBy, 'Rahul');
  assert.equal(r.history[0].by, 'Rahul');
});

test('a name with special characters is matched as text', () => {
  assert.equal(swapInText('A. (Raj) and Raj', 'Raj', '$& Jay'), 'A. ($& Jay) and $& Jay');
});
