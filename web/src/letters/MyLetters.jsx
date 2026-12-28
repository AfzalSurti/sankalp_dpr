import React, { useCallback, useEffect, useState } from 'react';
import { letters as api } from '../api.js';
import { t, btn, btnPrimary, Panel, Pill, Banner, inputStyle, fmtDate, DeadlinePill } from './ui.jsx';

const CATEGORY_LABEL = { INWARD: 'Inward', OUTWARD: 'Outward', OTHER: 'Other' };
const ACTION_LABEL = { FOLLOW_UP: 'Follow Up', REPLY: 'Reply' };

/**
 * What one person has been asked to deal with. Writing the remark and sending
 * it is what closes the letter — there is no second step and nothing to wait
 * for afterwards.
 */
export default function MyLetters() {
  const [rows, setRows] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { letters: list } = await api.myPending();
      setRows(list);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const submit = async (letter) => {
    const remark = (drafts[letter.id] ?? '').trim();
    if (!remark) return;
    setBusyId(letter.id); setError(''); setDone('');
    try {
      await api.submit(letter.id, remark);
      setDrafts((d) => { const n = { ...d }; delete n[letter.id]; return n; });
      setDone(`Letter ${letter.serialLabel} closed — thank you.`);
      await load();
    } catch (e) { setError(e.message); } finally { setBusyId(null); }
  };

  if (loading) return <div style={{ color: t.ink3, fontSize: 13, padding: 20 }}>Loading your letters…</div>;

  return (
    <>
      <Banner onClose={() => setError('')}>{error}</Banner>
      {done && <Banner tone="success" onClose={() => setDone('')}>{done}</Banner>}

      <Panel
        title={`Letters referred to you — ${rows.length}`}
        note="Write what you did and send it. That closes the letter, so there is nothing further to do afterwards."
        accent={rows.length ? t.amber : undefined}
      >
        {!rows.length && (
          <div style={{ fontSize: 13, color: t.ink3 }}>
            Nothing is waiting on you. Anything referred to you will appear here.
          </div>
        )}

        {rows.map((l) => (
          <div key={l.id} style={{ borderTop: `1px solid ${t.rule}`, padding: '12px 0' }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
              <Pill fg={t.deep} bg={t.deepSoft}>
                {l.letterProject?.projectNumber}/{l.letterProject?.projectCode}
              </Pill>
              <Pill>Sr. {l.serialLabel}</Pill>
              <Pill fg={l.category === 'INWARD' ? t.blue : t.ink3} bg={l.category === 'INWARD' ? t.blueSoft : '#F0F1EE'}>
                {CATEGORY_LABEL[l.category]}
              </Pill>
              {l.actionType && <Pill fg={t.amber} bg={t.amberSoft}>{ACTION_LABEL[l.actionType]}</Pill>}
              <DeadlinePill deadline={l.deadline} />
              <span style={{ marginLeft: 'auto', fontSize: 12, color: t.ink3 }}>{fmtDate(l.letterDate)}</span>
            </div>

            <div style={{ fontSize: 13.5, marginBottom: 2 }}>
              <strong>{l.subject || '(no subject)'}</strong>
            </div>
            <div style={{ fontSize: 12.5, color: t.ink2, marginBottom: 8 }}>
              From {l.sentBy || '—'} to {l.sentTo || '—'}
              {l.letterNumber ? ` · ${l.letterNumber}` : ''}
              {l.letterProject?.shortName ? ` · ${l.letterProject.shortName}` : ''}
            </div>
            {l.remark && (
              <div style={{ fontSize: 12.5, color: t.ink2, marginBottom: 8, background: '#FAFBFA', padding: '6px 9px', borderRadius: 3 }}>
                Note from the office: {l.remark}
              </div>
            )}

            <textarea
              value={drafts[l.id] ?? ''}
              onChange={(e) => setDrafts((d) => ({ ...d, [l.id]: e.target.value }))}
              placeholder="What did you do about this?"
              rows={3}
              style={{ ...inputStyle, resize: 'vertical', fontFamily: t.font }}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center' }}>
              <button
                style={{ ...btnPrimary, opacity: (drafts[l.id] ?? '').trim() ? 1 : 0.5 }}
                disabled={!(drafts[l.id] ?? '').trim() || busyId === l.id}
                onClick={() => submit(l)}
              >
                {busyId === l.id ? 'Sending…' : 'Submit and close'}
              </button>
              {l.letterLinkUrl && (
                <a href={l.letterLinkUrl} target="_blank" rel="noreferrer" style={{ ...btn, textDecoration: 'none', display: 'inline-block' }}>
                  Open the letter
                </a>
              )}
              <span style={{ fontSize: 11.5, color: t.ink3 }}>Sending this closes the letter.</span>
            </div>
          </div>
        ))}
      </Panel>
    </>
  );
}
