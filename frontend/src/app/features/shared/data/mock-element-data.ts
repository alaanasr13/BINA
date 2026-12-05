import { BoqSource } from '../../takeoff/boq-view/boq-row/boq-row';

export interface ElementItem {
  item: string;
  description: string;
  quantity: string;
  unit: string;
  source: BoqSource;
}

export interface ElementCategory {
  id: string;
  label: string;
  icon: string;      // أيقونة القايمة الجانبية
  cardIcon: string;  // أيقونة عنوان الكارت
  description: string;
  items: ElementItem[];
}

const A: BoqSource = 'ai-rules';
const B: BoqSource = 'ai';

export const ELEMENT_CATEGORIES: ElementCategory[] = [
  {
    id: 'walls',
    label: 'Walls',
    icon: '/assets/takeoff/wall.svg',
    cardIcon: '/assets/takeoff/walls.svg',
    description: 'All Wall-related elements and their calculated quantities',
    items: [
      { item: 'External wall', description: 'Brickwork (200 mm)', quantity: '186.5', unit: 'm²', source: A },
      { item: 'Internal wall', description: 'Brickwork (150 mm)', quantity: '204.1', unit: 'm²', source: A },
      { item: 'Partition wall', description: 'Blockwork (100mm)', quantity: '108', unit: 'm²', source: A },
      { item: 'Shear Wall', description: 'R.C. wall (200 mm)', quantity: '52.6', unit: 'm²', source: A },
      { item: 'Retaining Wall', description: 'R.C. wall (300 mm)', quantity: '12', unit: 'm²', source: A },
      { item: 'Wall Plaster', description: 'Cement Plaster (Both Sides)', quantity: '612', unit: 'm²', source: B },
      { item: 'Wall finish', description: 'Interior Paint (2 Coats)', quantity: '310.5', unit: 'm²', source: A },
    ],
  },
  {
    id: 'floors',
    label: 'Floors',
    icon: '/assets/takeoff/layers.svg',
    cardIcon: '/assets/takeoff/layers.svg',
    description: 'All Floor-related elements and their calculated quantities',
    items: [
      { item: 'Ground floor slab', description: 'R.C. slab (150 mm)', quantity: '320', unit: 'm²', source: A },
      { item: 'Typical floor slab', description: 'R.C. slab (150 mm)', quantity: '1,280', unit: 'm²', source: A },
      { item: 'Floor tiles', description: 'Ceramic tiles (600x600 mm)', quantity: '108', unit: 'm²', source: A },
      { item: 'Bathroom floor', description: 'Anti-slip tiles (300x300 mm)', quantity: '46', unit: 'm²', source: B },
      { item: 'Screed', description: 'Sand cement screed (50 mm)', quantity: '420', unit: 'm²', source: A },
      { item: 'Waterproofing', description: 'Bitumen membrane', quantity: '64', unit: 'm²', source: B },
    ],
  },
  {
    id: 'columns',
    label: 'Columns',
    icon: '/assets/takeoff/columns.svg',
    cardIcon: '/assets/takeoff/columns.svg',
    description: 'All Column-related elements and their calculated quantities',
    items: [
      { item: 'Column C1', description: 'R.C. column (300x600 mm)', quantity: '18.4', unit: 'm³', source: A },
      { item: 'Column C2', description: 'R.C. column (250x500 mm)', quantity: '12.2', unit: 'm³', source: A },
      { item: 'Column C3', description: 'R.C. column (400x400 mm)', quantity: '9.6', unit: 'm³', source: A },
      { item: 'Column rebar', description: 'Rebar (Ø16 mm)', quantity: '2,150', unit: 'kg', source: A },
      { item: 'Column stirrups', description: 'Rebar (Ø8 mm)', quantity: '640', unit: 'kg', source: B },
      { item: 'Column formwork', description: 'Wooden formwork', quantity: '152', unit: 'm²', source: B },
    ],
  },
  {
    id: 'beams',
    label: 'Beams',
    icon: '/assets/takeoff/beams.svg',
    cardIcon: '/assets/takeoff/beams.svg',
    description: 'All Beam-related elements and their calculated quantities',
    items: [
      { item: 'Beam B1', description: 'R.C. beam (300x600 mm)', quantity: '24.8', unit: 'm³', source: A },
      { item: 'Beam B2', description: 'R.C. beam (250x500 mm)', quantity: '16.3', unit: 'm³', source: A },
      { item: 'Tie beam', description: 'R.C. beam (250x400 mm)', quantity: '8.9', unit: 'm³', source: A },
      { item: 'Beam rebar', description: 'Rebar (Ø16 mm)', quantity: '3,120', unit: 'kg', source: A },
      { item: 'Beam stirrups', description: 'Rebar (Ø8 mm)', quantity: '860', unit: 'kg', source: B },
      { item: 'Beam formwork', description: 'Wooden formwork', quantity: '238', unit: 'm²', source: B },
    ],
  },
  {
    id: 'doors',
    label: 'Doors',
    icon: '/assets/takeoff/door.svg',
    cardIcon: '/assets/takeoff/door.svg',
    description: 'All Door-related elements and their calculated quantities',
    items: [
      { item: 'Main door', description: 'Steel door (1.2 x 2.1 m)', quantity: '1', unit: 'pcs', source: B },
      { item: 'Room door', description: 'Wooden door (0.9 x 2.1 m)', quantity: '8', unit: 'pcs', source: A },
      { item: 'Bathroom door', description: 'PVC door (0.8 x 2.1 m)', quantity: '4', unit: 'pcs', source: A },
      { item: 'Kitchen door', description: 'Wooden door (0.9 x 2.1 m)', quantity: '1', unit: 'pcs', source: A },
      { item: 'Door frames', description: 'Wooden frame', quantity: '14', unit: 'pcs', source: B },
      { item: 'Door hardware', description: 'Lock and handle set', quantity: '14', unit: 'set', source: B },
    ],
  },
  {
    id: 'windows',
    label: 'Windows',
    icon: '/assets/takeoff/window.svg',
    cardIcon: '/assets/takeoff/window.svg',
    description: 'All Window-related elements and their calculated quantities',
    items: [
      { item: 'Window W1', description: 'Aluminum window (1.5 x 1.2 m)', quantity: '12', unit: 'pcs', source: A },
      { item: 'Window W2', description: 'Aluminum window (1.0 x 1.2 m)', quantity: '6', unit: 'pcs', source: A },
      { item: 'Bathroom window', description: 'Aluminum window (0.6 x 0.6 m)', quantity: '4', unit: 'pcs', source: A },
      { item: 'Glass', description: 'Clear glass (6 mm)', quantity: '52', unit: 'm²', source: B },
      { item: 'Window sills', description: 'Marble sill', quantity: '34', unit: 'm', source: B },
      { item: 'Window mesh', description: 'Fiber insect screen', quantity: '22', unit: 'pcs', source: B },
    ],
  },
  {
    id: 'stairs',
    label: 'Stairs',
    icon: '/assets/takeoff/stairs.svg',
    cardIcon: '/assets/takeoff/stairs.svg',
    description: 'All Stair-related elements and their calculated quantities',
    items: [
      { item: 'Main stair', description: 'R.C. stair (waist 150 mm)', quantity: '14.6', unit: 'm³', source: A },
      { item: 'Landing', description: 'R.C. landing (150 mm)', quantity: '6.2', unit: 'm³', source: A },
      { item: 'Stair rebar', description: 'Rebar (Ø12 mm)', quantity: '980', unit: 'kg', source: A },
      { item: 'Stair finish', description: 'Granite steps', quantity: '48', unit: 'm²', source: B },
      { item: 'Railing', description: 'Stainless steel railing', quantity: '36', unit: 'm', source: B },
      { item: 'Stair formwork', description: 'Wooden formwork', quantity: '72', unit: 'm²', source: B },
    ],
  },
  {
    id: 'other',
    label: 'Other',
    icon: '/assets/takeoff/others.svg',
    cardIcon: '/assets/takeoff/others.svg',
    description: 'All other elements and their calculated quantities',
    items: [
      { item: 'Parapet', description: 'Brickwork (120 mm)', quantity: '86', unit: 'm', source: A },
      { item: 'Roof insulation', description: 'Thermal insulation boards', quantity: '320', unit: 'm²', source: B },
      { item: 'Water tank', description: 'R.C. tank (10 m³)', quantity: '1', unit: 'pcs', source: B },
      { item: 'Septic tank', description: 'Masonry tank', quantity: '1', unit: 'pcs', source: B },
      { item: 'Boundary wall', description: 'Brickwork (200 mm)', quantity: '120', unit: 'm', source: A },
      { item: 'Gate', description: 'Steel gate (4 x 2 m)', quantity: '1', unit: 'pcs', source: B },
    ],
  },
];