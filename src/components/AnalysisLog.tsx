import React from 'react';
import { usePhyloStore } from '../store/phyloStore';
import { toNewick } from '../engine/parsimony';

export default function AnalysisLog() {
  const { consoleLog, analysisResult, isAnalyzing } = usePhyloStore();

  const downloadNewick = () => {
    if (!analysisResult) return;
    const nwk = toNewick(analysisResult.consensusTree!.root) + ';';
    const blob = new Blob([nwk], { type: 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'phylomorph_tree.nwk'; a.click();
  };

  const downloadSVG = () => {
    const svg = document.querySelector('.tree-svg');
    if (!svg) return;
    const blob = new Blob([svg.outerHTML], { type: 'image/svg+xml' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'phylomorph_tree.svg'; a.click();
  };

  const downloadMatrix = () => {
    if (!analysisResult) return;
    const lines = consoleLog.join('\n');
    const blob = new Blob([lines], { type: 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'phylomorph_log.txt'; a.click();
  };

  return (
    <div className="analysis-log">
      <div className="log-header">
        <span className="log-title">TNT Console — Analysis Log</span>
        <div className="log-actions">
          <button className="btn-export" onClick={downloadNewick} disabled={!analysisResult}>↓ Newick</button>
          <button className="btn-export" onClick={downloadSVG} disabled={!analysisResult}>↓ SVG</button>
          <button className="btn-export" onClick={downloadMatrix} disabled={!analysisResult}>↓ Log</button>
        </div>
      </div>
      <div className="log-body">
        {isAnalyzing && <div className="log-line log-running">▶ Running parsimony search…</div>}
        {consoleLog.map((line, i) => (
          <div key={i} className={`log-line ${line.startsWith('▶') ? 'log-info' : 'log-normal'}`}>
            {line}
          </div>
        ))}
        {analysisResult && (
          <div className="log-synapomorphies">
            <div className="log-section-head">─── Synapomorphies by clade ───</div>
            {Object.entries(analysisResult.synapomorphies).map(([nodeId, synaps]) => (
              <div key={nodeId} className="log-clade-block">
                <div className="log-clade-head">[{nodeId.replace('node_', '').toUpperCase()}]</div>
                {synaps.map((s, i) => <div key={i} className="log-synap-item">  ● {s}</div>)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
