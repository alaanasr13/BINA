export type ReportFormat = 'pdf' | 'excel';

export interface ReportSection {
  id: string;
  label: string;
}

export interface ReportProject {
  title: string;
  details: string;
  reference: string;
  date: string;
}

export const REPORT_SECTIONS: ReportSection[] = [
  { id: 'summary', label: 'Summary' },
  { id: 'boq', label: 'Bill of quantities' },
  { id: 'cost', label: 'Cost breakdown' },
  { id: 'tiles', label: 'Tile optimisation' },
  { id: 'carbon', label: 'Embodied carbon' },
  { id: 'scenarios', label: 'Scenarios' },
  { id: 'planned', label: 'Planned vs Actual' },
];

export const REPORT_COMPANIES = ['BINA Engineering'];

export const REPORT_PROJECT: ReportProject = {
  title: 'Villa Rushdy — Ground floor',
  details: 'Rushdy, Alexandria · Eng. Salma Adel · draft model',
  reference: 'VR-GF-001',
  date: '07 / 10 / 2026',
};

export interface ReportStat {
  label: string;
  value: string;
}

export interface ReportBoqRow {
  material: string;
  quantity: number;
  unit: string;
}

export const REPORT_SUMMARY: ReportStat[] = [
  { label: 'Total cost', value: '260,750 EGP' },
  { label: 'Embodied carbon', value: '20.59 t' },
  { label: 'Tile waste', value: '3.2%' },
];

export const REPORT_BOQ: ReportBoqRow[] = [
  { material: 'Red clay bricks', quantity: 19805, unit: 'pcs' },
  { material: 'Portland cement', quantity: 130, unit: 'bags' },
  { material: 'Sand', quantity: 20.5, unit: 'm³' },
  { material: 'Ceramic floor tiles 60×60', quantity: 110.52, unit: 'm²' },
  { material: 'Tile adhesive', quantity: 23, unit: 'bags' },
  { material: 'Interior emulsion paint', quantity: 79, unit: 'L' },
  { material: 'Interior timber doors', quantity: 6, unit: 'pcs' },
  { material: 'Steel entrance door', quantity: 1, unit: 'pcs' },
  { material: 'Aluminium windows', quantity: 13.56, unit: 'm²' },
];