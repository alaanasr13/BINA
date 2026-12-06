export type TrackingScope = 'all' | 'categories';

export interface TrackerMember {
  id: string;
  name: string;
  role: string;
  initials: string;
}

export interface ScopeOption {
  id: TrackingScope;
  title: string;
  description: string;
  summary: string;
  icon: string;
}

export interface ProjectItem {
  label: string;
  value: string;
  icon: string;
}

export interface TrackerAssignment {
  memberId: string;
  scope: TrackingScope;
  assignedOn: string;
}

export const TRACKER_MEMBERS: TrackerMember[] = [
  { id: 'alaa', name: 'Alaa Medhat', role: 'Site Engineer', initials: 'AM' },
  { id: 'ibrahim', name: 'Ibrahim Hamdi', role: 'Quantity surveyor', initials: 'IH' },
  { id: 'mohamed', name: 'Mohamed Ashraf', role: 'Quantity surveyor', initials: 'MA' },
];

export const SCOPE_OPTIONS: ScopeOption[] = [
  {
    id: 'all',
    title: 'All project materials',
    description: 'Track every material category in this project',
    summary: 'All materials',
    icon: '/assets/takeoff/walls.svg',
  },
  {
    id: 'categories',
    title: 'Selected Categories',
    description: 'Choose only the categories you want to track',
    summary: 'Selected categories',
    icon: '/assets/takeoff/list.svg',
  },
];

export const TRACKING_PROJECT_ITEMS: ProjectItem[] = [
  { label: 'Project', value: 'Green Valley', icon: '/assets/tracking/home.svg' },
  { label: 'Project start', value: 'May 2025', icon: '/assets/tracking/cal.svg' },
  { label: 'Expected finish', value: 'Dec 2025', icon: '/assets/tracking/calcheck.svg' },
];


export interface TrackedMaterial {
  id: string;
  material: string;
  plannedQuantity: number;
  unit: string;
  plannedCost: number;
}

export interface MaterialActual {
  quantity: number;
  cost: number;
  progress: number; // نسبة مئوية
}

export interface ActivityEntry {
  id: string;
  actor: string;
  action: 'used' | 'received';
  amount: string;
  material: string;
  detail: string;
  time: string;
}

export const WASTE_ALLOWANCE = 3.8;

export const TRACKED_MATERIALS: TrackedMaterial[] = [
  { id: 'clay-bricks', material: 'Red clay bricks', plannedQuantity: 19805, unit: 'pcs', plannedCost: 46542 },
  { id: 'portland', material: 'Portland cement', plannedQuantity: 130, unit: 'bags', plannedCost: 31850 },
  { id: 'sand', material: 'Sand', plannedQuantity: 20.5, unit: 'm³', plannedCost: 7790 },
  { id: 'ceramic-tiles', material: 'Ceramic floor tiles 60×60', plannedQuantity: 110.52, unit: 'm²', plannedCost: 39787 },
  { id: 'tile-adhesive', material: 'Tile adhesive', plannedQuantity: 23, unit: 'bags', plannedCost: 3795 },
  { id: 'emulsion-paint', material: 'Interior emulsion paint', plannedQuantity: 79, unit: 'L', plannedCost: 10665 },
  { id: 'timber-doors', material: 'Interior timber doors', plannedQuantity: 6, unit: 'pcs', plannedCost: 40800 },
  { id: 'steel-door', material: 'Steel entrance door', plannedQuantity: 1, unit: 'pcs', plannedCost: 21000 },
  { id: 'aluminium-windows', material: 'Aluminium windows', plannedQuantity: 13.56, unit: 'm²', plannedCost: 46104 },
];

// الفعلي لكل مادة (فيه مادة واحدة بس عليها نشاط في التصميم)
export const MATERIAL_ACTUALS: Record<string, MaterialActual> = {
  'clay-bricks': { quantity: 19805, cost: 28542, progress: 50 },
};

export const ACTIVITY_LOG: ActivityEntry[] = [
  { id: 'a1', actor: 'Mahmoud', action: 'used', amount: '22 bags', material: 'Portland cement', detail: 'Foreman · Masonry · Level +3.00', time: '5 h ago' },
  { id: 'a2', actor: 'Sara', action: 'received', amount: '800 pcs', material: 'Red clay bricks', detail: 'Store keeper · Delivery · Site store', time: 'Yesterday' },
  { id: 'a3', actor: 'Mahmoud', action: 'used', amount: '40 L', material: 'Interior emulsion paint', detail: 'Foreman · Painting · Level +1.50', time: '2 days ago' },
];