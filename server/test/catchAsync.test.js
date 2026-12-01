import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wrapHandler, catchAsync } from '../src/lib/catchAsync.js';

const settle = () => new Promise((r) => setImmediate(r));

test('a rejected async handler reaches next(err) instead of going unhandled', async () => {
  const boom = new Error('db down');
  let got;
  wrapHandler(async () => { throw boom; })({}, {}, (e) => { got = e; });
  await settle();
  assert.equal(got, boom);
});

test('a synchronous throw reaches next(err)', () => {
  let got;
  wrapHandler(() => { throw new Error('sync'); })({}, {}, (e) => { got = e; });
  assert.equal(got.message, 'sync');
});

test('a handler that succeeds does not call next', async () => {
  let called = false;
  wrapHandler(async (_req, res) => { res.done = true; })({}, {}, () => { called = true; });
  await settle();
  assert.equal(called, false);
});

test('error handlers (four arguments) are left as they are', () => {
  // eslint-disable-next-line no-unused-vars
  const handler = (err, req, res, next) => {};
  assert.equal(wrapHandler(handler), handler);
});

test('catchAsync wraps every handler on every route, middleware included', async () => {
  const mw = async () => { throw new Error('auth'); };
  const route = { stack: [{ handle: mw }, { handle: async () => {} }] };
  const router = catchAsync({ stack: [{ route }] });
  let got;
  router.stack[0].route.stack[0].handle({}, {}, (e) => { got = e; });
  await settle();
  assert.equal(got.message, 'auth');
});
