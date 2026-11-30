import React, { useState } from 'react';
import { auth } from './api.js';

const t = {
  deep: '#1F4E46', deepSoft: '#E6EFEC', ink: '#17201D', ink2: '#44524D', ink3: '#7C8A84',
  rule: '#DCE3DF', panel: '#FFFFFF', red: '#B4413C', redSoft: '#F7E6E4',
  font: "'Inter','Segoe UI',system-ui,-apple-system,sans-serif",
};

const field = {
  width: '100%', padding: '10px 12px', fontSize: 14, border: `1px solid ${t.rule}`,
  borderRadius: 4, font: `14px ${t.font}`, boxSizing: 'border-box', background: '#fff', color: t.ink,
};

export default function Login({ onSignedIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { user } = await auth.login(email.trim(), password);
      onSignedIn(user);
    } catch (err) {
      setError(err.message || 'Could not sign you in');
      setBusy(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: `linear-gradient(160deg, ${t.deep} 0%, #16352F 100%)`, font: `14px ${t.font}`, padding: 20,
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ color: '#fff', marginBottom: 22 }}>
          <div style={{ fontSize: 13, letterSpacing: 2, opacity: 0.7, textTransform: 'uppercase' }}>
            Geo Designs &amp; Research
          </div>
          <h1 style={{ margin: '6px 0 0', fontSize: 27, fontWeight: 700 }}>Sankalp DPR</h1>
          <div style={{ fontSize: 13.5, opacity: 0.8, marginTop: 5 }}>
            Project control, billing and correspondence
          </div>
        </div>

        <form onSubmit={submit} style={{ background: t.panel, borderRadius: 7, padding: 26, boxShadow: '0 10px 34px rgba(0,0,0,.26)' }}>
          <label style={{ display: 'block', fontSize: 12, color: t.ink2, fontWeight: 600, marginBottom: 6 }}>
            Email address
          </label>
          <input
            type="email" value={email} autoComplete="username" autoFocus required
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@geoapp.in" style={field}
          />

          <label style={{ display: 'block', fontSize: 12, color: t.ink2, fontWeight: 600, margin: '15px 0 6px' }}>
            Password
          </label>
          <input
            type="password" value={password} autoComplete="current-password" required
            onChange={(e) => setPassword(e.target.value)}
            style={field}
          />

          {error && (
            <div role="alert" style={{
              marginTop: 15, padding: '9px 12px', background: t.redSoft, color: t.red,
              borderRadius: 4, fontSize: 13, border: `1px solid ${t.red}33`,
            }}>{error}</div>
          )}

          <button type="submit" disabled={busy} style={{
            width: '100%', marginTop: 20, padding: '11px 0', background: busy ? t.ink3 : t.deep,
            color: '#fff', border: 'none', borderRadius: 4, fontSize: 14.5, fontWeight: 600,
            cursor: busy ? 'default' : 'pointer', font: `600 14.5px ${t.font}`,
          }}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>

          <div style={{ marginTop: 16, fontSize: 12, color: t.ink3, lineHeight: 1.5 }}>
            Use the address and password you were given. You will be asked to choose
            your own password the first time you sign in.
          </div>
        </form>
      </div>
    </div>
  );
}

/** Shown once, straight after a first sign-in. */
export function ChangePassword({ user, onDone }) {
  const [currentPassword, setCurrent] = useState('');
  const [newPassword, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirm) return setError('The two new passwords do not match');
    if (newPassword.length < 10) return setError('Use at least 10 characters');
    setBusy(true);
    try {
      await auth.changePassword(currentPassword, newPassword);
      onDone();
    } catch (err) {
      setError(err.message || 'Could not change your password');
      setBusy(false);
    }
    return undefined;
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: t.deepSoft, font: `14px ${t.font}`, padding: 20,
    }}>
      <form onSubmit={submit} style={{ width: '100%', maxWidth: 400, background: '#fff', borderRadius: 7, padding: 26, boxShadow: '0 6px 24px rgba(0,0,0,.12)' }}>
        <h2 style={{ margin: 0, fontSize: 19, color: t.ink }}>Choose your password</h2>
        <p style={{ fontSize: 13.5, color: t.ink2, lineHeight: 1.55, marginTop: 8 }}>
          Welcome, {user.name}. Pick a password only you know — the one you were
          given was shared with you in writing and should not be kept.
        </p>

        <label style={{ display: 'block', fontSize: 12, color: t.ink2, fontWeight: 600, margin: '14px 0 6px' }}>The password you were given</label>
        <input type="password" value={currentPassword} required autoComplete="current-password" onChange={(e) => setCurrent(e.target.value)} style={field} />

        <label style={{ display: 'block', fontSize: 12, color: t.ink2, fontWeight: 600, margin: '14px 0 6px' }}>New password</label>
        <input type="password" value={newPassword} required autoComplete="new-password" onChange={(e) => setNext(e.target.value)} style={field} />

        <label style={{ display: 'block', fontSize: 12, color: t.ink2, fontWeight: 600, margin: '14px 0 6px' }}>New password again</label>
        <input type="password" value={confirm} required autoComplete="new-password" onChange={(e) => setConfirm(e.target.value)} style={field} />

        {error && (
          <div role="alert" style={{ marginTop: 14, padding: '9px 12px', background: t.redSoft, color: t.red, borderRadius: 4, fontSize: 13 }}>{error}</div>
        )}

        <button type="submit" disabled={busy} style={{
          width: '100%', marginTop: 18, padding: '11px 0', background: busy ? t.ink3 : t.deep,
          color: '#fff', border: 'none', borderRadius: 4, fontSize: 14.5, fontWeight: 600, cursor: 'pointer',
        }}>{busy ? 'Saving…' : 'Save and continue'}</button>
      </form>
    </div>
  );
}
