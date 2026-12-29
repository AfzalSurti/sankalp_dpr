/**
 * A person is known by name throughout the application's documents. These move
 * one name to another, on plain objects, so they can be tested without a
 * database. Neither changes what it is given.
 *
 *   renameInDocs   the same person under a corrected name — changes everywhere
 *   handOverDocs   a different person takes the work over — who did what in the
 *                  past stays on record
 */
const K = (k) => `dpr:v4:${k}`;
const CLOSED = new Set(['Submitted', 'Approved', 'Not applicable']);
const DONE = new Set(['Submitted', 'Approved']);

const mapValues = (o, fn) => Object.fromEntries(Object.entries(o ?? {}).map(([k, v]) => [k, fn(v)]));
const swap = (from, to) => (v) => (v === from ? to : v);
const uniq = (list) => [...new Set(list)];

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Attendees are free text, so only the whole name counts: "Harsh" is not "Harshad". */
export function swapInText(text, from, to) {
  return String(text ?? '').replace(new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(from)}(?![\\p{L}\\p{N}])`, 'gu'), () => to);
}

const mapLibrary = (lib, sw) => (lib ? {
  ...lib, tasks: (lib.tasks ?? []).map((x) => (x.owner ? { ...x, owner: sw(x.owner) } : x)),
} : lib);

const mapProjects = (projects, sw, team = (x) => x) => (projects ?? []).map((p) => ({
  ...p,
  ...(p.mprOwner ? { mprOwner: sw(p.mprOwner) } : {}),
  ...(p.teamLeader ? { teamLeader: sw(p.teamLeader) } : {}),
  ...(p.extras ? { extras: p.extras.map((x) => (x.owner ? { ...x, owner: sw(x.owner) } : x)) } : {}),
  ...(p.excess ? {
    excess: p.excess.map((x) => (x.stages
      ? { ...x, stages: x.stages.map((s) => (s.owner ? { ...s, owner: sw(s.owner) } : s)) } : x)),
  } : {}),
  ...(p.rfpTeam ? { rfpTeam: p.rfpTeam.map((r) => (r.name ? { ...r, name: team(r.name) } : r)) } : {}),
}));

const apply = (docs, fns) => {
  const out = {};
  for (const [name, fn] of Object.entries(fns)) {
    const key = K(name);
    if (docs[key] !== undefined && docs[key] !== null) out[key] = fn(docs[key]);
  }
  return out;
};

export function renameInDocs(docs, from, to) {
  const sw = swap(from, to);
  return apply(docs, {
    team: (list) => uniq(list.map(sw)),
    former: (list) => uniq(list.map(sw)),
    profiles: (all) => {
      if (!all[from]) return all;
      const { [from]: moved, ...rest } = all;
      return { ...rest, [to]: { ...moved, ...rest[to] } };
    },
    library: (lib) => mapLibrary(lib, sw),
    assign: (all) => mapValues(all, (r) => ({
      ...r,
      ...(r.owner ? { owner: sw(r.owner) } : {}),
      ...(r.doneBy ? { doneBy: sw(r.doneBy) } : {}),
      ...(r.history ? {
        history: r.history.map((h) => ({ ...h, ...(h.by ? { by: sw(h.by) } : {}), ...(h.prevBy ? { prevBy: sw(h.prevBy) } : {}) })),
      } : {}),
    })),
    mpr: (all) => mapValues(all, (r) => (r.owner ? { ...r, owner: sw(r.owner) } : r)),
    projects: (list) => mapProjects(list, sw, sw),
    meetings: (all) => mapValues(all, (list) => (list ?? []).map((m) => ({
      ...m, ...(m.by ? { by: sw(m.by) } : {}), ...(m.attendees ? { attendees: swapInText(m.attendees, from, to) } : {}),
    }))),
    expenses: (list) => list.map((e) => (e.emp === from ? { ...e, emp: to } : e)),
  });
}

/**
 * `finished` moves completed work as well as open work. Expenses never move:
 * they are money owed to the person who spent it.
 */
export function handOverDocs(docs, from, to, { finished = false, today = '' } = {}) {
  const sw = swap(from, to);
  return apply(docs, {
    team: (list) => uniq([...list.filter((n) => n !== from), to]),
    former: (list) => uniq([...list.filter((n) => n !== to), from]),
    library: (lib) => mapLibrary(lib, sw),
    assign: (all) => mapValues(all, (r) => {
      if (r.owner !== from) return r;
      const status = r.status || 'Not started';
      if (!CLOSED.has(status)) return { ...r, owner: to };
      if (!finished) return r;
      // the rating for finished work belongs to whoever finished it
      return { ...r, owner: to, ...(DONE.has(status) ? { doneBy: r.doneBy || from } : {}) };
    }),
    mpr: (all) => mapValues(all, (r) => (r.owner === from && (finished || !r.submitted) ? { ...r, owner: to } : r)),
    projects: (list) => mapProjects(list, sw),
    meetings: (all) => mapValues(all, (list) => (list ?? []).map((m) => ({
      ...m,
      ...(m.by === from && (finished || !m.momSubmitted) ? { by: to } : {}),
      // who was present at a past visit is a fact; only a coming one changes
      ...(m.attendees && m.date && today && m.date >= today ? { attendees: swapInText(m.attendees, from, to) } : {}),
    }))),
  });
}

/** Mark somebody as left, or bring them back, without moving any work. */
export const leaveDocs = (docs, name) => apply({ 'dpr:v4:former': [], ...docs }, {
  team: (list) => list.filter((n) => n !== name),
  former: (list) => uniq([...list, name]),
});
export const returnDocs = (docs, name) => apply(docs, {
  team: (list) => uniq([...list, name]),
  former: (list) => list.filter((n) => n !== name),
});
