import React, { useEffect, useRef, useCallback } from 'react';
import * as d3 from 'd3';
import { usePhyloStore } from '../store/phyloStore';
import { TreeNode } from '../types/phylo';
import { GROUP_COLORS, GROUP_LABELS } from '../data/defaultMatrix';

const TAXON_ITALIC = new Set(['Latimeria','Neoceratodus','Protopterus','Lepidosiren',
  'Eusthenopteron','Tiktaalik','Acanthostega','Ichthyostega']);

// Local images served from /public/images/ — reliable, no external dependency
const TAXON_IMAGES: Record<string, string> = {
  actino:         '/images/actino.png',
  latimeria:      '/images/latimeria.png',
  neoceratodus:   '/images/neoceratodus.png',
  protopterus:    '/images/protopterus.png',
  lepidosiren:    '/images/lepidosiren.jpg',   // real Wikimedia photo
  eusthenopteron: '/images/eusthenopteron.png',
  tiktaalik:      '/images/tiktaalik.png',
  acanthostega:   '/images/acanthostega.png',
  ichthyostega:   '/images/ichthyostega.png',
};

const TAXON_GROUPS: Record<string, string> = {
  actino: 'outgroup', latimeria: 'actinistia', neoceratodus: 'dipnoi',
  protopterus: 'dipnoi', lepidosiren: 'dipnoi', eusthenopteron: 'tetrapodomorpha',
  tiktaalik: 'tetrapodomorpha', acanthostega: 'tetrapoda', ichthyostega: 'tetrapoda',
};

export default function TreeViewer() {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const { analysisResult, layoutMode, selectedNodeId, showSynapomorphies,
          collapsedNodes, selectNode, toggleCollapse, matrix } = usePhyloStore();

  const showTooltip = useCallback((event: MouseEvent, d: d3.HierarchyPointNode<TreeNode>) => {
    const tip = tooltipRef.current;
    if (!tip) return;

    const taxon = matrix.taxa.find(t => t.id === d.data.id);
    const synaps = d.data.synapomorphies ?? [];
    const imgUrl = TAXON_IMAGES[d.data.id];
    const group = TAXON_GROUPS[d.data.id];
    const groupColor = GROUP_COLORS[group] ?? '#7fb3cc';
    const groupLabel = GROUP_LABELS[group] ?? '';

    const isTaxon = !!d.data.isTaxon;

    const imgHtml = (isTaxon && imgUrl)
      ? `<div class="tt-img-wrap">
           <img src="${imgUrl}" alt="${d.data.name}" class="tt-img"
             onerror="this.parentElement.style.display='none'" />
         </div>`
      : '';

    const nameHtml = isTaxon
      ? `<div class="tt-name-row">
           <em class="tt-taxon-name">${d.data.name}</em>
           <span class="tt-badge" style="border-color:${groupColor};color:${groupColor}">${groupLabel.split('(')[0].trim()}</span>
         </div>`
      : `<div class="tt-clade-name">${d.data.name}</div>`;

    const metaHtml = taxon
      ? `${taxon.age ? `<div class="tt-meta">📅 <span>${taxon.age}</span></div>` : ''}
         ${taxon.extinct ? `<div class="tt-meta tt-extinct">† Extinct taxon</div>` : ''}
         ${taxon.notes ? `<div class="tt-notes">${taxon.notes}</div>` : ''}`
      : '';

    const synapHtml = synaps.length
      ? `<div class="tt-synap-section">
           <div class="tt-synap-head">Synapomorphies</div>
           ${synaps.map(s => `<div class="tt-synap-item">● ${s}</div>`).join('')}
         </div>`
      : '';

    if (!imgHtml && !metaHtml && !synapHtml) return;

    tip.innerHTML = imgHtml + nameHtml + metaHtml + synapHtml;
    tip.style.display = 'block';

    // Position: flip to left if near right edge
    const rect = containerRef.current!.getBoundingClientRect();
    const ex = event.clientX - rect.left;
    const ey = event.clientY - rect.top;
    const tipW = 240;
    const left = ex + tipW + 20 > rect.width ? ex - tipW - 10 : ex + 16;
    const top = Math.max(8, Math.min(ey - 10, rect.height - tip.offsetHeight - 8));
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }, [matrix]);

  const hideTooltip = useCallback(() => {
    if (tooltipRef.current) tooltipRef.current.style.display = 'none';
  }, []);

  const renderTree = useCallback(() => {
    if (!svgRef.current || !containerRef.current || !analysisResult) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const W = containerRef.current.clientWidth;
    const H = containerRef.current.clientHeight;
    // Labels only — no permanent images, so less right margin needed
    const margin = { top: 30, right: 180, bottom: 30, left: 80 };
    const iw = W - margin.left - margin.right;
    const ih = H - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.25, 6])
      .on('zoom', e => g.attr('transform',
        `translate(${e.transform.x + margin.left},${e.transform.y + margin.top}) scale(${e.transform.k})`));
    svg.call(zoom as any);

    const hierarchy = d3.hierarchy<TreeNode>(
      analysisResult.consensusTree!.root,
      d => d.collapsed ? undefined : d.children
    );

    // ── Rectangular layout ───────────────────────────────────────────────────
    if (layoutMode === 'rectangular') {
      const leafCount = hierarchy.leaves().length;
      const treeH = Math.max(ih, leafCount * 52);

      // cluster() forces all leaves to the same depth column → clean alignment
      const treeLayout = d3.cluster<TreeNode>().size([treeH, iw]);
      const treeData = treeLayout(hierarchy);
      const nodes = treeData.descendants();
      const links = treeData.links();

      // Branch lines (animated)
      g.selectAll('.link').data(links).join('path')
        .attr('fill', 'none')
        .attr('stroke', '#3d5a6e').attr('stroke-width', 1.5).attr('stroke-opacity', 0.8)
        .attr('d', d => {
          const s = d.source as d3.HierarchyPointNode<TreeNode>;
          const t = d.target as d3.HierarchyPointNode<TreeNode>;
          return `M${s.y},${s.x} L${t.y},${s.x} L${t.y},${t.x}`;
        })
        .attr('stroke-dasharray', function() { return (this as SVGPathElement).getTotalLength(); })
        .attr('stroke-dashoffset', function() { return (this as SVGPathElement).getTotalLength(); })
        .transition().duration(900).ease(d3.easeCubicOut)
        .attr('stroke-dashoffset', 0);

      // Synapomorphy tick marks — vertical bars on branch midpoint
      if (showSynapomorphies) {
        links.forEach(link => {
          const t = link.target as d3.HierarchyPointNode<TreeNode>;
          const s = link.source as d3.HierarchyPointNode<TreeNode>;
          const synaps = t.data.synapomorphies ?? [];
          if (!synaps.length) return;
          const midY = (s.y + t.y) / 2;
          const spacing = 9;
          synaps.forEach((_, i) => {
            const offset = (i - (synaps.length - 1) / 2) * spacing;
            g.append('line')
              .attr('x1', midY + offset).attr('y1', s.x - 8)
              .attr('x2', midY + offset).attr('y2', s.x + 8)
              .attr('stroke', '#4a9ab8').attr('stroke-width', 1.5).attr('stroke-opacity', 0.75);
          });
        });
      }

      // Node groups
      const nodeG = g.selectAll<SVGGElement, d3.HierarchyPointNode<TreeNode>>('.node')
        .data(nodes).join('g')
        .attr('class', 'node')
        .attr('transform', d => `translate(${d.y},${d.x})`)
        .attr('cursor', 'pointer')
        .on('click', (_, d) => {
          selectNode(d.data.id === selectedNodeId ? null : d.data.id);
          if (!d.data.isTaxon) toggleCollapse(d.data.id);
        })
        .on('mouseover', function(event, d) { showTooltip(event, d); })
        .on('mousemove', function(event, d) { showTooltip(event, d); })
        .on('mouseout', hideTooltip);

      // Circles — taxon tips slightly larger, pulse on selected
      nodeG.append('circle')
        .attr('r', d => d.data.isTaxon ? 5 : 6)
        .attr('fill', d => {
          if (d.data.id === selectedNodeId) return '#f0c040';
          if (d.data.isTaxon) return GROUP_COLORS[TAXON_GROUPS[d.data.id] ?? 'outgroup'] ?? '#7fb3cc';
          return '#112030';
        })
        .attr('stroke', d => d.data.id === selectedNodeId
          ? '#f0c040'
          : d.data.isTaxon
            ? GROUP_COLORS[TAXON_GROUPS[d.data.id] ?? 'outgroup'] ?? '#7fb3cc'
            : '#4a7a96')
        .attr('stroke-width', d => d.data.isTaxon ? 2 : 2)
        .attr('opacity', 0)
        .transition().duration(500).delay((_, i) => i * 20)
        .attr('opacity', 1);

      // Taxon tip labels
      nodeG.filter(d => !!d.data.isTaxon)
        .append('text')
        .attr('x', 12).attr('dy', '0.32em')
        .attr('font-size', '12.5px')
        .attr('font-family', d =>
          TAXON_ITALIC.has(d.data.name.split(' ')[0]) ? 'Crimson Pro, serif' : 'Inter, sans-serif')
        .attr('font-style', d =>
          TAXON_ITALIC.has(d.data.name.split(' ')[0]) ? 'italic' : 'normal')
        .attr('font-weight', '600')
        .attr('fill', d => GROUP_COLORS[TAXON_GROUPS[d.data.id] ?? 'outgroup'] ?? '#c0d8e8')
        .text(d => d.data.name)
        .attr('opacity', 0)
        .transition().duration(500).delay((_, i) => 350 + i * 40)
        .attr('opacity', 1);

      // Internal clade labels — small, above-left of node
      nodeG.filter(d => !d.data.isTaxon!)
        .append('text')
        .attr('x', -8).attr('dy', '-0.55em')
        .attr('text-anchor', 'end')
        .attr('font-size', '9px')
        .attr('font-family', 'JetBrains Mono, monospace')
        .attr('fill', '#3d6a82')
        .attr('pointer-events', 'none')
        .text(d => d.data.name);

    // ── Circular layout ───────────────────────────────────────────────────────
    } else {
      const radius = Math.min(iw, ih) / 2 - 10;
      const circG = g.append('g').attr('transform', `translate(${iw / 2},${ih / 2})`);

      const treeLayout = d3.tree<TreeNode>()
        .size([2 * Math.PI, radius])
        .separation((a, b) => (a.parent === b.parent ? 1 : 2) / (a.depth ?? 1));
      const treeData = treeLayout(hierarchy);

      circG.selectAll('.link').data(treeData.links()).join('path')
        .attr('fill', 'none').attr('stroke', '#3d5a6e').attr('stroke-width', 1.5).attr('stroke-opacity', 0.8)
        .attr('d', d3.linkRadial<any, any>().angle((d: any) => d.x).radius((d: any) => d.y));

      const nodeG = circG.selectAll<SVGGElement, d3.HierarchyPointNode<TreeNode>>('.node')
        .data(treeData.descendants()).join('g')
        .attr('transform', d => `rotate(${d.x * 180 / Math.PI - 90}) translate(${d.y},0)`)
        .attr('cursor', 'pointer')
        .on('click', (_, d) => selectNode(d.data.id === selectedNodeId ? null : d.data.id))
        .on('mouseover', function(event, d) { showTooltip(event, d); })
        .on('mousemove', function(event, d) { showTooltip(event, d); })
        .on('mouseout', hideTooltip);

      nodeG.append('circle')
        .attr('r', d => d.data.isTaxon ? 4.5 : 5)
        .attr('fill', d => d.data.isTaxon
          ? GROUP_COLORS[TAXON_GROUPS[d.data.id] ?? 'outgroup'] ?? '#7fb3cc' : '#112030')
        .attr('stroke', d => GROUP_COLORS[TAXON_GROUPS[d.data.id] ?? 'outgroup'] ?? '#4a7a96')
        .attr('stroke-width', 1.5);

      nodeG.filter(d => !!d.data.isTaxon).append('text')
        .attr('dy', '0.32em')
        .attr('x', d => (d.x < Math.PI) === !d.children ? 10 : -10)
        .attr('text-anchor', d => (d.x < Math.PI) === !d.children ? 'start' : 'end')
        .attr('transform', d => d.x >= Math.PI ? 'rotate(180)' : null as any)
        .attr('font-size', '10.5px')
        .attr('font-family', d =>
          TAXON_ITALIC.has(d.data.name.split(' ')[0]) ? 'Crimson Pro, serif' : 'Inter, sans-serif')
        .attr('font-style', d =>
          TAXON_ITALIC.has(d.data.name.split(' ')[0]) ? 'italic' : 'normal')
        .attr('font-weight', '600')
        .attr('fill', d => GROUP_COLORS[TAXON_GROUPS[d.data.id] ?? 'outgroup'] ?? '#c0d8e8')
        .text(d => d.data.name);
    }

  }, [analysisResult, layoutMode, selectedNodeId, showSynapomorphies,
      collapsedNodes, matrix, showTooltip, hideTooltip]);

  useEffect(() => { renderTree(); }, [renderTree]);

  useEffect(() => {
    const obs = new ResizeObserver(() => renderTree());
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, [renderTree]);

  if (!analysisResult) {
    return (
      <div ref={containerRef} className="tree-empty">
        <div className="tree-empty-inner">
          <div className="tree-empty-icon">⋯</div>
          <p>No analysis results yet.</p>
          <p className="tree-empty-sub">Run parsimony analysis to generate the phylogenetic tree.</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="tree-container">
      <svg ref={svgRef} width="100%" height="100%" className="tree-svg" />
      <div ref={tooltipRef} className="tree-tooltip" style={{ display: 'none' }} />
    </div>
  );
}
