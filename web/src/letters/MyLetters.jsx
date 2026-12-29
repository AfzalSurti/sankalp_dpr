import React, { useCallback, useEffect, useState } from 'react';
import { letters as api } from '../api.js';
import { t, btn, btnPrimary, Panel, Pill, Banner, inputStyle, fmtDate, DeadlinePill, Fld } from './ui.jsx';

const CATEGORY_LABEL = { INWARD: 'Inward', OUTWARD: 'Outward', OTHER: 'Other' };
const ACTION_LABEL = { FOLLOW_UP: 'Follow Up', REPLY: 'Reply' };

/**
 * What one person has been asked to deal with. Sending the reply is what closes
 * the letter — there is no second step and nothing to wait for afterwards.
 */
export default function MyLetters({ onCount }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { letters: list } = await api.myPending();
      setRows(list);
      onCount?.(list.length);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, [onCount]);

  useEffect(() => { load(); }, [load]);

  const sent = (letter, outwardNumber) => {
    setDone(outwardNumber
      ? `Letter ${letter.serialLabel} answered with outward letter ${outwardNumber} — thank you.`
      : `Letter ${letter.serialLabel} closed — thank you.`);
    load();
  };

  if (loading) return <div style={{ color: t.ink3, fontSize: 13, padding: 20 }}>Loading your letters…</div>;

  return (
    <>
      <Banner onClose={() => setError('')}>{error}</Banner>
      {done && <Banner tone="success" onClose={() => setDone('')}>{done}</Banner>}

      <Panel
        title={`Letters referred to you — ${rows.length}`}
        note="Reply with an outward letter and submit it. That closes the letter, and the office is told."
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

            {l.letterLinkUrl && (
              <a href={l.letterLinkUrl} target="_blank" rel="noreferrer" style={{ ...btn, textDecoration: 'none', display: 'inline-block', marginBottom: 10 }}>
                Open the letter
              </a>
            )}
            {(l.letterProject?.files ?? []).map((f) => (
              <a key={f.id} href={api.fileUrl(f.id)} target="_blank" rel="noreferrer" style={{ ...btn, textDecoration: 'none', display: 'inline-block', margin: '0 0 10px 6px' }}>
                {f.name}
              </a>
            ))}
            <ReplyForm letter={l} onSent={sent} />
          </div>
        ))}
      </Panel>
    </>
  );
}

/**
 * Tells somebody on their first page that letters are waiting for them. It
 * looks again every minute, so a letter referred now shows without reloading.
 */
export function MyLettersNotice({ show, onCount, onOpen }) {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    const look = () => api.myPending().then(({ letters: list }) => { setRows(list); onCount(list.length); }).catch(() => {});
    look();
    const id = setInterval(look, 60000);
    return () => clearInterval(id);
  }, [onCount]);
  if (!show || !rows.length) return null;
  return (
    <Panel title={`Letters waiting for your reply — ${rows.length}`} accent={t.amber}
      right={<button style={btnPrimary} onClick={onOpen}>Open and reply</button>}>
      {rows.slice(0, 5).map((l) => (
        <div key={l.id} style={{ display: 'flex', gap: 10, padding: '6px 0', borderTop: `1px solid ${t.rule}`, alignItems: 'center', flexWrap: 'wrap', fontSize: 13 }}>
          <strong style={{ width: 190 }}>{l.letterProject.shortName}</strong>
          <Pill fg={t.deep} bg={t.deepSoft}>Sr. {l.serialLabel}</Pill>
          <span style={{ flex: 1, minWidth: 220 }}>{l.sentBy || '—'} · {l.subject || '(no subject)'}</span>
          <DeadlinePill deadline={l.deadline} />
        </div>
      ))}
      {rows.length > 5 && <div style={{ fontSize: 12, color: t.ink3, marginTop: 4 }}>and {rows.length - 5} more</div>}
    </Panel>
  );
}

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/**
 * The answer to one letter: a new outward letter that the system numbers, one
 * already in the register, or only a description when no letter was written.
 */
function ReplyForm({ letter, onSent }) {
  // a reply goes back the way the letter came
  const blank = () => ({ letterDate: today(), sentBy: letter.sentTo || '', sentTo: letter.sentBy || '', ccTo: '', subject: letter.subject || '' });
  const [mode, setMode] = useState(letter.actionType === 'FOLLOW_UP' ? 'none' : 'new');
  const [choices, setChoices] = useState(null);
  const [picked, setPicked] = useState(null);
  const [f, setF] = useState(blank);
  const [remark, setRemark] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (mode === 'none') return;
    api.outwardChoices(letter.id).then(setChoices).catch((e) => setError(e.message));
  }, [letter.id, mode]);

  const choose = (id) => {
    const l = choices.letters.find((x) => x.id === id) ?? null;
    setPicked(l);
    const start = blank();
    setF(!l ? start : {
      letterDate: l.letterDate ? l.letterDate.slice(0, 10) : start.letterDate,
      sentBy: l.sentBy || start.sentBy, sentTo: l.sentTo || start.sentTo, ccTo: l.ccTo, subject: l.subject || start.subject,
    });
  };
  const switchTo = (m) => { setMode(m); setPicked(null); setF(blank()); setError(''); };

  const filled = mode === 'none' || (f.sentBy.trim() && f.sentTo.trim() && f.subject.trim() && (mode === 'new' || picked));
  const ready = !!remark.trim() && !!filled && !busy;

  const submit = async () => {
    setBusy(true); setError('');
    try {
      const outward = mode === 'none' ? null : { ...f, letterDate: f.letterDate || null, letterId: picked?.id ?? null };
      const r = await api.submit(letter.id, { remark: remark.trim(), outward });
      onSent(letter, r.outwardNumber);
    } catch (e) { setError(e.message); setBusy(false); }
  };

  // what the office already wrote on an existing letter is shown, not changed
  const field = (k, props = {}) => {
    const locked = !!picked?.[k];
    return (
      <input value={f[k]} readOnly={locked} title={locked ? 'Already filled in on this letter' : undefined}
        onChange={(e) => setF((x) => ({ ...x, [k]: e.target.value }))}
        style={{ ...inputStyle, ...(locked ? { background: '#F0F1EE', color: t.ink2 } : {}) }} {...props} />
    );
  };

  return (
    <div style={{ background: '#FAFBFA', border: `1px solid ${t.rule}`, borderRadius: 4, padding: 12 }}>
      <Banner onClose={() => setError('')}>{error}</Banner>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Fld label="Outward letter" w={250}>
          <select value={mode} onChange={(e) => switchTo(e.target.value)} style={inputStyle}>
            <option value="new">Generate a new outward number</option>
            <option value="existing">Select an existing outward number</option>
            <option value="none">No outward letter</option>
          </select>
        </Fld>
        {mode === 'new' && (
          <Fld label="Outward number" hint="Given by the system when you submit.">
            <input readOnly value={choices?.nextNumber ?? '…'} style={{ ...inputStyle, background: '#F0F1EE', fontWeight: 600 }} />
          </Fld>
        )}
        {mode === 'existing' && (
          <Fld label="Outward number">
            <select value={picked?.id ?? ''} disabled={!choices} onChange={(e) => choose(e.target.value)} style={inputStyle}>
              <option value="">— select —</option>
              {(choices?.letters ?? []).map((o) => (
                <option key={o.id} value={o.id}>{o.letterNumber} — {(o.subject || 'blank').slice(0, 70)}</option>
              ))}
            </select>
          </Fld>
        )}
      </div>

      {(mode === 'new' || picked) && (
        <>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Fld label="Letter Date" w={160}>{field('letterDate', { type: 'date' })}</Fld>
            <Fld label="From">{field('sentBy')}</Fld>
            <Fld label="To">{field('sentTo')}</Fld>
            <Fld label="CC">{field('ccTo')}</Fld>
          </div>
          <Fld label="Subject">{field('subject')}</Fld>
        </>
      )}
      <Fld label="Description">
        <textarea value={remark} onChange={(e) => setRemark(e.target.value)} rows={3}
          placeholder={mode === 'none' ? 'What did you do about this?' : 'What does the reply say?'}
          style={{ ...inputStyle, resize: 'vertical' }} />
      </Fld>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button style={{ ...btnPrimary, opacity: ready ? 1 : 0.5 }} disabled={!ready} onClick={submit}>
          {busy ? 'Submitting…' : 'Submit'}
        </button>
        <span style={{ fontSize: 11.5, color: t.ink3 }}>Submitting closes the letter and tells the office.</span>
      </div>
    </div>
  );
}
