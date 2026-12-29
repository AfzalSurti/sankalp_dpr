import React, { useCallback, useEffect, useState } from 'react';
import { auth, setUnauthorisedHandler } from './api.js';
import Login, { ChangePassword } from './Login.jsx';

const BOOT = { checking: 'checking', out: 'out', change: 'change', in: 'in' };

export default function App() {
  const [phase, setPhase] = useState(BOOT.checking);
  const [account, setAccount] = useState(null);
  const [Dpr, setDpr] = useState(null);

  const signedIn = useCallback((user) => {
    setAccount(user);
    setPhase(user.mustChangePw ? BOOT.change : BOOT.in);
  }, []);

  useEffect(() => {
    setUnauthorisedHandler(() => { setAccount(null); setPhase(BOOT.out); });
    auth.me().then((r) => signedIn(r.user)).catch(() => setPhase(BOOT.out));
  }, [signedIn]);

  useEffect(() => {
    if (phase !== BOOT.in) return;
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

  // keyed by the account, so one person's page never carries on as another's
  return <Dpr key={account.id} account={account} onSignOut={signOut} />;
}

function Splash({ children }) {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      font: "14px 'Inter','Segoe UI',system-ui,sans-serif", color: '#7C8A84', background: '#F4F6F3',
    }}>{children}</div>
  );
}
