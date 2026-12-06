export interface ProjectStep {
  id: string;
  label: string;  // اسم الخطوة في شريط التقدم
  action: string; // اسمها في الـ badge وزرار Continue
  route: string;  // مسارها تحت /project
}

export interface ProjectDetails {
  id: string;
  name: string;
  type: string;
  location: string;  // "المدينة, المحافظة"
  address: string;
  floors: number;
  area: number;
  startDate: string;   // yyyy-mm
  finishDate: string;  // yyyy-mm
  client: string;
  notes: string;
  currentStep: number; // من 1 لـ 8 (4 = Take off، 7 = Report)
  updatedAgo: string;
  updatedBy: string;
  quantityItems: number;
  materialTypes: number;
  cost: number;
  carbon: number;
  waste: number;
}

export interface ProjectDrawing {
  id: string;
  name: string;
  discipline: string;
}

export interface ProjectMember {
  id: string;
  name: string;
  role: string;
  initials: string;
}

export const PROJECT_STEPS: ProjectStep[] = [
  { id: 'upload', label: 'Upload', action: 'Upload', route: 'upload' },
  { id: 'analysis', label: 'Analysis', action: 'Analysis', route: 'analysis' },
  { id: 'review', label: 'Review', action: 'Review', route: 'review-validation' },
  { id: 'takeoff', label: 'Takeoff', action: 'Take off', route: 'takeoff' },
  { id: 'cost', label: 'Cost', action: 'Cost', route: 'cost' },
  { id: 'optimization', label: 'Optimization', action: 'Optimization', route: 'optimization' },
  { id: 'report', label: 'Report', action: 'Report', route: 'report' },
  { id: 'tracking', label: 'Tracking', action: 'Tracking', route: 'tracking' },
];

export const MOCK_PROJECT: ProjectDetails = {
  id: 'green-valley',
  name: 'Green Valley Residence',
  type: 'Residential villa',
  location: 'New Cairo, Cairo',
  address: '5th Settlement, Plot 14',
  floors: 4,
  area: 2414,
  startDate: '2025-05',
  finishDate: '2025-12',
  client: '',
  notes: '',
  currentStep: 4, // غيّريها لـ 7 عشان تشوفي الحالة التانية
  updatedAgo: '2h ago',
  updatedBy: 'Alaa Medhat',
  quantityItems: 1248,
  materialTypes: 12,
  cost: 248333,
  carbon: 1284.6,
  waste: 3.8,
};

export const PROJECT_DRAWINGS: ProjectDrawing[] = [
  { id: 'd1', name: 'Foundation_Layout.pdf', discipline: 'Structural' },
  { id: 'd2', name: 'Column_Layout.pdf', discipline: 'Structural' },
  { id: 'd3', name: 'Ground_Floor_Plan.pdf', discipline: 'Architectural' },
];

export const PROJECT_TEAM: ProjectMember[] = [
  { id: 'alaa', name: 'Alaa Medhat', role: 'QS · Owner', initials: 'AM' },
];

export const MEMBER_ROLES = [
  'QS (Viewer)',
  'QS (Editor)',
  'Tracker (Editor)',
  'Tracker (Viewer)',
  'Admin',
];

export const PROJECT_TYPES = [
  'Residential villa',
  'Apartment building',
  'Commercial building',
  'Industrial building',
  'Infrastructure',
];

export const PROJECT_LOCATIONS = [
  'New Cairo, Cairo',
  'Nasr City, Cairo',
  'Sheikh Zayed, Giza',
  '6th of October, Giza',
  'Smouha, Alexandria',
  'Mansoura, Dakahlia',
];