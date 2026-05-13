export type CharacterState = '0' | '1' | '2' | '3' | '?' | '-';

export interface Taxon {
  id: string;
  name: string;
  displayName: string;
  group: 'dipnoi' | 'actinistia' | 'tetrapodomorpha' | 'tetrapoda' | 'actinopterygii' | 'outgroup';
  extinct: boolean;
  age?: string;
  notes?: string;
}

export interface Character {
  id: string;
  name: string;
  description: string;
  states: Record<string, string>;
  ordered: boolean;
  weight: number;
  notes?: string;
}

export interface MatrixCell {
  taxonId: string;
  characterId: string;
  state: CharacterState;
  polymorphic?: string[];
}

export interface PhyloMatrix {
  taxa: Taxon[];
  characters: Character[];
  cells: Record<string, Record<string, CharacterState>>;
}

export interface TreeNode {
  id: string;
  name: string;
  children?: TreeNode[];
  parent?: string;
  length?: number;
  support?: number;
  synapomorphies?: string[];
  isTaxon?: boolean;
  taxonData?: Taxon;
  collapsed?: boolean;
  x?: number;
  y?: number;
  depth?: number;
}

export interface ParsedTree {
  root: TreeNode;
  treeLength: number;
  ci?: number;
  ri?: number;
}

export interface AnalysisResult {
  trees: ParsedTree[];
  consensusTree?: ParsedTree;
  treeLength: number;
  ci: number;
  ri: number;
  bootstrapValues?: Record<string, number>;
  synapomorphies: Record<string, string[]>;
  log: string[];
}

export type LayoutMode = 'rectangular' | 'circular';
export type ActivePanel = 'matrix' | 'analysis' | 'tree';
