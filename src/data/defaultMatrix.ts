import { PhyloMatrix } from '../types/phylo';

export const DEFAULT_MATRIX: PhyloMatrix = {
  taxa: [
    { id: 'actino', name: 'Actinopterygii (basal)', displayName: 'Actinopterygii (basal)', group: 'outgroup', extinct: false, age: 'Silurian–Recent', notes: 'Outgroup: ray-finned fishes' },
    { id: 'latimeria', name: 'Latimeria', displayName: 'Latimeria', group: 'actinistia', extinct: false, age: 'Cretaceous–Recent', notes: 'Living coelacanth; lobe-finned fish' },
    { id: 'neoceratodus', name: 'Neoceratodus', displayName: 'Neoceratodus', group: 'dipnoi', extinct: false, age: 'Triassic–Recent', notes: 'Australian lungfish; most basal living dipnoan' },
    { id: 'protopterus', name: 'Protopterus', displayName: 'Protopterus', group: 'dipnoi', extinct: false, age: 'Recent', notes: 'African lungfish; obligate air-breather' },
    { id: 'lepidosiren', name: 'Lepidosiren', displayName: 'Lepidosiren', group: 'dipnoi', extinct: false, age: 'Recent', notes: 'South American lungfish; paired filiform fins' },
    { id: 'eusthenopteron', name: 'Eusthenopteron', displayName: 'Eusthenopteron', group: 'tetrapodomorpha', extinct: true, age: 'Late Devonian (~385 Ma)', notes: 'Classic tetrapodomorph; triradiate humerus' },
    { id: 'tiktaalik', name: 'Tiktaalik', displayName: 'Tiktaalik', group: 'tetrapodomorpha', extinct: true, age: 'Late Devonian (~375 Ma)', notes: 'Elpistostegalian; neck, ribs, proto-wrist' },
    { id: 'acanthostega', name: 'Acanthostega', displayName: 'Acanthostega', group: 'tetrapoda', extinct: true, age: 'Late Devonian (~365 Ma)', notes: 'Earliest tetrapod; 8 digits, gills retained' },
    { id: 'ichthyostega', name: 'Ichthyostega', displayName: 'Ichthyostega', group: 'tetrapoda', extinct: true, age: 'Late Devonian (~365 Ma)', notes: 'Early tetrapod; robust limbs, walking capability' },
  ],
  characters: [
    { id: 'c1', name: 'Fins/limbs type', description: 'Structure of paired appendages', states: { '0': 'Polybasal rays', '1': 'Monobasal lobed', '2': 'Chiropterygium (digits)' }, ordered: true, weight: 1 },
    { id: 'c2', name: 'Lung organ', description: 'Presence and nature of aerial respiratory organ', states: { '0': 'Absent / swim bladder dorsal', '1': 'Lungs present, ventral', '2': 'Rudimentary (adipose)' }, ordered: false, weight: 1 },
    { id: 'c3', name: 'Choanae (internal nares)', description: 'Presence of internal nasal openings connecting to palate', states: { '0': 'Absent', '1': 'Present' }, ordered: false, weight: 1 },
    { id: 'c4', name: 'Dentition morphology', description: 'Type of teeth or dental structures', states: { '0': 'Simple conical', '1': 'Labyrinthodont (plicidentine)', '2': 'Crushing tooth plates' }, ordered: false, weight: 1 },
    { id: 'c5', name: 'Jaw suspension', description: 'Method of upper jaw suspension', states: { '0': 'Hyostylic / Amphistylic', '1': 'Holostylic (fused to neurocranium)' }, ordered: false, weight: 1 },
    { id: 'c6', name: 'Intracranial joint', description: 'Presence of a mobile transverse joint in the braincase', states: { '0': 'Absent', '1': 'Present (mobile)', '2': 'Secondarily fused' }, ordered: true, weight: 1 },
    { id: 'c7', name: 'Pectoral girdle / skull', description: 'Connection of pectoral girdle to skull', states: { '0': 'Firmly attached (no neck)', '1': 'Detached (neck present)' }, ordered: false, weight: 1 },
    { id: 'c8', name: 'Tail symmetry', description: 'Symmetry of the caudal fin', states: { '0': 'Heterocercal', '1': 'Diphycercal / Geocercal' }, ordered: false, weight: 1 },
    { id: 'c9', name: 'Dermal fin rays', description: 'Presence of lepidotrichia in paired fins', states: { '0': 'Present', '1': 'Absent' }, ordered: false, weight: 1 },
    { id: 'c10', name: 'Scale type', description: 'Morphology of body scales', states: { '0': 'Rhombic ganoid', '1': 'Cosmoid / Rounded', '2': 'Cycloid / Reduced' }, ordered: false, weight: 1 },
    { id: 'c11', name: 'Marginal jaw bones', description: 'Presence of premaxilla and maxilla', states: { '0': 'Both present', '1': 'Absent / lost' }, ordered: false, weight: 1 },
  ],
  cells: {
    'actino':       { c1:'0', c2:'0', c3:'0', c4:'0', c5:'0', c6:'0', c7:'0', c8:'0', c9:'0', c10:'0', c11:'0' },
    'latimeria':    { c1:'1', c2:'2', c3:'0', c4:'0', c5:'0', c6:'1', c7:'0', c8:'1', c9:'0', c10:'1', c11:'0' },
    'neoceratodus': { c1:'1', c2:'1', c3:'1', c4:'2', c5:'1', c6:'2', c7:'0', c8:'1', c9:'0', c10:'1', c11:'1' },
    'protopterus':  { c1:'1', c2:'1', c3:'1', c4:'2', c5:'1', c6:'2', c7:'0', c8:'1', c9:'1', c10:'2', c11:'1' },
    'lepidosiren':  { c1:'1', c2:'1', c3:'1', c4:'2', c5:'1', c6:'2', c7:'0', c8:'1', c9:'1', c10:'2', c11:'1' },
    'eusthenopteron':{ c1:'1', c2:'1', c3:'0', c4:'1', c5:'0', c6:'1', c7:'0', c8:'1', c9:'0', c10:'1', c11:'0' },
    'tiktaalik':    { c1:'1', c2:'1', c3:'0', c4:'1', c5:'0', c6:'2', c7:'1', c8:'1', c9:'0', c10:'1', c11:'0' },
    'acanthostega': { c1:'2', c2:'1', c3:'1', c4:'1', c5:'0', c6:'2', c7:'1', c8:'1', c9:'1', c10:'2', c11:'0' },
    'ichthyostega': { c1:'2', c2:'1', c3:'1', c4:'1', c5:'0', c6:'2', c7:'1', c8:'1', c9:'1', c10:'2', c11:'0' },
  }
};

export const GROUP_COLORS: Record<string, string> = {
  outgroup:        '#6b7280',
  actinistia:      '#8b7355',
  dipnoi:          '#2d7d6f',
  tetrapodomorpha: '#7c4d99',
  tetrapoda:       '#c0392b',
  actinopterygii:  '#2471a3',
};

export const GROUP_LABELS: Record<string, string> = {
  outgroup:        'Outgroup',
  actinistia:      'Actinistia (Coelacanthiformes)',
  dipnoi:          'Dipnoi (Lungfishes)',
  tetrapodomorpha: 'Tetrapodomorpha',
  tetrapoda:       'Tetrapoda',
  actinopterygii:  'Actinopterygii',
};
