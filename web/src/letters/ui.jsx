import React from 'react';

export const t = {
  bg: '#F4F6F3', panel: '#FFFFFF', rule: '#DCE3DF',
  ink: '#17201D', ink2: '#44524D', ink3: '#7C8A84',
  deep: '#1F4E46', deepSoft: '#E6EFEC',
  green: '#2E7D5B', greenSoft: '#E2F0E9',
  amber: '#C98A0E', amberSoft: '#FBF0D8',
  red: '#B4413C', redSoft: '#F7E6E4',
  blue: '#2C5C8A', blueSoft: '#E3ECF5',
  font: "'Inter','Segoe UI',system-ui,-apple-system,sans-serif",
};

export const inputStyle = {
  width: '100%', padding: '7px 9px', fontSize: 13, border: `1px solid ${t.rule}`,
  borderRadius: 3, font: `13px ${t.font}`, boxSizing: 'border-box', background: '#fff', color: t.ink,
};

export const sm = { ...inputStyle, padding: '4px 6px', fontSize: 12.5 };

export const btn = {
  background: '#fff', border: `1px solid ${t.rule}`, borderRadius: 3, padding: '6px 11px',
  fontSize: 12.5, cursor: 'pointer', color: t.ink, font: `12.5px ${t.font}`,
};

export const btnPrimary = { ...btn, background: t.deep, color: '#fff', border: 'none', fontWeight: 600 };
export const btnDanger = { ...btn, color: t.red, borderColor: `${t.red}55` };

export const th = {
  padding: '7px 8px', fontSize: 11, color: t.ink3, textAlign: 'left',
  fontWeight: 600, whiteSpace: 'nowrap', background: '#FAFBFA',
};

export function Panel({ title, note, right, accent, children, style }) {
  return (
    <div style={{
      background: t.panel, border: `1px solid ${t.rule}`, borderRadius: 4,
      borderLeft: accent ? `3px solid ${accent}` : `1px solid ${t.rule}`,
      padding: 14, marginBottom: 14, ...style,
    }}>
      {(title || right) && (
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: note ? 4 : 10, flexWrap: 'wrap' }}>
          {title && <div style={{ fontWeight: 700, fontSize: 14, color: t.ink }}>{title}</div>}
          {right && <div style={{ marginLeft: 'auto' }}>{right}</div>}
        </div>
      )}
      {note && <div style={{ fontSize: 12, color: t.ink3, marginBottom: 10, lineHeight: 1.5, maxWidth: 820 }}>{note}</div>}
      {children}
    </div>
  );
}

export function Pill({ fg = t.ink3, bg = '#F0F1EE', children, title }) {
  return (
    <span title={title} style={{
      display: 'inline-block', padding: '1px 7px', borderRadius: 9, fontSize: 11,
      fontWeight: 600, color: fg, background: bg, whiteSpace: 'nowrap',
    }}>{children}</span>
  );
}

const TONES = {
  success: [t.green, t.greenSoft],
  warning: [t.amber, t.amberSoft],
  info: [t.blue, t.blueSoft],
  danger: [t.red, t.redSoft],
  muted: [t.ink3, '#F0F1EE'],
};

export function StatusPill({ status }) {
  const [fg, bg] = TONES[status?.tone] ?? TONES.muted;
  return <Pill fg={fg} bg={bg}>{status?.label ?? '—'}</Pill>;
}

export function Modal({ title, onClose, width = 620, children, footer }) {
  return (
    <div
      role="dialog" aria-modal="true" aria-label={title}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(16,24,22,.44)', zIndex: 60,
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: 24, overflowY: 'auto',
      }}
    >
      <div style={{ background: '#fff', borderRadius: 6, width: '100%', maxWidth: width, boxShadow: '0 16px 44px rgba(0,0,0,.26)', marginTop: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderBottom: `1px solid ${t.rule}` }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{title}</div>
          <button onClick={onClose} aria-label="Close" style={{ ...btn, marginLeft: 'auto', padding: '3px 9px' }}>✕</button>
        </div>
        <div style={{ padding: 18 }}>{children}</div>
        {footer && <div style={{ padding: '12px 18px', borderTop: `1px solid ${t.rule}`, display: 'flex', gap: 8, alignItems: 'center' }}>{footer}</div>}
      </div>
    </div>
  );
}

export function Fld({ label, w, hint, children }) {
  return (
    <div style={{ width: w, flex: w ? undefined : 1, minWidth: 140, marginBottom: 10 }}>
      <div style={{ fontSize: 11, color: t.ink3, fontWeight: 600, marginBottom: 4 }}>{label}</div>
      {children}
      {hint && <div style={{ fontSize: 10.5, color: t.ink3, marginTop: 3 }}>{hint}</div>}
    </div>
  );
}

/** Two taps to destroy anything, and it forgets after four seconds. */
export function ConfirmButton({ label, confirmLabel = 'Sure?', onConfirm, style }) {
  const [armed, setArmed] = React.useState(false);
  React.useEffect(() => {
    if (!armed) return undefined;
    const id = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(id);
  }, [armed]);
  return (
    <button
      onClick={(e) => { e.stopPropagation(); if (armed) { onConfirm(); setArmed(false); } else setArmed(true); }}
      style={{ ...btnDanger, ...(armed ? { background: t.red, color: '#fff', borderColor: t.red } : {}), ...style }}
    >{armed ? confirmLabel : label}</button>
  );
}

/** A text box that offers what the register has used before. */
export function Suggest({ value, onChange, options = [], placeholder, style }) {
  const id = React.useId();
  return (
    <>
      <input
        value={value ?? ''} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} list={id} style={{ ...inputStyle, ...style }}
      />
      <datalist id={id}>
        {options.slice(0, 60).map((o) => <option key={o} value={o} />)}
      </datalist>
    </>
  );
}

/**
 * Who a letter is referred to: somebody with an account, or a name typed under
 * "Other…". A typed name is offered again once a letter has been saved with it.
 */
export function ReferredPicker({ userId, name, employees, others = [], onChange }) {
  const [typing, setTyping] = React.useState(false);
  const known = employees.some((e) => e.id === userId);
  const names = !userId && name && !typing && !others.includes(name) ? [name, ...others] : others;

  const pick = (v) => {
    setTyping(v === 'other');
    if (v.startsWith('u:')) onChange({ userId: v.slice(2), name: '' });
    else onChange({ userId: '', name: v.startsWith('n:') ? v.slice(2) : '' });
  };
  // typing the name of somebody who has an account means that person
  const settle = () => {
    const typed = name.trim().toLowerCase();
    const match = typed && employees.find((e) => e.name.trim().toLowerCase() === typed);
    if (match) { setTyping(false); onChange({ userId: match.id, name: '' }); }
  };

  return (
    <>
      <select value={typing ? 'other' : userId ? `u:${userId}` : name ? `n:${name}` : ''} onChange={(e) => pick(e.target.value)} style={inputStyle}>
        <option value="">— nobody</option>
        {userId && !known && <option value={`u:${userId}`}>{name || 'Former employee'}</option>}
        {employees.map((e) => <option key={e.id} value={`u:${e.id}`}>{e.name}</option>)}
        {!!names.length && (
          <optgroup label="Others">
            {names.map((n) => <option key={n} value={`n:${n}`}>{n}</option>)}
          </optgroup>
        )}
        <option value="other">Other — type a name…</option>
      </select>
      {typing && (
        <input
          autoFocus value={name} onChange={(e) => onChange({ userId: '', name: e.target.value })} onBlur={settle}
          aria-label="Name of the person" placeholder="Type the name" style={{ ...inputStyle, marginTop: 6 }}
        />
      )}
    </>
  );
}

/** How long is left to answer a letter, or how late it is. */
export function DeadlinePill({ deadline }) {
  if (!deadline) return null;
  const n = deadline.daysLeft;
  const days = (x) => `${x} day${x === 1 ? '' : 's'}`;
  const title = `Reply due by ${fmtDate(deadline.dueOn)}`;
  if (n < 0) return <Pill fg="#fff" bg={t.red} title={title}>Reply overdue by {days(-n)}</Pill>;
  if (n === 0) return <Pill fg={t.red} bg={t.redSoft} title={title}>Last day to reply</Pill>;
  return n <= 2
    ? <Pill fg={t.red} bg={t.redSoft} title={title}>{days(n)} remaining</Pill>
    : <Pill fg={t.amber} bg={t.amberSoft} title={title}>{days(n)} remaining</Pill>;
}

/** "3, 12, 45a" as a list — the same reading the server gives it. */
export const parseSerialList = (v) => String(v ?? '').split(/[,;&\s]+/).filter(Boolean);

/**
 * Pick any number of letters from the register. The value is the stored text,
 * "3, 12, 45a". The list stays open while ticking, and what is picked shows as
 * chips that can be taken off one by one.
 */
export function LetterPicker({ value, onChange, rows }) {
  const [open, setOpen] = React.useState(false);
  const [up, setUp] = React.useState(false);
  const [q, setQ] = React.useState('');
  const box = React.useRef(null);
  const panel = React.useRef(null);
  const picked = parseSerialList(value);
  const has = (s) => picked.some((p) => p.toLowerCase() === s.toLowerCase());
  const toggle = (s) => onChange(
    (has(s) ? picked.filter((p) => p.toLowerCase() !== s.toLowerCase()) : [...picked, s]).join(', '),
  );

  const openOrClose = () => {
    if (!open) {
      // the field sits low in the form, so the list opens upwards when it must
      const at = box.current.getBoundingClientRect();
      setUp(window.innerHeight - at.bottom < 330 && at.top > 330);
      setQ('');
    }
    setOpen(!open);
  };

  React.useEffect(() => {
    if (!open) return undefined;
    panel.current?.scrollIntoView({ block: 'nearest' });
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, [open]);

  const find = q.trim().toLowerCase();
  const shown = !find ? rows : rows.filter((r) => (
    `${r.serialLabel} ${r.subject ?? ''} ${r.letterNumber ?? ''}`.toLowerCase().includes(find)
  ));

  return (
    <div
      ref={box} style={{ position: 'relative' }}
      onKeyDown={(e) => { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); } }}
    >
      <div style={{ ...inputStyle, display: 'flex', flexWrap: 'wrap', gap: 4, alignItems: 'center', padding: '4px 6px', minHeight: 32 }}>
        {picked.map((s) => (
          <span key={s} style={{ display: 'inline-flex', alignItems: 'center', background: t.deepSoft, color: t.deep, borderRadius: 3, fontSize: 12, fontWeight: 600 }}>
            <span style={{ padding: '2px 0 2px 7px' }}>{s}</span>
            <button
              type="button" aria-label={`Remove ${s}`} onClick={() => toggle(s)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: t.deep, padding: '2px 7px', fontSize: 11 }}
            >✕</button>
          </span>
        ))}
        <button
          type="button" aria-expanded={open} onClick={openOrClose}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: t.ink2, font: `12.5px ${t.font}`, padding: '3px', flex: 1, textAlign: 'left', whiteSpace: 'nowrap' }}
        >{picked.length ? 'Add more ▾' : 'Select letters ▾'}</button>
      </div>

      {open && (
        <div ref={panel} style={{
          position: 'absolute', [up ? 'bottom' : 'top']: 'calc(100% + 4px)', left: 0, zIndex: 5, width: 420, maxWidth: 'calc(100vw - 84px)',
          background: '#fff', border: `1px solid ${t.rule}`, borderRadius: 4, boxShadow: '0 10px 28px rgba(0,0,0,.2)',
          boxSizing: 'border-box', padding: 8,
        }}>
          <input
            autoFocus value={q} onChange={(e) => setQ(e.target.value)}
            aria-label="Search letters" placeholder="Search Sr., subject or letter number" style={inputStyle}
          />
          <div style={{ height: 220, overflowY: 'auto', margin: '6px 0' }}>
            {shown.map((r) => (
              <label key={r.id} style={{
                display: 'flex', gap: 8, alignItems: 'flex-start', padding: '5px 6px', fontSize: 12.5, cursor: 'pointer',
                borderRadius: 3, background: has(r.serialLabel) ? t.deepSoft : undefined,
              }}>
                <input type="checkbox" checked={has(r.serialLabel)} onChange={() => toggle(r.serialLabel)} style={{ margin: '2px 0 0' }} />
                <strong style={{ minWidth: 30 }}>{r.serialLabel}</strong>
                <span style={{ color: t.ink2, minWidth: 0, overflowWrap: 'anywhere' }}>
                  {r.letterNumber && <span style={{ display: 'block', color: t.deep, fontWeight: 600 }}>{r.letterNumber}</span>}
                  {r.subject}
                </span>
              </label>
            ))}
            {!shown.length && <div style={{ padding: 8, fontSize: 12.5, color: t.ink3 }}>No letter matches that.</div>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', fontSize: 12, color: t.ink3 }}>
            {picked.length} selected
            <button type="button" style={{ ...btn, marginLeft: 'auto' }} onClick={() => setOpen(false)}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}

export const fmtDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
};

export const toDateInput = (iso) => (iso ? new Date(iso).toISOString().slice(0, 10) : '');

export function Banner({ tone = 'danger', children, onClose }) {
  const [fg, bg] = TONES[tone] ?? TONES.danger;
  if (!children) return null;
  return (
    <div role="alert" style={{
      background: bg, color: fg, border: `1px solid ${fg}33`, borderRadius: 4,
      padding: '9px 12px', fontSize: 13, marginBottom: 12, display: 'flex', gap: 10, alignItems: 'center',
    }}>
      <span style={{ flex: 1 }}>{children}</span>
      {onClose && <button onClick={onClose} style={{ ...btn, padding: '2px 8px' }}>Dismiss</button>}
    </div>
  );
}

/* ---------------- CSV, which Excel opens directly ---------------- */

export function toCsv(headers, rows) {
  const cell = (v) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return `﻿${[headers, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')}`;
}

export function download(filename, text, type = 'text/csv;charset=utf-8') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Tolerant of quoted fields, embedded commas and both line endings. */
export function parseCsv(text) {
  const clean = text.replace(/^﻿/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < clean.length; i += 1) {
    const c = clean[i];
    if (quoted) {
      if (c === '"') {
        if (clean[i + 1] === '"') { cell += '"'; i += 1; } else quoted = false;
      } else cell += c;
      continue;
    }
    if (c === '"') { quoted = true; continue; }
    if (c === ',') { row.push(cell); cell = ''; continue; }
    if (c === '\r') continue;
    if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; continue; }
    cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => String(x).trim() !== ''));
}
