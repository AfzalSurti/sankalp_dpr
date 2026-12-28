import React, { useState } from 'react';
import { letters as api } from '../api.js';
import { t, btn, btnPrimary, Panel, Pill, Banner, fmtDate } from './ui.jsx';

/** Replies sent in by the people letters were referred to, until somebody presses OK. */
export default function SubmittedReplies({ rows, showProject = false, onOpen, onSeen }) {
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  if (!rows.length) return null;

  const ok = async (id) => {
    setBusyId(id); setError('');
    try { await api.replySeen(id); onSeen(id); } catch (e) { setError(e.message); } finally { setBusyId(null); }
  };

  return (
    <Panel title={`Replies submitted — ${rows.length}`} accent={t.green} note="Press OK once you have seen it, and it goes from here.">
      <Banner onClose={() => setError('')}>{error}</Banner>
      {rows.map((r) => (
        <div key={r.id} style={{ display: 'flex', gap: 10, padding: '8px 0', borderTop: `1px solid ${t.rule}`, alignItems: 'center', flexWrap: 'wrap' }}>
          {showProject && (
            <span style={{ width: 190, fontSize: 12.5 }}>
              <strong>{r.letterProject.shortName}</strong>
              <div style={{ fontSize: 11, color: t.ink3 }}>{r.letterProject.projectNumber}/{r.letterProject.projectCode}</div>
            </span>
          )}
          <span style={{ flex: 1, minWidth: 260, fontSize: 13 }}>
            <strong>{r.replySubmittedBy}</strong>
            {r.replyLetter
              ? <> submitted outward letter <strong>{r.replyLetter.letterNumber}</strong></>
              : ' closed the letter without an outward letter'}
            {' '}for Sr. {r.serialLabel} · {r.subject || '(no subject)'}
            <div style={{ fontSize: 12, color: t.ink2, marginTop: 2, overflowWrap: 'anywhere' }}>{r.employeeRemark}</div>
          </span>
          <Pill fg={t.green} bg={t.greenSoft}>{fmtDate(r.replySubmittedAt)}</Pill>
          <button style={btn} onClick={() => onOpen({ projectId: r.letterProjectId, letterId: r.replyLetter?.id ?? r.id })}>Open</button>
          <button style={btnPrimary} disabled={busyId === r.id} onClick={() => ok(r.id)}>OK</button>
        </div>
      ))}
    </Panel>
  );
}
