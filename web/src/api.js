/**
 * Everything the browser sends to the server goes through here.
 *
 * The session is an httpOnly cookie, so no token is kept in the page where a
 * script could read it. A 401 means the session ended — the page is told once
 * and sends the person back to sign in, rather than each call failing on its own.
 */

const BASE = import.meta.env.VITE_API_BASE || '/api';

let onUnauthorised = () => {};
export const setUnauthorisedHandler = (fn) => { onUnauthorised = fn; };

async function request(path, { method = 'GET', body, signal } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    credentials: 'include',
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  if (res.status === 401) {
    onUnauthorised();
    throw new ApiError('Your session has ended — please sign in again', 401);
  }

  const text = await res.text();
  let payload = null;
  // A proxy in front of the API (nginx) answers with an HTML page, not JSON,
  // when the API is down or restarting — never show that markup to a person.
  try { payload = text ? JSON.parse(text) : null; } catch { payload = null; }

  if (!res.ok) throw new ApiError(payload?.error || describeStatus(res.status), res.status, payload);
  return payload;
}

function describeStatus(status) {
  if (status === 502 || status === 503 || status === 504) {
    return 'The server is not responding right now (it may be restarting). Nothing was saved — wait a few seconds and try again.';
  }
  if (status === 413) return 'That is too large to save.';
  return `Request failed (${status})`;
}

export class ApiError extends Error {
  constructor(message, status, payload = null) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

export const api = {
  get: (p, o) => request(p, o),
  post: (p, body, o) => request(p, { ...o, method: 'POST', body }),
  patch: (p, body, o) => request(p, { ...o, method: 'PATCH', body }),
  put: (p, body, o) => request(p, { ...o, method: 'PUT', body }),
  del: (p, o) => request(p, { ...o, method: 'DELETE' }),
};

/* ---------------- authentication ---------------- */

export const auth = {
  me: () => api.get('/auth/me'),
  login: (email, password) => api.post('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  changePassword: (currentPassword, newPassword) => api.post('/auth/change-password', { currentPassword, newPassword }),
};

/* ---------------- the operational app's documents ---------------- */

/**
 * The DPR application was written against a key/value store and is left that
 * way; this stands in for it and keeps the documents on the server instead.
 *
 * Writes are version-checked. If somebody else saved the same document while
 * this tab was editing, the server refuses the write and hands back what is
 * stored — the tab takes that copy and tells the person, rather than quietly
 * overwriting a colleague's work.
 */
export function installServerStorage({ onConflict } = {}) {
  const cache = new Map();   // key -> { value, version }

  const storage = {
    async get(key) {
      if (cache.has(key)) {
        const hit = cache.get(key);
        return hit.value === null ? null : { value: hit.value };
      }
      const row = await api.get(`/state/${encodeURIComponent(key)}`);
      const value = row.data === null || row.data === undefined ? null : JSON.stringify(row.data);
      cache.set(key, { value, version: row.version ?? 0 });
      return value === null ? null : { value };
    },

    async set(key, value) {
      const known = cache.get(key);
      // Nothing actually changed — do not spend a version on it. This matters
      // with several people in the app: the fewer writes, the fewer conflicts.
      if (known && known.value === value) return;

      let data;
      try { data = JSON.parse(value); } catch { data = value; }

      try {
        const saved = await api.put(`/state/${encodeURIComponent(key)}`, { data, version: known?.version });
        cache.set(key, { value, version: saved.version });
      } catch (e) {
        if (e.status === 409) {
          // take the stored copy so the next read is honest
          const theirs = e.payload?.data ?? null;
          cache.set(key, {
            value: theirs === null ? null : JSON.stringify(theirs),
            version: e.payload?.currentVersion ?? 0,
          });
          onConflict?.(key, e.payload);
          return;
        }
        throw e;
      }
    },
  };

  if (typeof window !== 'undefined') window.storage = storage;
  return storage;
}

/* ---------------- letter numbering ---------------- */

const L = '/letter-numbering';

export const letters = {
  myPending: () => api.get(`${L}/my/pending-replies`),
  outwardChoices: (letterId) => api.get(`${L}/my/letters/${letterId}/outward`),
  submit: (letterId, body) => api.patch(`${L}/my/letters/${letterId}/submit`, body),

  pending: () => api.get(`${L}/pending`),
  projects: () => api.get(`${L}/projects`),
  project: (id) => api.get(`${L}/projects/${id}`),
  createProject: (body) => api.post(`${L}/projects`, body),
  importProject: (body) => api.post(`${L}/projects/import`, body),
  syncToMain: (id) => api.post(`${L}/projects/${id}/sync-to-main`),
  updateProject: (id, body) => api.patch(`${L}/projects/${id}`, body),
  deleteProject: (id) => api.del(`${L}/projects/${id}`),

  list: (projectId) => api.get(`${L}/projects/${projectId}/letters`),
  add: (projectId, body) => api.post(`${L}/projects/${projectId}/letters`, body),
  insert: (projectId, body) => api.post(`${L}/projects/${projectId}/letters/insert`, body),
  bulk: (projectId, rows) => api.post(`${L}/projects/${projectId}/letters/bulk`, { rows }),
  update: (letterId, body) => api.patch(`${L}/letters/${letterId}`, body),
  review: (letterId, approve) => api.patch(`${L}/letters/${letterId}/review`, { approve }),
  replySeen: (letterId) => api.patch(`${L}/letters/${letterId}/seen`),
  remove: (letterId) => api.del(`${L}/letters/${letterId}`),
  replan: (projectId) => api.post(`${L}/projects/${projectId}/replan`),

  employees: () => api.get(`${L}/employees`),
  mainProjects: () => api.get(`${L}/main-projects`),
  suggestions: (projectId) => api.get(`${L}/suggestions${projectId ? `?projectId=${projectId}` : ''}`),
};
