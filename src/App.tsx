import React from 'react';
import { usePhyloStore } from './store/phyloStore';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import TreeViewer from './components/TreeViewer';
import MatrixEditor from './components/MatrixEditor';
import AnalysisLog from './components/AnalysisLog';

export default function App() {
  const { activePanel } = usePhyloStore();

  return (
    <div className="app-shell">
      <LeftSidebar />
      <main className="main-content">
        <div className="main-header">
          <div className="main-title">
            <span className="main-title-accent">PhyloMorph</span>
            <span className="main-title-sub">Morphological Phylogenetics · Sarcopterygii & Dipnoi</span>
          </div>
          <div className="main-header-right">
            <span className="badge badge-dipnoi">Dipnoi</span>
            <span className="badge badge-tetrapoda">Tetrapoda</span>
            <span className="badge badge-actinistia">Actinistia</span>
            <span className="version-tag">v1.0.0 · Fitch Parsimony</span>
          </div>
        </div>

        <div className="center-panel">
          {activePanel === 'tree' && <TreeViewer />}
          {activePanel === 'matrix' && <MatrixEditor />}
          {activePanel === 'analysis' && <AnalysisLog />}
        </div>

        {/* Always-visible bottom matrix strip */}
        {activePanel === 'tree' && (
          <div className="bottom-strip">
            <div className="bottom-strip-header">
              <span>Morphological Character Matrix</span>
              <button className="btn-sm" onClick={() => usePhyloStore.getState().setActivePanel('matrix')}>Expand ↗</button>
            </div>
            <div className="bottom-strip-preview">
              <MatrixPreview />
            </div>
          </div>
        )}
      </main>
      <RightSidebar />
    </div>
  );
}

function MatrixPreview() {
  const { matrix, setCellState } = usePhyloStore();
  const colorMap: Record<string, string> = {
    '0': '#4ec994', '1': '#4e9ec9', '2': '#9e4ec9', '3': '#c94e4e', '?': '#555', '-': '#444'
  };
  return (
    <div className="matrix-preview-scroll">
      <table className="matrix-preview-table">
        <thead>
          <tr>
            <th>Taxon</th>
            {matrix.characters.map((c, i) => <th key={c.id} title={c.description}>C{i + 1}</th>)}
          </tr>
        </thead>
        <tbody>
          {matrix.taxa.map(t => (
            <tr key={t.id}>
              <td className="preview-taxon">{t.displayName}</td>
              {matrix.characters.map(c => {
                const state = matrix.cells[t.id]?.[c.id] ?? '?';
                return (
                  <td key={c.id} className="preview-cell" style={{ color: colorMap[state] ?? '#aaa' }}
                    title={`${t.displayName} · ${c.name}: ${state}`}>
                    {state}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
