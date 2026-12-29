import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { letters as api } from '../api.js';
import {
  t, inputStyle, sm, btn, btnPrimary, th, Panel, Pill, StatusPill, Modal, Fld,
  ConfirmButton, Suggest, LetterPicker, ReferredPicker, DeadlinePill, Banner, fmtDate, toDateInput, toCsv, parseCsv, download,
} from './ui.jsx';
import PendingLetters from './PendingLetters.jsx';
import SubmittedReplies from './SubmittedReplies.jsx';
import RegisterFiles from './RegisterFiles.jsx';

const CATEGORIES = ['INWARD', 'OUTWARD', 'OTHER'];
const CATEGORY_LABEL = { INWARD: 'Inward', OUTWARD: 'Outward', OTHER: 'Other' };
const ACTION_LABEL = { FOLLOW_UP: 'Follow Up', REPLY: 'Reply' };

const IMPORT_COLUMNS = [
  'Category', 'Sr No', 'Outward Seq', 'Letter Number', 'Letter Date', 'Sent By', 'Sent To',
  'Subject', 'CC To', 'Referred To', 'Subject Category', 'Letter Link URL', 'Needs Reply',
  'Reply Of Serial', 'Remark',
];

/** `focus` ({ projectId, letterId }) opens one letter straight away. */
export default function LetterRegister({ focus = null, onFocusUsed }) {
  const [projects, setProjects] = useState([]);
  const [open, setOpen] = useState(focus);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { projects: list } = await api.projects();
      setProjects(list);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => { if (focus) onFocusUsed?.(); }, [focus, onFocusUsed]);

  if (loading) return <div style={{ color: t.ink3, fontSize: 13, padding: 20 }}>Loading the registers…</div>;

  if (open) {
    return (
      <LetterTable
        projectId={open.projectId}
        openLetter={open.letterId}
        onBack={() => { setOpen(null); refresh(); }}
      />
    );
  }

  return (
    <>
      <Banner onClose={() => setError('')}>{error}</Banner>
      <PendingLetters onOpen={setOpen} />
      <ProjectList projects={projects} onOpen={(projectId) => setOpen({ projectId })} onChanged={refresh} setError={setError} />
    </>
  );
}

/* ======================= the registers ======================= */

function ProjectList({ projects, onOpen, onChanged, setError }) {
  const [filter, setFilter] = useState('');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);

  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((p) => [p.projectNumber, p.projectCode, p.shortName, p.fullName]
      .some((v) => String(v ?? '').toLowerCase().includes(q)));
  }, [projects, filter]);

  return (
    <Panel
      title={`Letter registers — ${projects.length}`}
      note="One register per project, each with its own running serial and outward sequence. Open a register to work through its letters."
      right={
        <div style={{ display: 'flex', gap: 8 }}>
          <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter…" style={{ ...inputStyle, width: 190 }} />
          <button style={btnPrimary} onClick={() => setAdding(true)}>Add register</button>
        </div>
      }
    >
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              <th style={{ ...th, width: 42 }}>Sr.</th>
              <th style={{ ...th, width: 90 }}>Project No.</th>
              <th style={{ ...th, width: 120 }}>Project Code</th>
              <th style={{ ...th, minWidth: 180 }}>Short Name</th>
              <th style={th}>Full Name</th>
              <th style={{ ...th, width: 90 }}>Letters</th>
              <th style={{ ...th, width: 96 }}>Synced</th>
              <th style={{ ...th, width: 230 }} />
            </tr>
          </thead>
          <tbody>
            {!shown.length && (
              <tr><td colSpan={8} style={{ padding: 14, color: t.ink3 }}>
                {projects.length ? 'Nothing matches that filter.' : 'No registers yet — add one to start.'}
              </td></tr>
            )}
            {shown.map((p, i) => (
              <tr key={p.id} style={{ borderTop: `1px solid ${t.rule}`, cursor: 'pointer' }} onClick={() => onOpen(p.id)}>
                <td style={{ padding: '7px 8px', color: t.ink3 }}>{i + 1}</td>
                <td style={{ padding: '7px 8px', fontWeight: 600 }}>{p.projectNumber}</td>
                <td style={{ padding: '7px 8px' }}>{p.projectCode}</td>
                <td style={{ padding: '7px 8px' }}>{p.shortName}</td>
                <td style={{ padding: '7px 8px', color: t.ink2, fontSize: 12 }}>
                  {(p.fullName || '').slice(0, 110)}{(p.fullName || '').length > 110 ? '…' : ''}
                </td>
                <td style={{ padding: '7px 8px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{p.letterCount}</td>
                <td style={{ padding: '7px 8px' }}>
                  {p.synced
                    ? <Pill fg={t.green} bg={t.greenSoft} title={p.linkedProject?.name}>Synced</Pill>
                    : <Pill>Letter only</Pill>}
                </td>
                <td style={{ padding: '5px 8px', textAlign: 'right', whiteSpace: 'nowrap' }} onClick={(e) => e.stopPropagation()}>
                  <button style={btn} onClick={() => onOpen(p.id)}>Open</button>
                  <button style={{ ...btn, marginLeft: 5 }} onClick={() => setEditing(p)}>Edit</button>
                  {!p.synced && (
                    <button style={{ ...btn, marginLeft: 5 }} onClick={async () => {
                      try { await api.syncToMain(p.id); onChanged(); } catch (e) { setError(e.message); }
                    }}>Sync</button>
                  )}
                  <ConfirmButton
                    label="Delete" confirmLabel={`Delete ${p.letterCount} letters?`} style={{ marginLeft: 5 }}
                    onConfirm={async () => {
                      try { await api.deleteProject(p.id); onChanged(); } catch (e) { setError(e.message); }
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {adding && <AddProject onClose={() => setAdding(false)} onSaved={() => { setAdding(false); onChanged(); }} />}
      {editing && <EditProject project={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); onChanged(); }} />}
    </Panel>
  );
}

function AddProject({ onClose, onSaved }) {
  const [form, setForm] = useState({
    projectNumber: '', projectCode: '', shortName: '', fullName: '',
    projectCoordinator: '', projectEngineer: '', createMainProject: true,
  });
  const [mains, setMains] = useState([]);
  const [importFrom, setImportFrom] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => { api.mainProjects().then((r) => setMains(r.projects)).catch(() => {}); }, []);

  const pickMain = (id) => {
    setImportFrom(id);
    const m = mains.find((x) => x.id === id);
    if (m) setForm((f) => ({ ...f, projectNumber: m.number || f.projectNumber, projectCode: m.code, shortName: m.name, fullName: m.name }));
  };

  const save = async () => {
    setError(''); setBusy(true);
    try {
      if (importFrom) {
        await api.importProject({ projectId: importFrom, projectNumber: form.projectNumber, projectCode: form.projectCode });
      } else {
        await api.createProject(form);
      }
      onSaved();
    } catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <Modal title="Add a letter register" onClose={onClose} width={660}
      footer={<>
        <button style={btn} onClick={onClose}>Cancel</button>
        <button style={{ ...btnPrimary, marginLeft: 'auto' }} disabled={busy} onClick={save}>
          {busy ? 'Saving…' : 'Create register'}
        </button>
      </>}>
      <Banner onClose={() => setError('')}>{error}</Banner>

      {!!mains.length && (
        <Fld label="Start from a project that already exists" hint="Optional — this fills the fields in and links the two together.">
          <select value={importFrom} onChange={(e) => pickMain(e.target.value)} style={inputStyle}>
            <option value="">— start a new one —</option>
            {mains.map((m) => <option key={m.id} value={m.id}>{m.number ? `${m.number} · ` : ''}{m.code} — {m.name}</option>)}
          </select>
        </Fld>
      )}

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Fld label="Project Number" w={150}><input value={form.projectNumber} onChange={set('projectNumber')} placeholder="376" style={inputStyle} /></Fld>
        <Fld label="Project Code" w={190}><input value={form.projectCode} onChange={set('projectCode')} placeholder="GSIR2305R" style={inputStyle} /></Fld>
        <Fld label="Short Name"><input value={form.shortName} onChange={set('shortName')} placeholder="Vadodara TO SOU" style={inputStyle} /></Fld>
      </div>
      <Fld label="Full Name"><input value={form.fullName} onChange={set('fullName')} style={inputStyle} /></Fld>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Fld label="Project Coordinator"><input value={form.projectCoordinator} onChange={set('projectCoordinator')} style={inputStyle} /></Fld>
        <Fld label="Project Engineer"><input value={form.projectEngineer} onChange={set('projectEngineer')} style={inputStyle} /></Fld>
      </div>
      <div style={{ fontSize: 12.5, color: t.ink2, marginTop: 4 }}>
        Outward letters will be numbered{' '}
        <code style={{ background: t.deepSoft, padding: '1px 5px', borderRadius: 3 }}>
          {form.projectNumber || '376'}/{form.projectCode || 'CODE'}/01/01
        </code>
      </div>
    </Modal>
  );
}

function EditProject({ project, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    projectNumber: project.projectNumber, projectCode: project.projectCode,
    shortName: project.shortName, fullName: project.fullName ?? '',
    projectCoordinator: project.projectCoordinator ?? '', projectEngineer: project.projectEngineer ?? '',
  }));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const renumbers = form.projectNumber.trim() !== project.projectNumber || form.projectCode.trim() !== project.projectCode;

  const save = async () => {
    setError(''); setBusy(true);
    try { await api.updateProject(project.id, form); onSaved(); } catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <Modal title={`Edit project — ${project.projectNumber}/${project.projectCode}`} onClose={onClose} width={660}
      footer={<>
        <button style={btn} onClick={onClose}>Cancel</button>
        <button style={{ ...btnPrimary, marginLeft: 'auto' }} disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save'}</button>
      </>}>
      <Banner onClose={() => setError('')}>{error}</Banner>
      <Fld label="Short Name"><input value={form.shortName} onChange={set('shortName')} style={inputStyle} /></Fld>
      <Fld label="Full Name"><textarea rows={3} value={form.fullName} onChange={set('fullName')} style={{ ...inputStyle, resize: 'vertical' }} /></Fld>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Fld label="Project Number"><input value={form.projectNumber} onChange={set('projectNumber')} style={inputStyle} /></Fld>
        <Fld label="Project Code"><input value={form.projectCode} onChange={set('projectCode')} style={inputStyle} /></Fld>
      </div>
      {renumbers && (
        <Banner tone="warning">
          Changing the number or code also renumbers the outward letters that were numbered automatically.
          Numbers typed by hand stay as they are.
        </Banner>
      )}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Fld label="Project Coordinator"><input value={form.projectCoordinator} onChange={set('projectCoordinator')} style={inputStyle} /></Fld>
        <Fld label="Project Engineer"><input value={form.projectEngineer} onChange={set('projectEngineer')} style={inputStyle} /></Fld>
      </div>
    </Modal>
  );
}

/* ======================= one register ======================= */

const BLANK_FILTERS = {
  serialLabel: '', letterDate: '', letterNumber: '', category: '', action: '',
  sentBy: '', sentTo: '', subject: '', ccTo: '',
};

function LetterTable({ projectId, openLetter = null, onBack }) {
  const [project, setProject] = useState(null);
  const [rows, setRows] = useState([]);
  const [next, setNext] = useState({ serial: '', outwardSequence: '' });
  const [people, setPeople] = useState({ employees: [], others: [] });
  const [renaming, setRenaming] = useState(false);
  const [suggest, setSuggest] = useState({});
  const [filters, setFilters] = useState(BLANK_FILTERS);
  const [selected, setSelected] = useState(() => new Set());
  const [editing, setEditing] = useState(openLetter);
  const [addingOld, setAddingOld] = useState(false);
  const [importing, setImporting] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const scroller = useRef(null);

  const load = useCallback(async () => {
    try {
      const data = await api.project(projectId);
      setProject(data.project);
      setRows(data.letters);
      setNext(data.next);
    } catch (e) { setError(e.message); }
  }, [projectId]);

  useEffect(() => { load(); }, [load]);
  const loadPeople = useCallback(() => { api.employees().then(setPeople).catch(() => {}); }, []);
  useEffect(() => {
    loadPeople();
    api.suggestions(projectId).then(setSuggest).catch(() => {});
  }, [projectId, loadPeople]);

  const shown = useMemo(() => rows.filter((r) => {
    const f = filters;
    const has = (v, q) => !q || String(v ?? '').toLowerCase().includes(q.toLowerCase());
    if (!has(r.serialLabel, f.serialLabel)) return false;
    if (f.letterDate && !fmtDate(r.letterDate).includes(f.letterDate)) return false;
    if (!has(r.letterNumber, f.letterNumber)) return false;
    if (f.category && r.category !== f.category) return false;
    if (f.action) {
      if (f.action === 'PENDING' && r.actionStatus !== 'PENDING') return false;
      if (f.action === 'CLOSE' && r.actionStatus !== 'CLOSE') return false;
      if (f.action === 'NONE' && r.actionType) return false;
    }
    if (!has(r.sentBy, f.sentBy)) return false;
    if (!has(r.sentTo, f.sentTo)) return false;
    if (!has(r.subject, f.subject)) return false;
    if (!has(r.ccTo, f.ccTo)) return false;
    return true;
  }), [rows, filters]);

  const filtering = Object.values(filters).some(Boolean);
  const pending = rows.filter((r) => r.actionStatus === 'PENDING' || (r.needsReply && !r.repliedAt))
    .sort((a, b) => (a.deadline?.daysLeft ?? Infinity) - (b.deadline?.daysLeft ?? Infinity));

  const submitted = rows.filter((r) => r.replySubmittedAt && !r.replySeenAt)
    .map((r) => ({ ...r, replyLetter: rows.find((x) => x.id === r.replyLetterId) ?? null }));

  const run = async (fn) => {
    setBusy(true); setError('');
    try { await fn(); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const addBlank = (category) => run(async () => {
    const { letter } = await api.add(projectId, { category });
    setEditing(letter.id);
  });

  const exportCsv = () => {
    const body = shown.map((r) => [
      CATEGORY_LABEL[r.category], r.serialLabel, r.outwardSequence ?? '', r.letterNumber,
      fmtDate(r.letterDate), r.sentBy, r.sentTo, r.subject, r.ccTo, r.referredTo,
      r.subjectCategory, r.letterLinkUrl ?? '',
      r.needsReply === null ? '' : (r.needsReply ? 'Yes' : 'No'),
      r.replyOfSerial ?? '', r.remark,
    ]);
    download(`letters-${project?.projectNumber ?? ''}-${project?.projectCode ?? ''}.csv`, toCsv(IMPORT_COLUMNS, body));
  };

  const sampleCsv = () => download('letter-import-template.csv', toCsv(IMPORT_COLUMNS, [
    ['Inward', '1', '', 'AB/TC/3558', '10/08/2023', 'EE, R&B Division', 'GDRPL', 'Deposit Letter', 'DEE', '', 'LAQ', '', 'No', '', ''],
    ['Outward', '2', '', '', '14/08/2023', 'GDRPL', 'EE, R&B Division', 'Reply to deposit letter', '', '', 'LAQ', '', '', '1', ''],
  ]));

  if (!project) return <div style={{ color: t.ink3, padding: 20, fontSize: 13 }}>{error || 'Loading the register…'}</div>;

  return (
    <>
      <Banner onClose={() => setError('')}>{error}</Banner>

      <div style={{ position: 'sticky', top: 0, zIndex: 20, background: t.bg, paddingBottom: 8 }}>
        <Panel style={{ marginBottom: 8 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <button style={btn} onClick={onBack}>← All registers</button>
            <div style={{ fontWeight: 700, fontSize: 15 }}>
              {project.projectNumber}/{project.projectCode}
              <span style={{ fontWeight: 400, color: t.ink2 }}> — {project.shortName}</span>
            </div>
            <button style={btn} onClick={() => setRenaming(true)}>Edit project</button>
            {project.synced ? <Pill fg={t.green} bg={t.greenSoft}>Synced</Pill> : <Pill>Letter only</Pill>}
            {!!pending.length && <Pill fg={t.amber} bg={t.amberSoft}>{pending.length} to reply</Pill>}
            <span style={{ marginLeft: 'auto', fontSize: 12, color: t.ink3 }}>
              next Sr. {next.serial} · next outward {next.outwardSequence}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
            <button style={btnPrimary} disabled={busy} onClick={() => addBlank('OUTWARD')}>Add Outward</button>
            <button style={btnPrimary} disabled={busy} onClick={() => addBlank('INWARD')}>Add Inward</button>
            <button style={btnPrimary} disabled={busy} onClick={() => addBlank('OTHER')}>Add Other</button>
            <button style={btn} onClick={() => setAddingOld(true)}>Add Old Letter</button>
            <span style={{ width: 10 }} />
            <button style={btn} onClick={sampleCsv}>Sample Excel</button>
            <button style={btn} onClick={() => setImporting({ rows: [], errors: [] })}>Import Excel</button>
            <button style={btn} onClick={exportCsv}>Export Excel</button>
            <span style={{ width: 10 }} />
            <button style={btn} onClick={() => { scroller.current?.scrollBy({ left: -420, behavior: 'smooth' }); }}>◀</button>
            <button style={btn} onClick={() => { scroller.current?.scrollBy({ left: 420, behavior: 'smooth' }); }}>▶</button>
            {!!selected.size && (
              <ConfirmButton
                label={`Delete ${selected.size} selected`} confirmLabel="Delete them?"
                style={{ marginLeft: 'auto' }}
                onConfirm={() => run(async () => {
                  for (const id of selected) await api.remove(id);
                  setSelected(new Set());
                })}
              />
            )}
            {filtering && (
              <span style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
                <Pill fg={t.blue} bg={t.blueSoft}>Showing {shown.length} of {rows.length}</Pill>
                <button style={btn} onClick={() => setFilters(BLANK_FILTERS)}>Clear</button>
              </span>
            )}
          </div>
        </Panel>
      </div>

      <RegisterFiles projectId={projectId} />
      <SubmittedReplies rows={submitted} onOpen={(f) => setEditing(f.letterId)} onSeen={load} />

      {!!pending.length && (
        <Panel title={`Letters you should reply to — ${pending.length}`} accent={t.amber}
          note="An inward or other letter with an action still open, or one marked as needing a reply that has not had one. Each has 7 days from the day it is referred.">
          {pending.slice(0, 12).map((r) => (
            <div key={r.id} style={{ display: 'flex', gap: 10, padding: '6px 0', borderTop: `1px solid ${t.rule}`, alignItems: 'center', flexWrap: 'wrap' }}>
              <Pill fg={t.deep} bg={t.deepSoft}>{r.serialLabel}</Pill>
              <Pill>{CATEGORY_LABEL[r.category]}</Pill>
              <span style={{ fontSize: 12, color: t.ink3, width: 86 }}>{fmtDate(r.letterDate)}</span>
              <span style={{ flex: 1, minWidth: 220, fontSize: 13 }}>
                <strong>{r.sentBy || '—'}</strong> · {r.subject || '(no subject)'}
              </span>
              {r.referredTo && <Pill fg={t.blue} bg={t.blueSoft}>{r.referredTo}</Pill>}
              <DeadlinePill deadline={r.deadline} />
              {r.actionType
                ? <Pill fg={t.amber} bg={t.amberSoft}>{ACTION_LABEL[r.actionType]}</Pill>
                : (
                  <button style={btn} onClick={() => run(() => api.update(r.id, { markReplied: true }))}>Mark replied</button>
                )}
              <button style={btn} onClick={() => setEditing(r.id)}>Open</button>
            </div>
          ))}
        </Panel>
      )}

      <Panel style={{ padding: 0, overflow: 'hidden' }}>
        <div ref={scroller} style={{ overflowX: 'auto', maxHeight: '64vh', overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, fontSize: 13, minWidth: 1180 }}>
            <thead style={{ position: 'sticky', top: 0, zIndex: 10 }}>
              <tr>
                <th style={{ ...th, ...stickLeft(0), width: 34 }}>
                  <input
                    type="checkbox"
                    checked={!!shown.length && shown.every((r) => selected.has(r.id))}
                    onChange={(e) => setSelected(e.target.checked ? new Set(shown.map((r) => r.id)) : new Set())}
                  />
                </th>
                <th style={{ ...th, ...stickLeft(34), width: 56 }}>Sr.</th>
                <th style={{ ...th, width: 100 }}>Date</th>
                <th style={{ ...th, width: 210 }}>Letter Number</th>
                <th style={{ ...th, width: 90 }}>Category</th>
                <th style={{ ...th, width: 140 }}>Action</th>
                <th style={{ ...th, width: 150 }}>Sent By</th>
                <th style={{ ...th, width: 150 }}>Sent To</th>
                <th style={{ ...th, minWidth: 230 }}>Subject</th>
                <th style={{ ...th, width: 130 }}>CC To</th>
                <th style={{ ...th, ...stickRight(), width: 108 }}>Actions</th>
              </tr>
              <tr>
                <th style={{ ...th, ...stickLeft(0) }} />
                <th style={{ ...th, ...stickLeft(34) }}><FilterBox v={filters.serialLabel} on={(v) => setFilters({ ...filters, serialLabel: v })} /></th>
                <th style={th}><FilterBox v={filters.letterDate} on={(v) => setFilters({ ...filters, letterDate: v })} ph="dd/mm/yyyy" /></th>
                <th style={th}><FilterBox v={filters.letterNumber} on={(v) => setFilters({ ...filters, letterNumber: v })} /></th>
                <th style={th}>
                  <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} style={sm}>
                    <option value="">All</option>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
                  </select>
                </th>
                <th style={th}>
                  <select value={filters.action} onChange={(e) => setFilters({ ...filters, action: e.target.value })} style={sm}>
                    <option value="">All</option>
                    <option value="PENDING">Pending</option>
                    <option value="CLOSE">Closed</option>
                    <option value="NONE">No action</option>
                  </select>
                </th>
                <th style={th}><FilterBox v={filters.sentBy} on={(v) => setFilters({ ...filters, sentBy: v })} /></th>
                <th style={th}><FilterBox v={filters.sentTo} on={(v) => setFilters({ ...filters, sentTo: v })} /></th>
                <th style={th}><FilterBox v={filters.subject} on={(v) => setFilters({ ...filters, subject: v })} /></th>
                <th style={th}><FilterBox v={filters.ccTo} on={(v) => setFilters({ ...filters, ccTo: v })} /></th>
                <th style={{ ...th, ...stickRight() }} />
              </tr>
            </thead>
            <tbody>
              {!shown.length && (
                <tr><td colSpan={11} style={{ padding: 16, color: t.ink3 }}>
                  {rows.length ? 'Nothing matches those filters.' : 'This register is empty — add a letter or import the old ones.'}
                </td></tr>
              )}
              {shown.map((r) => {
                const inserted = /[a-z]$/i.test(r.serialLabel);
                const bg = inserted ? '#FBFAF4' : '#fff';
                return (
                  <tr key={r.id} onClick={() => setEditing(r.id)}
                    style={{ borderTop: `1px solid ${t.rule}`, cursor: 'pointer', background: bg }}>
                    <td style={{ ...cell, ...stickLeft(0), background: bg }} onClick={(e) => e.stopPropagation()}>
                      <input type="checkbox" checked={selected.has(r.id)} onChange={(e) => {
                        const nextSel = new Set(selected);
                        if (e.target.checked) nextSel.add(r.id); else nextSel.delete(r.id);
                        setSelected(nextSel);
                      }} />
                    </td>
                    <td style={{ ...cell, ...stickLeft(34), background: bg, fontWeight: 600 }}>{r.serialLabel}</td>
                    <td style={{ ...cell, whiteSpace: 'nowrap' }}>{fmtDate(r.letterDate)}</td>
                    <td style={{ ...cell, fontSize: 12 }}>{r.letterNumber}</td>
                    <td style={cell}>
                      <Pill
                        fg={r.category === 'OUTWARD' ? t.deep : r.category === 'INWARD' ? t.blue : t.ink3}
                        bg={r.category === 'OUTWARD' ? t.deepSoft : r.category === 'INWARD' ? t.blueSoft : '#F0F1EE'}
                      >{CATEGORY_LABEL[r.category]}</Pill>
                    </td>
                    <td style={cell}><StatusPill status={r.status} /></td>
                    <td style={cell}>{r.sentBy}</td>
                    <td style={cell}>{r.sentTo}</td>
                    <td style={cell}>
                      {r.subject}
                      {r.subjectCategory && <div style={{ fontSize: 10.5, color: t.ink3 }}>{r.subjectCategory}</div>}
                      {r.replyOfSerial && <div style={{ fontSize: 10.5, color: t.ink3 }}>reply of {r.replyOfSerial}</div>}
                    </td>
                    <td style={{ ...cell, fontSize: 12 }}>{r.ccTo}</td>
                    <td style={{ ...cell, ...stickRight(), background: bg, textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                      <button style={{ ...btn, padding: '3px 8px' }} onClick={() => setEditing(r.id)}>Edit</button>
                      <ConfirmButton label="✕" confirmLabel="Delete?" style={{ marginLeft: 4, padding: '3px 7px' }}
                        onConfirm={() => run(() => api.remove(r.id))} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* A letter just added is opened by id before the reload brings it into
          rows; wait for it rather than render the form with no letter. */}
      {editing && rows.some((r) => r.id === editing) && (
        <EditLetter
          letter={rows.find((r) => r.id === editing)}
          rows={rows}
          people={people}
          suggest={suggest}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); loadPeople(); }}
          onDeleted={() => { setEditing(null); load(); }}
        />
      )}

      {addingOld && (
        <AddOldLetter
          projectId={projectId} rows={rows} people={people} next={next}
          onClose={() => setAddingOld(false)}
          onSaved={() => { setAddingOld(false); load(); loadPeople(); }}
        />
      )}

      {renaming && (
        <EditProject project={project} onClose={() => setRenaming(false)} onSaved={() => { setRenaming(false); load(); }} />
      )}

      {importing && (
        <ImportLetters
          projectId={projectId}
          onClose={() => setImporting(null)}
          onDone={() => { setImporting(null); load(); }}
        />
      )}
    </>
  );
}

const cell = { padding: '6px 8px', verticalAlign: 'top' };
const stickLeft = (left) => ({ position: 'sticky', left, zIndex: 2, boxShadow: '1px 0 0 ' + t.rule });
const stickRight = () => ({ position: 'sticky', right: 0, zIndex: 2, background: '#fff', boxShadow: '-1px 0 0 ' + t.rule });

function FilterBox({ v, on, ph }) {
  return <input value={v} onChange={(e) => on(e.target.value)} placeholder={ph || 'filter'} style={{ ...sm, fontWeight: 400 }} />;
}

/* ======================= dialogs ======================= */

function EditLetter({ letter, rows, people, suggest, onClose, onSaved, onDeleted }) {
  const [f, setF] = useState(() => ({
    category: letter.category,
    letterDate: toDateInput(letter.letterDate),
    letterNumber: letter.letterNumber ?? '',
    actionType: letter.actionType ?? '',
    replyOfSerial: letter.replyOfSerial ?? '',
    sentBy: letter.sentBy ?? '', sentTo: letter.sentTo ?? '',
    subject: letter.subject ?? '', ccTo: letter.ccTo ?? '',
    referredToUserId: letter.referredToUserId ?? '', referredTo: letter.referredTo ?? '',
    subjectCategory: letter.subjectCategory ?? '',
    needsReply: letter.needsReply === null ? '' : String(letter.needsReply),
    remark: letter.remark ?? '',
    letterLinkUrl: letter.letterLinkUrl ?? '',
  }));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const outward = f.category === 'OUTWARD';

  const save = async () => {
    setError(''); setBusy(true);
    try {
      await api.update(letter.id, {
        category: f.category,
        letterDate: f.letterDate || null,
        letterNumber: outward ? (f.letterNumber || '') : f.letterNumber,
        actionType: outward ? null : (f.actionType || null),
        replyOfSerial: f.replyOfSerial || null,
        sentBy: f.sentBy, sentTo: f.sentTo, subject: f.subject, ccTo: f.ccTo,
        referredToUserId: f.referredToUserId || null, referredTo: f.referredTo,
        subjectCategory: f.subjectCategory,
        needsReply: outward ? null : (f.needsReply === '' ? null : f.needsReply === 'true'),
        remark: f.remark,
        letterLinkUrl: f.letterLinkUrl || null,
      });
      onSaved();
    } catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <Modal title={`${CATEGORY_LABEL[letter.category]} letter — Sr. ${letter.serialLabel}`} onClose={onClose} width={700}
      footer={<>
        <ConfirmButton label="Delete letter" confirmLabel="Delete it?" onConfirm={async () => {
          try { await api.remove(letter.id); onDeleted(); } catch (e) { setError(e.message); }
        }} />
        <button style={{ ...btn, marginLeft: 'auto' }} onClick={onClose}>Close</button>
        <button style={btnPrimary} disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save'}</button>
      </>}>
      <Banner onClose={() => setError('')}>{error}</Banner>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Fld label="Category" w={140}>
          <select value={f.category} onChange={(e) => set('category')(e.target.value)} style={inputStyle}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
          </select>
        </Fld>
        <Fld label="Letter Date" w={160}>
          <input type="date" value={f.letterDate} onChange={(e) => set('letterDate')(e.target.value)} style={inputStyle} />
        </Fld>
        <Fld label="Letter Number" hint={outward ? 'Filled in automatically — change it if you need to. The next outward number follows what you save.' : 'The sender’s own reference.'}>
          <input
            value={f.letterNumber} onChange={(e) => set('letterNumber')(e.target.value)}
            placeholder={outward ? 'Auto on save' : ''} style={inputStyle}
          />
        </Fld>
      </div>

      {!outward && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Fld label="Action" w={170} hint="Starts a fresh cycle for whoever it is referred to.">
            <select value={f.actionType} onChange={(e) => set('actionType')(e.target.value)} style={inputStyle}>
              <option value="">—</option>
              <option value="FOLLOW_UP">Follow Up</option>
              <option value="REPLY">Reply</option>
            </select>
          </Fld>
          <Fld label="Needs a reply" w={140}>
            <select value={f.needsReply} onChange={(e) => set('needsReply')(e.target.value)} style={inputStyle}>
              <option value="">— not applicable</option>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </Fld>
          <Fld label="Referred To" hint={f.referredToUserId ? 'It will show in their own list until it is closed.' : undefined}>
            <ReferredPicker
              userId={f.referredToUserId} name={f.referredTo} employees={people.employees} others={people.others}
              onChange={(v) => setF((x) => ({ ...x, referredToUserId: v.userId, referredTo: v.name }))}
            />
          </Fld>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Fld label="Sent By"><Suggest value={f.sentBy} onChange={set('sentBy')} options={suggest.sentBy ?? []} /></Fld>
        <Fld label="Sent To"><Suggest value={f.sentTo} onChange={set('sentTo')} options={suggest.sentTo ?? []} /></Fld>
      </div>
      <Fld label="Subject"><Suggest value={f.subject} onChange={set('subject')} options={suggest.subject ?? []} /></Fld>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Fld label="CC To"><Suggest value={f.ccTo} onChange={set('ccTo')} options={suggest.ccTo ?? []} /></Fld>
        <Fld label="Subject Category" hint="Type a new one if none fits.">
          <Suggest value={f.subjectCategory} onChange={set('subjectCategory')} options={suggest.subjectCategory ?? []} />
        </Fld>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Fld label="Reply Letter of (Sr.)" w={240} hint="Pick one or more. Closes every letter it points at.">
          <LetterPicker value={f.replyOfSerial} onChange={set('replyOfSerial')} rows={rows.filter((r) => r.id !== letter.id)} />
        </Fld>
        <Fld label="Letter link"><input value={f.letterLinkUrl} onChange={(e) => set('letterLinkUrl')(e.target.value)} placeholder="https://…" style={inputStyle} /></Fld>
      </div>
      <Fld label="Remark"><input value={f.remark} onChange={(e) => set('remark')(e.target.value)} style={inputStyle} /></Fld>

      {letter.employeeRemark && (
        <div style={{ background: t.greenSoft, border: `1px solid ${t.green}33`, borderRadius: 4, padding: 10, fontSize: 12.5 }}>
          <strong>{letter.referredTo || 'They'} answered:</strong> {letter.employeeRemark}
        </div>
      )}
    </Modal>
  );
}

function AddOldLetter({ projectId, rows, people, next, onClose, onSaved }) {
  const [f, setF] = useState({
    category: 'INWARD', serialLabel: '', letterDate: '', outwardSequence: '', letterNumber: '',
    sentBy: '', sentTo: '', subject: '', ccTo: '', referredToUserId: '', referredTo: '', subjectCategory: '',
    needsReply: '', replyOfSerial: '', afterSerial: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const outward = f.category === 'OUTWARD';

  const save = async () => {
    setError(''); setBusy(true);
    const body = {
      category: f.category,
      serialLabel: f.serialLabel || undefined,
      letterDate: f.letterDate || null,
      outwardSequence: outward ? (f.outwardSequence || undefined) : undefined,
      letterNumber: f.letterNumber || undefined,
      sentBy: f.sentBy, sentTo: f.sentTo, subject: f.subject, ccTo: f.ccTo,
      referredToUserId: f.referredToUserId || null, referredTo: f.referredTo,
      subjectCategory: f.subjectCategory,
      needsReply: outward ? null : (f.needsReply === '' ? null : f.needsReply === 'true'),
      replyOfSerial: f.replyOfSerial || null,
    };
    try {
      if (f.afterSerial) await api.insert(projectId, { ...body, afterSerial: f.afterSerial });
      else await api.add(projectId, body);
      onSaved();
    } catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <Modal title="Add an old letter" onClose={onClose} width={700}
      footer={<>
        <button style={btn} onClick={onClose}>Cancel</button>
        <button style={{ ...btnPrimary, marginLeft: 'auto' }} disabled={busy} onClick={save}>{busy ? 'Adding…' : 'Add letter'}</button>
      </>}>
      <Banner onClose={() => setError('')}>{error}</Banner>
      <div style={{ fontSize: 12.5, color: t.ink2, marginBottom: 12, lineHeight: 1.5 }}>
        For catching the register up with letters already on paper. Give the Sr. No. it
        was filed under — or say which letter it belongs after, and it is slotted in as
        3a, 3b and so on without disturbing anything else.
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Fld label="Category" w={130}>
          <select value={f.category} onChange={set('category')} style={inputStyle}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
          </select>
        </Fld>
        <Fld label="Sr No." w={110} hint={`next is ${next.serial}`}>
          <input value={f.serialLabel} onChange={set('serialLabel')} placeholder="01 or 3a" style={inputStyle} />
        </Fld>
        <Fld label="…or insert after Sr." w={150} hint="leave the Sr. No. blank">
          <select value={f.afterSerial} onChange={set('afterSerial')} style={inputStyle}>
            <option value="">—</option>
            {rows.map((r) => <option key={r.id} value={r.serialLabel}>{r.serialLabel}</option>)}
          </select>
        </Fld>
        <Fld label="Letter Date" w={150}>
          <input type="date" value={f.letterDate} onChange={set('letterDate')} style={inputStyle} />
        </Fld>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {outward && (
          <Fld label="Outward Seq" w={130} hint={`next is ${next.outwardSequence}`}>
            <input value={f.outwardSequence} onChange={set('outwardSequence')} placeholder="02" style={inputStyle} />
          </Fld>
        )}
        <Fld label="Letter Number" hint={outward ? 'auto if left blank' : 'the sender’s reference'}>
          <input value={f.letterNumber} onChange={set('letterNumber')} style={inputStyle} />
        </Fld>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Fld label="Sent By"><input value={f.sentBy} onChange={set('sentBy')} style={inputStyle} /></Fld>
        <Fld label="Sent To"><input value={f.sentTo} onChange={set('sentTo')} style={inputStyle} /></Fld>
      </div>
      <Fld label="Subject"><input value={f.subject} onChange={set('subject')} style={inputStyle} /></Fld>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Fld label="CC To"><input value={f.ccTo} onChange={set('ccTo')} style={inputStyle} /></Fld>
        <Fld label="Subject Category"><input value={f.subjectCategory} onChange={set('subjectCategory')} style={inputStyle} /></Fld>
      </div>

      {!outward && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Fld label="Needs a reply" w={150}>
            <select value={f.needsReply} onChange={set('needsReply')} style={inputStyle}>
              <option value="">— not applicable</option>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </Fld>
          {f.needsReply === 'true' && (
            <Fld label="Referred To">
              <ReferredPicker
                userId={f.referredToUserId} name={f.referredTo} employees={people.employees} others={people.others}
                onChange={(v) => setF((x) => ({ ...x, referredToUserId: v.userId, referredTo: v.name }))}
              />
            </Fld>
          )}
          <Fld label="Reply Letter of (Sr.)" w={240} hint="Pick one or more.">
            <LetterPicker value={f.replyOfSerial} onChange={(v) => setF((x) => ({ ...x, replyOfSerial: v }))} rows={rows} />
          </Fld>
        </div>
      )}
    </Modal>
  );
}

function ImportLetters({ projectId, onClose, onDone }) {
  const [parsed, setParsed] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const read = async (file) => {
    setError(''); setResult(null);
    try {
      const rows = parseCsv(await file.text());
      if (!rows.length) throw new Error('That file is empty');
      const header = rows[0].map((h) => h.trim().toLowerCase());
      const at = (r, name) => {
        const i = header.indexOf(name.toLowerCase());
        return i < 0 ? '' : (r[i] ?? '').trim();
      };
      const problems = [];
      const data = rows.slice(1).map((r, i) => {
        const cat = at(r, 'Category').toUpperCase();
        const category = CATEGORIES.includes(cat) ? cat : null;
        if (!category) problems.push(`Row ${i + 2}: category "${at(r, 'Category')}" is not Inward, Outward or Other`);
        const needs = at(r, 'Needs Reply').toLowerCase();
        return {
          category,
          serialLabel: at(r, 'Sr No') || undefined,
          outwardSequence: at(r, 'Outward Seq') || undefined,
          letterNumber: at(r, 'Letter Number') || undefined,
          letterDate: at(r, 'Letter Date') || null,
          sentBy: at(r, 'Sent By'), sentTo: at(r, 'Sent To'),
          subject: at(r, 'Subject'), ccTo: at(r, 'CC To'),
          referredTo: at(r, 'Referred To'),
          subjectCategory: at(r, 'Subject Category'),
          letterLinkUrl: at(r, 'Letter Link URL') || null,
          needsReply: category === 'OUTWARD' || needs === '' ? null : ['yes', 'true', 'y'].includes(needs),
          replyOfSerial: at(r, 'Reply Of Serial') || null,
          remark: at(r, 'Remark'),
        };
      }).filter((r) => r.category);
      setParsed({ rows: data, problems });
    } catch (e) { setError(e.message); }
  };

  const upload = async () => {
    setBusy(true); setError('');
    try {
      setResult(await api.bulk(projectId, parsed.rows));
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  return (
    <Modal title="Import letters" onClose={onClose} width={720}
      footer={<>
        <button style={btn} onClick={onClose}>{result ? 'Close' : 'Cancel'}</button>
        {result
          ? <button style={{ ...btnPrimary, marginLeft: 'auto' }} onClick={onDone}>Done</button>
          : <button style={{ ...btnPrimary, marginLeft: 'auto' }} disabled={!parsed?.rows.length || busy} onClick={upload}>
            {busy ? 'Importing…' : `Import ${parsed?.rows.length ?? 0} rows`}
          </button>}
      </>}>
      <Banner onClose={() => setError('')}>{error}</Banner>

      {!result && (
        <>
          <div style={{ fontSize: 12.5, color: t.ink2, marginBottom: 10, lineHeight: 1.55 }}>
            Save your sheet as CSV and choose it here. The columns are the ones in
            the sample file. A row that cannot be read is reported and the rest
            still go in.
          </div>
          <input type="file" accept=".csv,text/csv" onChange={(e) => e.target.files?.[0] && read(e.target.files[0])} style={{ fontSize: 13 }} />
        </>
      )}

      {parsed && !result && (
        <div style={{ marginTop: 12 }}>
          <Pill fg={t.green} bg={t.greenSoft}>{parsed.rows.length} rows ready</Pill>
          {!!parsed.problems.length && (
            <div style={{ marginTop: 10, background: t.redSoft, border: `1px solid ${t.red}33`, borderRadius: 4, padding: 10, fontSize: 12.5, color: t.red, maxHeight: 180, overflowY: 'auto' }}>
              {parsed.problems.map((p) => <div key={p}>{p}</div>)}
            </div>
          )}
        </div>
      )}

      {result && (
        <div style={{ fontSize: 13 }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
            <Pill fg={t.green} bg={t.greenSoft}>{result.created.length} added</Pill>
            {!!result.failed.length && <Pill fg={t.red} bg={t.redSoft}>{result.failed.length} not added</Pill>}
          </div>
          {!!result.failed.length && (
            <div style={{ maxHeight: 220, overflowY: 'auto', border: `1px solid ${t.rule}`, borderRadius: 4 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                <thead><tr><th style={th}>Row</th><th style={th}>Sr.</th><th style={th}>Why not</th></tr></thead>
                <tbody>
                  {result.failed.map((r) => (
                    <tr key={`${r.row}`} style={{ borderTop: `1px solid ${t.rule}` }}>
                      <td style={cell}>{r.row}</td><td style={cell}>{r.serialLabel}</td><td style={{ ...cell, color: t.red }}>{r.error}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
