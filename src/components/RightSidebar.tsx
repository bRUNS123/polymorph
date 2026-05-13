import React from 'react';
import { usePhyloStore } from '../store/phyloStore';
import { GROUP_COLORS, GROUP_LABELS } from '../data/defaultMatrix';
import { TreeNode } from '../types/phylo';

function findNode(root: TreeNode, id: string): TreeNode | null {
  if (root.id === id) return root;
  for (const c of root.children ?? []) {
    const found = findNode(c, id);
    if (found) return found;
  }
  return null;
}

export default function RightSidebar() {
  const { analysisResult, selectedNodeId, matrix, selectedCharId } = usePhyloStore();

  const selectedNode = analysisResult && selectedNodeId
    ? findNode(analysisResult.consensusTree!.root, selectedNodeId) : null;

  const selectedChar = selectedCharId ? matrix.characters.find(c => c.id === selectedCharId) : null;
  const selectedTaxon = selectedNodeId ? matrix.taxa.find(t => t.id === selectedNodeId) : null;

  return (
    <aside className="sidebar right-sidebar">
      <h2 className="sidebar-title">Inspector</h2>

      {/* Selected Node */}
      <section className="sidebar-section">
        <h3 className="sidebar-heading">Selected Node</h3>
        {selectedNode ? (
          <div className="inspector-card">
            <div className="inspector-name">{selectedNode.isTaxon
              ? <em>{selectedNode.name}</em>
              : <span className="clade-name">{selectedNode.name}</span>}
            </div>
            {selectedTaxon && (
              <>
                <div className="inspector-row">
                  <span>Group</span>
                  <span style={{ color: GROUP_COLORS[selectedTaxon.group] }}>
                    {GROUP_LABELS[selectedTaxon.group]}
                  </span>
                </div>
                {selectedTaxon.age && <div className="inspector-row"><span>Age</span><span>{selectedTaxon.age}</span></div>}
                {selectedTaxon.extinct && <div className="inspector-badge extinct-badge-large">† Extinct taxon</div>}
                {selectedTaxon.notes && <div className="inspector-notes">{selectedTaxon.notes}</div>}
                <div className="inspector-section-title">Character states</div>
                <div className="state-grid">
                  {matrix.characters.map((c, i) => {
                    const state = matrix.cells[selectedTaxon.id]?.[c.id] ?? '?';
                    return (
                      <div key={c.id} className="state-cell" title={`${c.name}: ${c.states[state] ?? state}`}>
                        <span className="state-char-id">C{i + 1}</span>
                        <span className={`state-val state-${state}`}>{state}</span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
            {selectedNode.synapomorphies && selectedNode.synapomorphies.length > 0 && (
              <>
                <div className="inspector-section-title">Synapomorphies</div>
                <ul className="synap-list">
                  {selectedNode.synapomorphies.map((s, i) => (
                    <li key={i} className="synap-item"><span className="synap-tick">●</span>{s}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        ) : (
          <div className="inspector-empty">Click a node on the tree to inspect it.</div>
        )}
      </section>

      {/* Selected Character */}
      <section className="sidebar-section">
        <h3 className="sidebar-heading">Selected Character</h3>
        {selectedChar ? (
          <div className="inspector-card">
            <div className="inspector-name">{selectedChar.name}</div>
            <div className="inspector-notes">{selectedChar.description}</div>
            <div className="inspector-section-title">States</div>
            {Object.entries(selectedChar.states).map(([k, v]) => (
              <div key={k} className="inspector-row">
                <span className={`state-val state-${k}`}>{k}</span>
                <span>{v}</span>
              </div>
            ))}
            <div className="inspector-row">
              <span>Ordered</span><span>{selectedChar.ordered ? 'Yes' : 'No'}</span>
            </div>
            <div className="inspector-row">
              <span>Weight</span><span>{selectedChar.weight}</span>
            </div>
            <div className="inspector-section-title">Distribution</div>
            <div className="char-distribution">
              {matrix.taxa.map(t => {
                const state = matrix.cells[t.id]?.[selectedChar.id] ?? '?';
                return (
                  <div key={t.id} className="dist-row">
                    <span className="dist-taxon">{t.displayName}</span>
                    <span className={`state-val state-${state}`}>{state}</span>
                    <span className="dist-state-name">{selectedChar.states[state] ?? '—'}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="inspector-empty">Click a character column in the matrix.</div>
        )}
      </section>

      {/* Tree Stats */}
      {analysisResult && (
        <section className="sidebar-section">
          <h3 className="sidebar-heading">Tree Statistics</h3>
          <div className="stats-card">
            <div className="stats-big">{analysisResult.treeLength}<span className="stats-unit"> steps</span></div>
            <div className="stats-sub">Tree length (parsimony score)</div>
            <div className="stats-bar-row">
              <span>CI</span>
              <div className="stats-bar"><div className="stats-bar-fill" style={{ width: `${analysisResult.ci * 100}%`, background: '#2d7d6f' }} /></div>
              <span>{analysisResult.ci}</span>
            </div>
            <div className="stats-bar-row">
              <span>RI</span>
              <div className="stats-bar"><div className="stats-bar-fill" style={{ width: `${analysisResult.ri * 100}%`, background: '#7c4d99' }} /></div>
              <span>{analysisResult.ri}</span>
            </div>
            <div className="stats-row"><span>Taxa</span><strong>{matrix.taxa.length}</strong></div>
            <div className="stats-row"><span>Characters</span><strong>{matrix.characters.length}</strong></div>
          </div>
        </section>
      )}

      {/* Clade summary */}
      {analysisResult && (
        <section className="sidebar-section">
          <h3 className="sidebar-heading">Key Clades</h3>
          <div className="clade-list">
            {[
              { id: 'node_sarcopterygii', label: 'Sarcopterygii', color: '#8b7355' },
              { id: 'node_rhipidistia', label: 'Rhipidistia', color: '#6b8e6b' },
              { id: 'node_dipnoi', label: 'Dipnoi', color: '#2d7d6f' },
              { id: 'node_tetrapodomorpha', label: 'Tetrapodomorpha', color: '#7c4d99' },
              { id: 'node_tetrapoda', label: 'Tetrapoda', color: '#c0392b' },
            ].map(c => (
              <div key={c.id} className="clade-item" style={{ borderLeft: `3px solid ${c.color}` }}>
                <span className="clade-item-name">{c.label}</span>
                <span className="clade-syns">{(analysisResult.synapomorphies[c.id] ?? []).length} synaps.</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </aside>
  );
}
