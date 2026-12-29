import React, { useCallback, useEffect, useState } from 'react';
import { people, letters } from '../api.js';
import { t, inputStyle, btn, btnPrimary, th, Panel, Pill, Modal, Banner, Fld, fmtDate } from '../letters/ui.jsx';

const ROLES = { ADMIN: 'Administrator', PMO: 'PMO (full access)', EMPLOYEE: 'Employee' };
const lower = (s) => s.trim().toLowerCase();

/** Easy to read out, not to guess. No letters that look like digits. */
function newPassword() {
  const set = 'abcdefghjkmnpqrstuvwxyz23456789';
  const n = crypto.getRandomValues(new Uint32Array(12));
  return [...n].map((x) => set[x % set.length]).join('').replace(/(.{4})(?=.)/g, '$1-');
}

/** A login's email and password, typed or made up. */
function LoginFields({ value, onChange, passwordLabel = 'Password' }) {
  const set = (o) => onChange({ ...value, ...o });
  return (
    <>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Fld label="Login email">
          <input type="email" autoComplete="off" value={value.email} onChange={(e) => set({ email: e.target.value })} style={inputStyle} />
        </Fld>
        <Fld label={passwordLabel} hint="At least 10 characters.">
          <div style={{ display: 'flex', gap: 6 }}>
            <input autoComplete="off" value={value.password} onChange={(e) => set({ password: e.target.value })} style={inputStyle} />
            <button type="button" style={btn} onClick={() => set({ password: newPassword() })}>Generate</button>
          </div>
        </Fld>
      </div>
      <label style={{ display: 'flex', gap: 7, fontSize: 12.5, color: t.ink2, marginBottom: 10 }}>
        <input type="checkbox" checked={value.mustChangePw} onChange={(e) => set({ mustChangePw: e.target.checked })} />
        Ask them to choose their own password when they sign in
      </label>
    </>
  );
}
const BLANK = { email: '', password: '', mustChangePw: true };

/** Every login, for the administrator to see and change. */
export function Logins({ team, former, me, changePerson }) {
  const [users, setUsers] = useState(null);
  const [typed, setTyped] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [given, setGiven] = useState(null);

  const load = useCallback(async () => {
    try {
      const [u, e] = await Promise.all([people.logins(), letters.employees()]);
      setUsers(u.users); setTyped(e.others);
    } catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (!users) return error ? <Banner>{error}</Banner> : <div style={{ color: t.ink3, fontSize: 13 }}>Loading the logins…</div>;

  const have = new Set(users.map((u) => lower(u.name)));
  const gone = new Set(former.map(lower));
  const none = [...new Set([...team, ...typed])].filter((n) => !have.has(lower(n)) && !gone.has(lower(n))).sort((a, b) => a.localeCompare(b));
  const td = { padding: '7px 8px' };

  return (
    <>
      <Banner onClose={() => setError('')}>{error}</Banner>
      {given && (
        <Banner tone="success" onClose={() => setGiven(null)}>
          Give these to {given.name} — the password is shown only now.
          {' '}Login: <strong>{given.email}</strong> · Password: <strong>{given.password}</strong>
        </Banner>
      )}
      <Panel title={`Logins — ${users.length}`}
        note="Passwords are kept scrambled, so nobody can read an existing one, not even the administrator. To give somebody a password you know, set a new one."
        right={<button style={btnPrimary} onClick={() => setEditing({ name: '' })}>Add login</button>}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead><tr>{['Name', 'Login email', 'Access', 'Password', 'Last signed in', 'Login', ''].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderTop: `1px solid ${t.rule}`, opacity: u.active ? 1 : 0.6 }}>
                  <td style={{ ...td, fontWeight: 600 }}>{u.name}</td>
                  <td style={td}>{u.email}</td>
                  <td style={td}>{ROLES[u.role]}</td>
                  <td style={td}>{u.mustChangePw ? 'to be changed at sign-in' : 'set'}</td>
                  <td style={td}>{u.lastLoginAt ? fmtDate(u.lastLoginAt) : 'never'}</td>
                  <td style={td}>{u.active ? <Pill fg={t.green} bg={t.greenSoft}>on</Pill> : <Pill fg={t.red} bg={t.redSoft}>off</Pill>}</td>
                  <td style={{ ...td, textAlign: 'right' }}><button style={btn} onClick={() => setEditing(u)}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      {!!none.length && (
        <Panel title={`Names without a login — ${none.length}`} accent={t.amber}
          note="From the team list and from letters. Work and letters given to these names cannot be seen by anybody signing in. If the person already has a login under another name, use Replace / left in Team to move the work there.">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {none.map((n) => <button key={n} style={btn} onClick={() => setEditing({ name: n })}>+ {n}</button>)}
          </div>
        </Panel>
      )}

      {editing && (
        <EditLogin user={editing} self={editing.id === me.id} changePerson={changePerson} onClose={() => setEditing(null)}
          onSaved={(shown) => { setEditing(null); setGiven(shown); load(); }} />
      )}
    </>
  );
}

function EditLogin({ user, self, changePerson, onClose, onSaved }) {
  const isNew = !user.id;
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role ?? 'EMPLOYEE');
  const [active, setActive] = useState(user.active ?? true);
  const [login, setLogin] = useState({ ...BLANK, email: user.email ?? '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const ready = name.trim() && login.email.trim() && (!isNew || login.password) && !busy;

  const save = async () => {
    setBusy(true); setError('');
    const body = { name: name.trim(), email: login.email.trim(), role, ...(login.password ? { password: login.password, mustChangePw: login.mustChangePw } : {}) };
    try {
      await changePerson(() => (isNew ? people.addLogin(body) : people.updateLogin(user.id, { ...body, active })));
      onSaved(login.password ? { name: body.name, email: body.email.toLowerCase(), password: login.password } : null);
    } catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <Modal title={isNew ? 'Add login' : `Edit login — ${user.name}`} onClose={onClose}
      footer={<>
        <button style={btn} onClick={onClose}>Cancel</button>
        <button style={{ ...btnPrimary, marginLeft: 'auto', opacity: ready ? 1 : 0.5 }} disabled={!ready} onClick={save}>{busy ? 'Saving…' : 'Save'}</button>
      </>}>
      <Banner onClose={() => setError('')}>{error}</Banner>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Fld label="Name" hint={isNew ? undefined : 'Changes on their tasks, letters and profile too.'}>
          <input value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} />
        </Fld>
        <Fld label="Access" w={190}>
          <select value={role} disabled={self} onChange={(e) => setRole(e.target.value)} style={inputStyle}>
            {Object.entries(ROLES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Fld>
      </div>
      <LoginFields value={login} onChange={setLogin} passwordLabel={isNew ? 'Password' : 'New password (blank keeps the present one)'} />
      {!isNew && !self && (
        <label style={{ display: 'flex', gap: 7, fontSize: 12.5, color: t.ink2 }}>
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> This login works
        </label>
      )}
    </Modal>
  );
}

const NEW = '\u0000new';
const NOBODY = '\u0000nobody';

/** Somebody is leaving: ask who takes over, and move the work to them. */
export function ReplacePerson({ name, open, team, changePerson, onClose, onDone }) {
  const [users, setUsers] = useState(null);
  const [who, setWho] = useState('');
  const [newName, setNewName] = useState('');
  const [login, setLogin] = useState(BLANK);
  const [finished, setFinished] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { people.logins().then((r) => setUsers(r.users)).catch((e) => setError(e.message)); }, []);

  const others = [...team].filter((n) => n !== name).sort((a, b) => a.localeCompare(b));
  const to = who === NEW ? newName.trim() : who;
  const hasLogin = !!users?.some((u) => u.active && lower(u.name) === lower(to));
  const wantsLogin = who !== NOBODY && !!to && !!users && !hasLogin;
  const withLogin = wantsLogin && (login.email.trim() || login.password);
  const ready = users && !busy && (who === NOBODY || (to && (who !== NEW || (login.email.trim() && login.password))));

  const save = async () => {
    setBusy(true); setError('');
    try {
      if (who === NOBODY) {
        await changePerson(() => people.left(name));
        onDone(`${name} is marked as left and their login is switched off. Their work still carries their name.`);
        return;
      }
      const r = await changePerson(() => people.replace({ from: name, to, finished, login: withLogin ? { ...login, email: login.email.trim() } : null }));
      onDone(`${r.to} has taken over from ${name}: the tasks${r.letters ? ` and ${r.letters} open letter${r.letters === 1 ? '' : 's'}` : ''} moved, and ${name}'s login is switched off.`
        + (withLogin ? ` Give them this login: ${login.email.trim().toLowerCase()} · password ${login.password}` : ''));
    } catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <Modal title={`Replace ${name}`} onClose={onClose}
      footer={<>
        <button style={btn} onClick={onClose}>Cancel</button>
        <button style={{ ...btnPrimary, marginLeft: 'auto', opacity: ready ? 1 : 0.5 }} disabled={!ready} onClick={save}>
          {busy ? 'Saving…' : who === NOBODY ? 'Mark as left' : 'Move the work'}
        </button>
      </>}>
      <Banner onClose={() => setError('')}>{error}</Banner>
      <Fld label="Who takes over?" hint={`${name} has ${open} open task${open === 1 ? '' : 's'}.`}>
        <select value={who} onChange={(e) => setWho(e.target.value)} style={inputStyle}>
          <option value="">— choose —</option>
          <option value={NEW}>A new person…</option>
          {others.map((n) => <option key={n} value={n}>{n}</option>)}
          <option value={NOBODY}>Nobody yet — only mark {name} as left</option>
        </select>
      </Fld>
      {who === NEW && <Fld label="Name of the new person"><input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} style={inputStyle} /></Fld>}
      {wantsLogin && (
        <>
          {who !== NEW && <div style={{ fontSize: 12.5, color: t.ink2, marginBottom: 8 }}>{to} has no login. Fill this in to create one, or leave it blank.</div>}
          <LoginFields value={login} onChange={setLogin} />
        </>
      )}
      {who && who !== NOBODY && (
        <>
          <label style={{ display: 'flex', gap: 7, fontSize: 12.5, color: t.ink2, marginBottom: 8 }}>
            <input type="checkbox" checked={finished} onChange={(e) => setFinished(e.target.checked)} />
            Move finished tasks and visits too
          </label>
          <div style={{ fontSize: 12.5, color: t.ink3, lineHeight: 1.5 }}>
            Tasks, monthly reports, visits and open letters move. {name}&apos;s expenses, profile and rating stay under {name},
            and their login is switched off.
          </div>
        </>
      )}
    </Modal>
  );
}
