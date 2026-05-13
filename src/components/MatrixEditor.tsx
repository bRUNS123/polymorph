import React, { useState } from 'react';
import { usePhyloStore } from '../store/phyloStore';
import { GROUP_COLORS, GROUP_LABELS } from '../data/defaultMatrix';

const VALID_STATES = ['0', '1', '2', '3', '?', '-'];

export default function MatrixEditor() {
  const { matrix, setCellState, addTaxon, removeTaxon, addCharacter, removeCharacter, selectedCharId, selectChar } = usePhyloStore();
  const [newTaxonName, setNewTaxonName] = useState('');
  const [newTaxonGroup, setNewTaxonGroup] = useState('dipnoi');
  const [newCharName, setNewCharName] = useState('');
  const [newCharDesc, setNewCharDesc] = useState('');

  const cellColor: Record<string, string> = {
    '0': '#1a3a2a', '1': '#1a2a3a', '2': '#2a1a3a', '3': '#2a1a1a',
    '?': '#2a2a2a', '-': '#222222',
  };
  const cellTextColor: Record<string, string> = {
    '0': '#4ec994', '1': '#4e9ec9', '2': '#9e4ec9', '3': '#c94e4e',
    '?': '#888', '-': '#555',
  };

  return (
    <div className="matrix-editor">
      <div className="matrix-scroll-wrapper">
        <table className="matrix-table">
          <thead>
            <tr>
              <th className="matrix-corner">Taxon \ Character</th>
              {matrix.characters.map(c => (
                <th
                  key={c.id}
                  className={`matrix-char-header ${selectedCharId === c.id ? 'selected' : ''}`}
                  onClick={() => selectChar(c.id === selectedCharId ? null : c.id)}
                  title={c.description}
                >
                  <span className="char-name">{c.name}</span>
                  <span className="char-weight">w:{c.weight}</span>
                  <button className="matrix-del-btn" onClick={e => { e.stopPropagation(); removeCharacter(c.id); }} title="Remove character">×</button>
                </th>
              ))}
              <th className="matrix-add-col">
                <div className="add-char-form">
                  <input className="matrix-input" placeholder="New char…" value={newCharName} onChange={e => setNewCharName(e.target.value)} />
                  <input className="matrix-input" placeholder="Description…" value={newCharDesc} onChange={e => setNewCharDesc(e.target.value)} />
                  <button className="matrix-add-btn" onClick={() => { if (newCharName.trim()) { addCharacter(newCharName.trim(), newCharDesc.trim()); setNewCharName(''); setNewCharDesc(''); } }}>+ Add</button>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {matrix.taxa.map(taxon => (
              <tr key={taxon.id} className="matrix-row">
                <td className="matrix-taxon-label">
                  <span className="taxon-group-dot" style={{ background: GROUP_COLORS[taxon.group] }} />
                  <span className={taxon.extinct ? 'taxon-extinct' : ''}>{taxon.displayName}</span>
                  <button className="matrix-del-btn" onClick={() => removeTaxon(taxon.id)} title="Remove taxon">×</button>
                </td>
                {matrix.characters.map(c => {
                  const state = matrix.cells[taxon.id]?.[c.id] ?? '?';
                  return (
                    <td key={c.id}
                      className={`matrix-cell ${selectedCharId === c.id ? 'char-highlight' : ''}`}
                      style={{ background: cellColor[state] ?? '#1e2a2a' }}
                    >
                      <select
                        className="cell-select"
                        value={state}
                        style={{ color: cellTextColor[state] ?? '#aaa' }}
                        onChange={e => setCellState(taxon.id, c.id, e.target.value)}
                      >
                        {VALID_STATES.map(s => (
                          <option key={s} value={s} style={{ color: cellTextColor[s] ?? '#aaa', background: cellColor[s] ?? '#1e2a2a' }}>{s}</option>
                        ))}
                        {/* dynamic states from character */}
                        {Object.entries(c.states).filter(([k]) => !VALID_STATES.includes(k)).map(([k, v]) => (
                          <option key={k} value={k}>{k} – {v}</option>
                        ))}
                      </select>
                    </td>
                  );
                })}
                <td />
              </tr>
            ))}
            <tr className="matrix-add-row">
              <td className="matrix-taxon-label">
                <input className="matrix-input wide" placeholder="New taxon name…" value={newTaxonName} onChange={e => setNewTaxonName(e.target.value)} />
                <select className="matrix-input" value={newTaxonGroup} onChange={e => setNewTaxonGroup(e.target.value)}>
                  {Object.entries(GROUP_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <button className="matrix-add-btn" onClick={() => { if (newTaxonName.trim()) { addTaxon(newTaxonName.trim(), newTaxonGroup); setNewTaxonName(''); } }}>+ Add Taxon</button>
              </td>
              {matrix.characters.map(c => <td key={c.id} />)}
              <td />
            </tr>
          </tbody>
        </table>
      </div>
      <div className="matrix-legend">
        <span className="legend-title">Character States:</span>
        {Object.entries(cellColor).map(([s, bg]) => (
          <span key={s} className="legend-item" style={{ background: bg, color: cellTextColor[s] }}>{s}</span>
        ))}
        <span className="legend-sep">|</span>
        {Object.entries(GROUP_LABELS).slice(0, 5).map(([k, v]) => (
          <span key={k} className="legend-group">
            <span className="taxon-group-dot" style={{ background: GROUP_COLORS[k] }} />
            {v}
          </span>
        ))}
      </div>
    </div>
  );
}
