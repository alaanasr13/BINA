export interface CostItem {
  id: string;
  material: string;
  quantity: number;
  unit: string;
  marketPrice: number; // سعر السوق (بيرجع له الـ Reset)
  price: number;       // السعر الحالي (اللي المستخدم بيعدله)
  carbon: number;      // kg CO₂e
  category: string;
}

export interface CostCategory {
  id: string;
  label: string;
  color: string;
}

export const FLOOR_AREA = 108;       // م² (هيجي من المشروع)
export const TOTAL_CARBON = 1284.6;  // tCO₂e (هيجي من الـ API)

export const COST_CATEGORIES: CostCategory[] = [
  { id: 'bricks', label: 'Bricks', color: '#a77f9f' },
  { id: 'cement', label: 'Cement', color: '#a9e3a1' },
  { id: 'sand', label: 'Sand', color: '#3b3a8f' },
  { id: 'tiles', label: 'Tiles', color: '#2f8a3d' },
  { id: 'paint', label: 'Paint', color: '#6a5a8e' },
  { id: 'doors', label: 'Doors', color: '#7a3b3b' },
  { id: 'aluminium', label: 'Aluminium', color: '#1f5666' },
];

export const COST_ITEMS: CostItem[] = [
  { id: 'clay-bricks', material: 'Red clay bricks', quantity: 19805, unit: 'pcs', marketPrice: 2.35, price: 2.35, carbon: 892.4, category: 'bricks' },
  { id: 'portland', material: 'Portland', quantity: 130, unit: 'bags', marketPrice: 245, price: 245, carbon: 1004.8, category: 'cement' },
  { id: 'sand', material: 'Sand', quantity: 20.5, unit: 'm³', marketPrice: 380, price: 380, carbon: 28.0, category: 'sand' },
  { id: 'ceramic-tiles', material: 'Ceramic Floor tiles 60 * 60', quantity: 110.52, unit: 'm²', marketPrice: 330, price: 360, carbon: 352.6, category: 'tiles' },
  { id: 'tile-adhesive', material: 'Tile adhesive', quantity: 23, unit: 'bags', marketPrice: 165, price: 165, carbon: 59.8, category: 'cement' },
  { id: 'emulsion-paint', material: 'Interior emulsion paint', quantity: 79, unit: 'L', marketPrice: 135, price: 135, carbon: 142.6, category: 'paint' },
  { id: 'timbre-doors', material: 'Interior timbre doors', quantity: 6, unit: 'pcs', marketPrice: 6800, price: 6800, carbon: 142.8, category: 'doors' },
  { id: 'steel-door', material: 'Steel entrance door', quantity: 1, unit: 'pcs', marketPrice: 21000, price: 21000, carbon: 241.3, category: 'doors' },
  { id: 'aluminium-windows', material: 'Aluminium windows', quantity: 13.56, unit: 'm²', marketPrice: 3400, price: 3400, carbon: 538.7, category: 'aluminium' },
];



export const OVERHEAD_SEGMENT = {
  label: 'Overhead',
  color: 'var(--color-text-primary)',
};