import test from 'node:test';
import assert from 'node:assert/strict';
import { merge3 } from '../../web/src/merge.js';
import { createStorage } from '../../web/src/storage.js';

test('two people changing different things both keep their change', () => {
  const base = { a: { x: 1, y: 1 }, b: 1 };
  assert.deepEqual(merge3(base, { a: { x: 2, y: 1 }, b: 1 }, { a: { x: 1, y: 3 }, b: 1, c: 5 }), { a: { x: 2, y: 3 }, b: 1, c: 5 });
});
test('rows are matched by id, and a deletion is kept', () => {
  const base = [{ id: 1, n: 'a' }, { id: 2, n: 'b' }];
  assert.deepEqual(merge3(base, [{ id: 1, n: 'A' }], [...base, { id: 3 }]), [{ id: 1, n: 'A' }, { id: 3 }]);
});
test('a list of names takes additions and removals from both sides', () => {
  assert.deepEqual(merge3(['a', 'b'], ['a', 'b', 'c'], ['b', 'd']), ['b', 'c', 'd']);
});

/** A server that keeps versions the way the real one does. */
function server(data) {
  const s = { data, version: 1, down: false, puts: 0 };
  s.api = {
    get: async (p) => (p.endsWith('versions') ? { versions: { k: s.version } } : { data: s.data, version: s.version }),
    put: async (_p, body) => {
      s.puts += 1;
      if (s.down) throw Object.assign(new Error('down'), { status: 502 });
      if (body.version !== s.version) throw Object.assign(new Error('x'), { status: 409, payload: { data: s.data, currentVersion: s.version } });
      s.data = body.data; s.version += 1; return { version: s.version };
    },
  };
  return s;
}
async function page(s) {
  const p = {};
  p.store = createStorage({ api: s.api, onRemote: (_k, apply) => { p.state = apply(p.state); } });
  p.state = await p.store.get('k');
  p.edit = (o) => { p.state = { ...p.state, ...o }; return p.store.set('k', p.state); };
  return p;
}

test('a save from an old copy keeps the other person\'s work, and later saves do too', async () => {
  const s = server({ aum: 'old', rahul: 'old' });
  const [office, aum] = [await page(s), await page(s)];
  await aum.edit({ aum: 'phone 98' });
  await office.edit({ rahul: 'new' });
  assert.deepEqual(s.data, { aum: 'phone 98', rahul: 'new' });
  assert.equal(office.state.aum, 'phone 98');
  await office.edit({ rahul: 'newer' });
  assert.deepEqual(s.data, { aum: 'phone 98', rahul: 'newer' });
});
test('fast saves in a row go in order, and an add then remove stays removed', async () => {
  const s = server({});
  const p = await page(s);
  const one = p.edit({ a: 1 });
  const { a, ...rest } = p.state; void a;
  p.state = rest;
  await Promise.all([one, p.store.set('k', p.state)]);
  assert.deepEqual(s.data, {});
});
test('what could not be sent goes with the next try, and survives a refresh', async () => {
  const s = server({ a: 1 });
  const [p, other] = [await page(s), await page(s)];
  s.down = true;
  await assert.rejects(p.edit({ a: 2 }));
  s.down = false;
  await other.edit({ b: 9 });
  await p.store.refresh();
  assert.deepEqual(p.state, { a: 2, b: 9 });
  await p.store.set('k', p.state);
  assert.deepEqual(s.data, { a: 2, b: 9 });
});
test('nothing is written when nothing changed, or when it was never read', async () => {
  const s = server({ a: 1 });
  const p = await page(s);
  await p.store.set('k', { a: 1 });
  await p.store.set('other', { a: 5 });
  assert.equal(s.puts, 0);
});
