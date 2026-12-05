import type { BoqSource } from '../../takeoff/boq-view/boq-row/boq-row';

export interface MaterialItem {
  element: string;
  quantity: number;
  specification: string;
  source: BoqSource;
}

export interface MaterialCategory {
  id: string;
  label: string;
  icon: string;      // أيقونة القايمة الجانبية
  cardIcon: string;  // أيقونة عنوان الكارت
  description: string;
  unit: string;
  items: MaterialItem[];
}

const A: BoqSource = 'ai-rules';
const B: BoqSource = 'ai';

export const MATERIAL_CATEGORIES: MaterialCategory[] = [
  {
    id: 'bricks',
    label: 'Bricks',
    icon: '/assets/takeoff/wall.svg',
    cardIcon: '/assets/takeoff/walls.svg',
    description: 'All Wall-related elements and their calculated quantities',
    unit: 'pcs',
    items: [
      { element: 'External Walls', quantity: 11190, specification: 'Clay Brick (200mm)', source: A },
      { element: 'Internal Walls', quantity: 7920, specification: 'Clay Brick (150mm)', source: A },
      { element: 'Partition Walls', quantity: 3600, specification: 'Hellow Block (100mm)', source: A },
    ],
  },
  {
    id: 'concrete',
    label: 'Concrete',
    icon: '/assets/takeoff/layers.svg',
    cardIcon: '/assets/takeoff/layers.svg',
    description: 'All Concrete-related elements and their calculated quantities',
    unit: 'm³',
    items: [
      { element: 'Footings', quantity: 36.4, specification: 'Concrete C30', source: A },
      { element: 'Columns', quantity: 18.4, specification: 'Concrete C35', source: A },
      { element: 'Beams', quantity: 24.8, specification: 'Concrete C30', source: A },
      { element: 'Slabs', quantity: 96.2, specification: 'Concrete C30', source: A },
      { element: 'Stairs', quantity: 14.6, specification: 'Concrete C30', source: B },
      { element: 'Retaining Walls', quantity: 12.4, specification: 'Concrete C35', source: A },
    ],
  },
  {
    id: 'sand',
    label: 'Sand',
    icon: '/assets/takeoff/sand.svg',
    cardIcon: '/assets/takeoff/sand.svg',
    description: 'All Sand-related elements and their calculated quantities',
    unit: 'm³',
    items: [
      { element: 'Plaster', quantity: 42, specification: 'Fine sand', source: A },
      { element: 'Masonry', quantity: 36, specification: 'Coarse sand', source: A },
      { element: 'Screed', quantity: 28, specification: 'Washed sand', source: B },
    ],
  },
  {
    id: 'paint',
    label: 'Paint',
    icon: '/assets/takeoff/paint.svg',
    cardIcon: '/assets/takeoff/paint.svg',
    description: 'All Paint-related elements and their calculated quantities',
    unit: 'm²',
    items: [
      { element: 'Interior Walls', quantity: 1240, specification: 'Emulsion paint (2 coats)', source: A },
      { element: 'Exterior Walls', quantity: 820, specification: 'Weatherproof paint', source: A },
      { element: 'Ceilings', quantity: 640, specification: 'Plastic paint', source: A },
      { element: 'Doors', quantity: 96, specification: 'Enamel paint', source: B },
      { element: 'Metal Works', quantity: 54, specification: 'Anti-rust paint', source: B },
    ],
  },
  {
    id: 'tiles',
    label: 'Tiles',
    icon: '/assets/takeoff/tiles.svg',
    cardIcon: '/assets/takeoff/tiles.svg',
    description: 'All Tile-related elements and their calculated quantities',
    unit: 'm²',
    items: [
      { element: 'Floors', quantity: 1080, specification: 'Ceramic (600x600 mm)', source: A },
      { element: 'Bathrooms', quantity: 146, specification: 'Anti-slip (300x300 mm)', source: A },
      { element: 'Kitchen Walls', quantity: 58, specification: 'Wall tiles (300x600 mm)', source: A },
      { element: 'Stairs', quantity: 48, specification: 'Granite steps', source: B },
      { element: 'Balcony', quantity: 36, specification: 'Porcelain (600x600 mm)', source: B },
    ],
  },
  {
    id: 'steel',
    label: 'Steel',
    icon: '/assets/takeoff/steel.svg',
    cardIcon: '/assets/takeoff/steel.svg',
    description: 'All Steel-related elements and their calculated quantities',
    unit: 'kg',
    items: [
      { element: 'Reinforcement', quantity: 7840, specification: 'Rebar (Ø12 mm)', source: A },
      { element: 'Stirrups', quantity: 1950, specification: 'Rebar (Ø8 mm)', source: B },
    ],
  },
  {
    id: 'wood',
    label: 'Wood',
    icon: '/assets/takeoff/wood.svg',
    cardIcon: '/assets/takeoff/wood.svg',
    description: 'All Wood-related elements and their calculated quantities',
    unit: 'm³',
    items: [
      { element: 'Door Frames', quantity: 3.2, specification: 'Beech wood', source: B },
      { element: 'Formwork', quantity: 18.6, specification: 'Timber boards', source: B },
    ],
  },
  {
    id: 'cement',
    label: 'Cement',
    icon: '/assets/takeoff/cement.svg',
    cardIcon: '/assets/takeoff/cement.svg',
    description: 'All Cement-related elements and their calculated quantities',
    unit: 'bags',
    items: [
      { element: 'Concrete', quantity: 2400, specification: 'Portland cement (50 kg)', source: A },
      { element: 'Plaster', quantity: 840, specification: 'Portland cement (50 kg)', source: A },
      { element: 'Masonry', quantity: 620, specification: 'Portland cement (50 kg)', source: A },
      { element: 'Screed', quantity: 310, specification: 'Portland cement (50 kg)', source: B },
    ],
  },
  {
    id: 'other',
    label: 'Other',
    icon: '/assets/takeoff/others.svg',
    cardIcon: '/assets/takeoff/others.svg',
    description: 'All other materials and their calculated quantities',
    unit: 'pcs',
    items: [
      { element: 'Anchor Bolts', quantity: 240, specification: 'Steel bolts (M16)', source: B },
      { element: 'Expansion Joints', quantity: 36, specification: 'Rubber joint', source: B },
    ],
  },
];