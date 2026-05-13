import React from 'react';
import { usePhyloStore } from '../store/phyloStore';
import { GROUP_COLORS, GROUP_LABELS } from '../data/defaultMatrix';

export default function LeftSidebar() {
  const {
    matrix, analysisResult, isAnalyzing, runAnalysis, layoutMode, setLayoutMode,
    showSynapomorphies, toggleSynapomorphies, showGeologicalTime, toggleGeologicalTime,
    highlightGroup, setHighlightGroup, resetMatrix, setActivePanel, activePanel
  } = usePhyloStore();

  const groups = Object.entries(GROUP_LABELS);

  return (
    <aside className="sidebar left-sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-mark">⌬</div>
        <div>
          <div className="logo-title">PhyloMorph</div>
          <div className="logo-sub">Morphological Cladistics</div>
        </div>
      </div>

      {/* Analysis Control */}
      <section className="sidebar-section">
        <h3 className="sidebar-heading">Analysis</h3>
        <button
          className={`btn-run ${isAnalyzing ? 'running' : ''}`}
          onClick={runAnalysis}
          disabled={isAnalyzing}
        >
          {isAnalyzing ? <><span className="spin">◌</span> Analyzing…</> : '▶ Run Parsimony'}
        </button>
        {analysisResult && (
          <div className="analysis-stats">
            <div className="stat-row"><span>Tree length</span><strong>{analysisResult.treeLength} steps</strong></div>
            <div className="stat-row"><span>CI</span><strong>{analysisResult.ci}</strong></div>
            <div className="stat-row"><span>RI</span><strong>{analysisResult.ri}</strong></div>
            <div className="stat-row"><span>Trees found</span><strong>{analysisResult.trees.length}</strong></div>
          </div>
        )}
      </section>

      {/* Panel Navigation */}
      <section className="sidebar-section">
        <h3 className="sidebar-heading">View</h3>
        <div className="panel-tabs">
          {(['tree', 'matrix', 'analysis'] as const).map(p => (
            <button key={p} className={`panel-tab ${activePanel === p ? 'active' : ''}`} onClick={() => setActivePanel(p)}>
              {p === 'tree' ? '🌿 Tree' : p === 'matrix' ? '⊞ Matrix' : '📊 Log'}
            </button>
          ))}
        </div>
      </section>

      {/* Layout Mode */}
      <section className="sidebar-section">
        <h3 className="sidebar-heading">Tree Layout</h3>
        <div className="toggle-group">
          <button className={`toggle-btn ${layoutMode === 'rectangular' ? 'active' : ''}`} onClick={() => setLayoutMode('rectangular')}>Rectangular</button>
          <button className={`toggle-btn ${layoutMode === 'circular' ? 'active' : ''}`} onClick={() => setLayoutMode('circular')}>Circular</button>
        </div>
      </section>

      {/* Display options */}
      <section className="sidebar-section">
        <h3 className="sidebar-heading">Display</h3>
        <label className="checkbox-row">
          <input type="checkbox" checked={showSynapomorphies} onChange={toggleSynapomorphies} />
          <span>Synapomorphy marks</span>
        </label>
        <label className="checkbox-row">
          <input type="checkbox" checked={showGeologicalTime} onChange={toggleGeologicalTime} />
          <span>Geological timeline</span>
        </label>
      </section>

      {/* Taxa summary */}
      <section className="sidebar-section">
        <h3 className="sidebar-heading">Taxa ({matrix.taxa.length})</h3>
        <div className="taxa-list">
          {matrix.taxa.map(t => (
            <div key={t.id} className={`taxa-item ${t.extinct ? 'extinct' : ''}`}>
              <span className="taxon-group-dot" style={{ background: GROUP_COLORS[t.group] }} />
              <span className="taxa-name">{t.displayName}</span>
              {t.extinct && <span className="extinct-badge">†</span>}
            </div>
          ))}
        </div>
      </section>

      {/* Group filter */}
      <section className="sidebar-section">
        <h3 className="sidebar-heading">Highlight Group</h3>
        <div className="group-filter">
          <button className={`group-btn ${!highlightGroup ? 'active' : ''}`} onClick={() => setHighlightGroup(null)}>All</button>
          {groups.map(([k, v]) => (
            <button key={k} className={`group-btn ${highlightGroup === k ? 'active' : ''}`}
              style={{ borderLeft: `3px solid ${GROUP_COLORS[k]}` }}
              onClick={() => setHighlightGroup(k === highlightGroup ? null : k)}>
              {v.split('(')[0].trim()}
            </button>
          ))}
        </div>
      </section>

      {/* Characters */}
      <section className="sidebar-section">
        <h3 className="sidebar-heading">Characters ({matrix.characters.length})</h3>
        <div className="char-list">
          {matrix.characters.map((c, i) => (
            <div key={c.id} className="char-item">
              <span className="char-num">C{i + 1}</span>
              <span className="char-item-name" title={c.description}>{c.name}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="sidebar-bottom">
        <button className="btn-reset" onClick={resetMatrix}>↺ Reset Matrix</button>
      </div>
    </aside>
  );
}
