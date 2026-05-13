import { create } from 'zustand';
import { PhyloMatrix, AnalysisResult, LayoutMode, ActivePanel, TreeNode } from '../types/phylo';
import { DEFAULT_MATRIX } from '../data/defaultMatrix';
import { runParsimonyAnalysis } from '../engine/parsimony';

interface PhyloStore {
  matrix: PhyloMatrix;
  analysisResult: AnalysisResult | null;
  isAnalyzing: boolean;
  layoutMode: LayoutMode;
  activePanel: ActivePanel;
  selectedNodeId: string | null;
  selectedCharId: string | null;
  collapsedNodes: Set<string>;
  showSynapomorphies: boolean;
  showGeologicalTime: boolean;
  consoleLog: string[];
  highlightGroup: string | null;

  // Matrix actions
  setCellState: (taxonId: string, charId: string, state: string) => void;
  addTaxon: (name: string, group: string) => void;
  removeTaxon: (id: string) => void;
  addCharacter: (name: string, desc: string) => void;
  removeCharacter: (id: string) => void;
  updateCharacter: (id: string, patch: Partial<PhyloMatrix['characters'][0]>) => void;

  // Analysis actions
  runAnalysis: () => void;

  // UI actions
  setLayoutMode: (mode: LayoutMode) => void;
  setActivePanel: (panel: ActivePanel) => void;
  selectNode: (id: string | null) => void;
  selectChar: (id: string | null) => void;
  toggleCollapse: (id: string) => void;
  toggleSynapomorphies: () => void;
  toggleGeologicalTime: () => void;
  setHighlightGroup: (group: string | null) => void;
  resetMatrix: () => void;
}

export const usePhyloStore = create<PhyloStore>((set, get) => ({
  matrix: DEFAULT_MATRIX,
  analysisResult: null,
  isAnalyzing: false,
  layoutMode: 'rectangular',
  activePanel: 'tree',
  selectedNodeId: null,
  selectedCharId: null,
  collapsedNodes: new Set(),
  showSynapomorphies: true,
  showGeologicalTime: true,
  consoleLog: ['PhyloMorph Console — ready.', 'Load a matrix and run analysis to begin.'],
  highlightGroup: null,

  setCellState: (taxonId, charId, state) => set(s => ({
    matrix: {
      ...s.matrix,
      cells: { ...s.matrix.cells, [taxonId]: { ...s.matrix.cells[taxonId], [charId]: state as any } }
    }
  })),

  addTaxon: (name, group) => set(s => {
    const id = `taxon_${Date.now()}`;
    const emptyRow: Record<string, any> = {};
    s.matrix.characters.forEach(c => { emptyRow[c.id] = '?'; });
    return {
      matrix: {
        ...s.matrix,
        taxa: [...s.matrix.taxa, { id, name, displayName: name, group: group as any, extinct: false }],
        cells: { ...s.matrix.cells, [id]: emptyRow }
      }
    };
  }),

  removeTaxon: (id) => set(s => {
    const cells = { ...s.matrix.cells };
    delete cells[id];
    return { matrix: { ...s.matrix, taxa: s.matrix.taxa.filter(t => t.id !== id), cells } };
  }),

  addCharacter: (name, desc) => set(s => {
    const id = `char_${Date.now()}`;
    const newCells = { ...s.matrix.cells };
    s.matrix.taxa.forEach(t => { newCells[t.id] = { ...newCells[t.id], [id]: '?' }; });
    return {
      matrix: {
        ...s.matrix,
        characters: [...s.matrix.characters, { id, name, description: desc, states: { '0': 'State 0', '1': 'State 1' }, ordered: false, weight: 1 }],
        cells: newCells
      }
    };
  }),

  removeCharacter: (id) => set(s => {
    const newCells: typeof s.matrix.cells = {};
    s.matrix.taxa.forEach(t => {
      const row = { ...s.matrix.cells[t.id] };
      delete row[id];
      newCells[t.id] = row;
    });
    return { matrix: { ...s.matrix, characters: s.matrix.characters.filter(c => c.id !== id), cells: newCells } };
  }),

  updateCharacter: (id, patch) => set(s => ({
    matrix: { ...s.matrix, characters: s.matrix.characters.map(c => c.id === id ? { ...c, ...patch } : c) }
  })),

  runAnalysis: () => {
    set({ isAnalyzing: true, consoleLog: ['▶ Starting parsimony analysis...'] });
    setTimeout(() => {
      const result = runParsimonyAnalysis(get().matrix);
      set({ analysisResult: result, isAnalyzing: false, activePanel: 'tree', consoleLog: result.log });
    }, 600);
  },

  setLayoutMode: (mode) => set({ layoutMode: mode }),
  setActivePanel: (panel) => set({ activePanel: panel }),
  selectNode: (id) => set({ selectedNodeId: id }),
  selectChar: (id) => set({ selectedCharId: id }),
  toggleCollapse: (id) => set(s => {
    const next = new Set(s.collapsedNodes);
    next.has(id) ? next.delete(id) : next.add(id);
    return { collapsedNodes: next };
  }),
  toggleSynapomorphies: () => set(s => ({ showSynapomorphies: !s.showSynapomorphies })),
  toggleGeologicalTime: () => set(s => ({ showGeologicalTime: !s.showGeologicalTime })),
  setHighlightGroup: (group) => set({ highlightGroup: group }),
  resetMatrix: () => set({ matrix: DEFAULT_MATRIX, analysisResult: null, consoleLog: ['Matrix reset to default.'] }),
}));
