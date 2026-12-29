/**
 * Three-way merge of the application's documents.
 *
 * Several people have the same documents open. When one saves, another's copy
 * is behind; what each of them changed is worked out against the copy both
 * started from, and both sets of changes are kept. Only when two people changed
 * the very same field does one win: ours, the one being saved.
 */

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/** Equal whatever order the keys are in — the database does not keep it. */
export function same(a, b) {
  if (a === b) return true;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((v, i) => same(v, b[i]));
  if (!isObj(a) || !isObj(b)) return false;
  const ka = Object.keys(a).filter((k) => a[k] !== undefined);
  const kb = Object.keys(b).filter((k) => b[k] !== undefined);
  return ka.length === kb.length && ka.every((k) => same(a[k], b[k]));
}

const keyed = (list) => list.every((x) => isObj(x) && x.id !== undefined && x.id !== null)
  && new Set(list.map((x) => x.id)).size === list.length;
const plain = (list) => list.every((x) => x === null || typeof x !== 'object') && new Set(list).size === list.length;

export function merge3(base, mine, theirs) {
  if (same(mine, base)) return theirs;
  if (same(theirs, base) || same(mine, theirs)) return mine;

  if (isObj(mine) && isObj(theirs)) {
    const from = isObj(base) ? base : {};
    const out = {};
    for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
      const v = merge3(from[k], mine[k], theirs[k]);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }

  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const from = Array.isArray(base) ? base : [];
    if (keyed(mine) && keyed(theirs) && keyed(from)) {
      const [b, m, th] = [from, mine, theirs].map((list) => new Map(list.map((x) => [x.id, x])));
      return [...new Set([...m.keys(), ...th.keys()])]
        .map((id) => merge3(b.get(id), m.get(id), th.get(id))).filter((x) => x !== undefined);
    }
    if (plain(mine) && plain(theirs) && plain(from)) {
      const gone = new Set([...from.filter((x) => !theirs.includes(x)), ...from.filter((x) => !mine.includes(x))]);
      return [...new Set([...mine, ...theirs])].filter((x) => !gone.has(x));
    }
  }

  // removed here, changed there: the change is kept rather than lost
  return mine === undefined ? theirs : mine;
}
