import React, { useEffect, useState } from 'react';
import { letters as api } from '../api.js';
import { t, btn, Panel, Pill, Banner, DeadlinePill, fmtDate } from './ui.jsx';
import SubmittedReplies from './SubmittedReplies.jsx';

const FIRST = 8;

/**
 * Letters waiting for a reply across every register, the most overdue first, so
 * nobody has to open each project to find them, under the replies just sent in.
 * Shows nothing when there is neither; `repliesOnly` leaves out the waiting ones.
 */
export default function PendingLetters({ onOpen, repliesOnly = false }) {
  const [rows, setRows] = useState([]);
  const [submitted, setSubmitted] = useState([]);
  const [error, setError] = useState('');
  const [all, setAll] = useState(false);

  useEffect(() => {
    api.pending().then((r) => { setRows(r.letters); setSubmitted(r.submitted); })
      .catch((e) => setError(`Could not load the letters waiting for a reply: ${e.message}`));
  }, []);

  if (error) return <Banner onClose={() => setError('')}>{error}</Banner>;
  const replies = (
    <SubmittedReplies
      rows={submitted} showProject onOpen={onOpen}
      onSeen={(id) => setSubmitted((list) => list.filter((r) => r.id !== id))}
    />
  );
  if (repliesOnly || !rows.length) return replies;

  const late = rows.filter((r) => r.deadline?.daysLeft < 0).length;
  return (
    <>
    {replies}
    <Panel
      title={`Letters waiting for a reply — ${rows.length}`} accent={late ? t.red : t.amber}
      note="From every project. Each letter has 7 days from the day it is referred."
    >
      {!!late && (
        <Banner>
          {late === 1 ? '1 letter has' : `${late} letters have`} passed the 7-day limit without a reply — please reply at once.
        </Banner>
      )}
      {(all ? rows : rows.slice(0, FIRST)).map((r) => (
        <div key={r.id} style={{ display: 'flex', gap: 10, padding: '6px 0', borderTop: `1px solid ${t.rule}`, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ width: 190, fontSize: 12.5 }}>
            <strong>{r.letterProject.shortName}</strong>
            <div style={{ fontSize: 11, color: t.ink3 }}>{r.letterProject.projectNumber}/{r.letterProject.projectCode}</div>
          </span>
          <Pill fg={t.deep} bg={t.deepSoft}>Sr. {r.serialLabel}</Pill>
          <span style={{ fontSize: 12, color: t.ink3, width: 76 }}>{fmtDate(r.letterDate)}</span>
          <span style={{ flex: 1, minWidth: 220, fontSize: 13 }}>
            <strong>{r.sentBy || '—'}</strong> · {r.subject || '(no subject)'}
          </span>
          {r.referredTo && <Pill fg={t.blue} bg={t.blueSoft} title="Referred to">{r.referredTo}</Pill>}
          <DeadlinePill deadline={r.deadline} />
          <button style={btn} onClick={() => onOpen({ projectId: r.letterProjectId, letterId: r.id })}>Open</button>
        </div>
      ))}
      {rows.length > FIRST && (
        <button style={{ ...btn, marginTop: 8 }} onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${rows.length}`}
        </button>
      )}
    </Panel>
    </>
  );
}
