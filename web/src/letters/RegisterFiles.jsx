import React, { useCallback, useEffect, useRef, useState } from 'react';
import { letters as api } from '../api.js';
import { t, btn, Panel, Banner, ConfirmButton } from './ui.jsx';

const MAX_MB = 30;

/** The RFP and other papers of a project, at hand while writing its letters. */
export default function RegisterFiles({ projectId }) {
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const picker = useRef(null);

  const load = useCallback(async () => {
    try { setFiles((await api.files(projectId)).files); } catch (e) { setError(e.message); }
  }, [projectId]);
  useEffect(() => { load(); }, [load]);

  const add = async (file) => {
    if (!file) return;
    if (file.size > MAX_MB * 1024 * 1024) { setError(`${file.name} is larger than ${MAX_MB} MB`); return; }
    setBusy(true); setError('');
    try { await api.addFile(projectId, file); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  return (
    <Panel title="RFP and project papers"
      right={<>
        <input ref={picker} type="file" hidden accept=".pdf,.doc,.docx,.xls,.xlsx,.zip,.jpg,.jpeg,.png"
          onChange={(e) => { add(e.target.files[0]); e.target.value = ''; }} />
        <button style={btn} disabled={busy} onClick={() => picker.current.click()}>{busy ? 'Uploading…' : 'Upload RFP'}</button>
      </>}>
      <Banner onClose={() => setError('')}>{error}</Banner>
      {!files.length && <div style={{ fontSize: 12.5, color: t.ink3 }}>No RFP uploaded yet. Up to {MAX_MB} MB a file; whoever a letter is referred to can open it too.</div>}
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
        {files.map((f) => (
          <span key={f.id} style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 13 }}>
            <a href={api.fileUrl(f.id)} target="_blank" rel="noreferrer" style={{ color: t.deep, fontWeight: 600 }}>{f.name}</a>
            <span style={{ color: t.ink3, fontSize: 11.5 }}>{(f.size / 1048576).toFixed(1)} MB</span>
            <ConfirmButton label="✕" confirmLabel="Delete?" style={{ padding: '1px 7px' }}
              onConfirm={async () => { try { await api.removeFile(f.id); await load(); } catch (e) { setError(e.message); } }} />
          </span>
        ))}
      </div>
    </Panel>
  );
}
