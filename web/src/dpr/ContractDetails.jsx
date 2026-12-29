import React from 'react';
import { t, inputStyle, sm, btn, th, Panel, Fld, ConfirmButton } from '../letters/ui.jsx';

const uid = () => `rt${Math.random().toString(36).slice(2, 9)}`;

/** The letters a contract rests on, and the team the RFP asks for. */
export default function ContractDetails({ p, onPatch, team }) {
  const rows = p.rfpTeam || [];
  const setRow = (id, o) => onPatch({ rfpTeam: rows.map((r) => (r.id === id ? { ...r, ...o } : r)) });
  const text = (k, placeholder) => (
    <input value={p[k] || ''} placeholder={placeholder} onChange={(e) => onPatch({ [k]: e.target.value })} style={inputStyle} />
  );
  const date = (k) => <input type="date" value={p[k] || ''} onChange={(e) => onPatch({ [k]: e.target.value })} style={inputStyle} />;
  const cell = { padding: '3px 6px' };
  const listId = `team-${p.id}`;

  return (
    <Panel title="LOA, work order and agreement"
      note="The completion date still runs from “Date of work order / LOA” in the RA bill schedule below.">
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Fld label="LOA No." w={220}>{text('loaNo')}</Fld>
        <Fld label="WO No." w={220}>{text('woNo')}</Fld>
        <Fld label="WO date" w={150}>{date('woDate')}</Fld>
        <Fld label="WO received on" w={150}>{date('woReceived')}</Fld>
        <Fld label="Agreement No." w={220}>{text('agreementNo')}</Fld>
        <Fld label="Agreement date" w={150}>{date('agreementDate')}</Fld>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '8px 0 6px' }}>
        <div style={{ fontSize: 13, fontWeight: 700 }}>Team composition as per RFP</div>
        <button style={{ ...btn, marginLeft: 'auto' }} onClick={() => onPatch({ rfpTeam: [...rows, { id: uid(), position: '', nos: '1', name: '', remark: '' }] })}>Add position</button>
      </div>
      {!rows.length && <div style={{ fontSize: 12.5, color: t.ink3 }}>No positions entered yet.</div>}
      {!!rows.length && (
        <div style={{ overflowX: 'auto' }}>
          <datalist id={listId}>{team.map((n) => <option key={n} value={n} />)}</datalist>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 720 }}>
            <thead><tr>
              <th style={{ ...th, width: 40 }}>Sr.</th>
              <th style={th}>Position</th>
              <th style={{ ...th, width: 80 }}>Nos.</th>
              <th style={th}>Name</th>
              <th style={th}>Remarks</th>
              <th style={{ ...th, width: 90 }} />
            </tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.id} style={{ borderTop: `1px solid ${t.rule}` }}>
                  <td style={{ ...cell, color: t.ink3 }}>{i + 1}</td>
                  <td style={cell}><input aria-label="Position" value={r.position || ''} placeholder="Highway Engineer" onChange={(e) => setRow(r.id, { position: e.target.value })} style={sm} /></td>
                  <td style={cell}><input aria-label="Nos." type="number" min="0" value={r.nos ?? ''} onChange={(e) => setRow(r.id, { nos: e.target.value })} style={sm} /></td>
                  <td style={cell}><input aria-label="Name" list={listId} value={r.name || ''} onChange={(e) => setRow(r.id, { name: e.target.value })} style={sm} /></td>
                  <td style={cell}><input aria-label="Remarks" value={r.remark || ''} onChange={(e) => setRow(r.id, { remark: e.target.value })} style={sm} /></td>
                  <td style={{ ...cell, textAlign: 'right' }}><ConfirmButton label="Delete" onConfirm={() => onPatch({ rfpTeam: rows.filter((x) => x.id !== r.id) })} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
