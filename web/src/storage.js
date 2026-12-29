import { merge3, same } from './merge.js';

/**
 * The application was written against a key/value store. This stands in for it
 * and keeps the documents on the server.
 *
 * For each document it remembers `stored`, the copy the server last confirmed,
 * and `synced`, the copy the page's own state was last made from or saved as.
 * A save sends what changed since `synced`, merged on to `stored`. Anything
 * that arrives from somebody else goes to `onRemote`, as a function that brings
 * the page's current state up to date without dropping what is being typed.
 */
export function createStorage({ api, onRemote = () => {} }) {
  const docs = new Map(); // key -> { stored, version, synced, unsent, queue }

  const path = (key) => `/state/${encodeURIComponent(key)}`;

  const inTurn = (doc, job) => {
    const run = doc.queue.then(job);
    doc.queue = run.catch(() => {});
    return run;
  };

  const bringIn = (key, doc, from, to) => {
    const apply = (current) => merge3(from, current, to);
    doc.synced = apply(doc.synced);
    onRemote(key, apply);
  };

  /** The stored document, or null when there is none yet. Throws if it cannot be read. */
  async function get(key) {
    const row = await api.get(path(key));
    const data = row.data ?? null;
    docs.set(key, { stored: data, version: row.version ?? 0, synced: data, unsent: null, queue: Promise.resolve() });
    return data;
  }

  /** Save a document. Does nothing when it has not changed since the last save. */
  function set(key, value) {
    const doc = docs.get(key);
    // never write what was never read: it would replace the real document
    if (!doc) return Promise.resolve();
    const base = doc.synced;
    if (base === value && !doc.unsent) return Promise.resolve();
    if (!doc.unsent && same(base, value)) { doc.synced = value; return Promise.resolve(); }
    doc.synced = value;
    return inTurn(doc, () => send(key, doc, base, value));
  }

  async function send(key, doc, base, value) {
    // include whatever an earlier save could not deliver
    const since = doc.unsent ? doc.unsent.base : base;
    doc.unsent = { base: since };
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const next = merge3(since, value, doc.stored);
      if (same(next, doc.stored) && doc.version) {
        doc.unsent = null;
        if (!same(next, value)) bringIn(key, doc, value, next);
        return;
      }
      try {
        const saved = await api.put(path(key), { data: next, version: doc.version });
        doc.stored = next;
        doc.version = saved.version;
        doc.unsent = null;
        if (!same(next, value)) bringIn(key, doc, value, next);
        return;
      } catch (e) {
        if (e.status !== 409) throw e;
        doc.stored = e.payload?.data ?? null;
        doc.version = e.payload?.currentVersion ?? 0;
      }
    }
    throw new Error('Too many people are saving at once — it will be tried again');
  }

  /** Fetch whatever other people have changed since. */
  async function refresh() {
    const { versions } = await api.get('/state/versions');
    await Promise.all([...docs].filter(([key, doc]) => (versions[key] ?? 0) > doc.version).map(([key, doc]) => inTurn(doc, async () => {
      if (versions[key] <= doc.version) return;
      const row = await api.get(path(key));
      const before = doc.stored;
      doc.stored = row.data ?? null;
      doc.version = row.version;
      // what is still unsent is merged when it is sent, against its own base
      bringIn(key, doc, before, doc.stored);
    })));
  }

  return { get, set, refresh };
}
