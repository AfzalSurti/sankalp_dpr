import React, { useCallback, useEffect, useState } from 'react';
import { auth, setUnauthorisedHandler, installServerStorage } from './api.js';
import Login, { ChangePassword } from './Login.jsx';

const BOOT = { checking: 'checking', out: 'out', change: 'change', in: 'in' };

export default function App() {
  const [phase, setPhase] = useState(BOOT.checking);
  const [account, setAccount] = useState(null);
  const [conflict, setConflict] = useState(null);
  const [Dpr, setDpr] = useState(null);

  const signedIn = useCallback((user) => {
    setAccount(user);
    setPhase(user.mustChangePw ? BOOT.change : BOOT.in);
  }, []);

  useEffect(() => {
    setUnauthorisedHandler(() => { setAccount(null); setPhase(BOOT.out); });
    auth.me().then((r) => signedIn(r.user)).catch(() => setPhase(BOOT.out));
  }, [signedIn]);

  // The application's documents come from the server from here on.
  useEffect(() => {
    if (phase !== BOOT.in) return;
    installServerStorage({
      onConflict: (key) => setConflict(key),
    });
    import('./dpr/DprApp.jsx').then((m) => setDpr(() => m.default));
  }, [phase]);

  const signOut = async () => {
    try { await auth.logout(); } catch { /* the session is going either way */ }
    setAccount(null);
    setPhase(BOOT.out);
  };

  if (phase === BOOT.checking) {
    return <Splash>Checking your session…</Splash>;
  }
  if (phase === BOOT.out) return <Login onSignedIn={signedIn} />;
  if (phase === BOOT.change) {
    return <ChangePassword user={account} onDone={() => { setAccount({ ...account, mustChangePw: false }); setPhase(BOOT.in); }} />;
  }
  if (!Dpr) return <Splash>Loading your projects…</Splash>;

  return (
    <>
      {conflict && (
        <div role="alert" style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200, background: '#C98A0E',
          color: '#fff', padding: '9px 14px', fontSize: 13,
          font: "13px 'Inter','Segoe UI',system-ui,sans-serif", display: 'flex', gap: 12, alignItems: 'center',
        }}>
          <span style={{ flex: 1 }}>
            Somebody else saved while you were working, so your last change to this
            section was not kept. Reload to pick up their version before editing again.
          </span>
          <button onClick={() => window.location.reload()} style={{ background: '#fff', color: '#8a5f06', border: 'none', borderRadius: 3, padding: '4px 11px', fontWeight: 600, cursor: 'pointer' }}>Reload</button>
          <button onClick={() => setConflict(null)} style={{ background: 'rgba(255,255,255,.25)', color: '#fff', border: 'none', borderRadius: 3, padding: '4px 11px', cursor: 'pointer' }}>Dismiss</button>
        </div>
      )}
      <Dpr account={account} onSignOut={signOut} />
    </>
  );
}

function Splash({ children }) {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      font: "14px 'Inter','Segoe UI',system-ui,sans-serif", color: '#7C8A84', background: '#F4F6F3',
    }}>{children}</div>
  );
}
