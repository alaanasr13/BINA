export interface TraceStep {
  title: string;
  formula: string;
  result: string;
}

export interface CalculationTrace {
  title: string;
  steps: TraceStep[];
  note: string;
}

export const NOTE =
  'Rates from the localized knowledge base (Egypt). Geometry from the validated building model.';

// المفتاح = رقم الصف في جدول BOQ
export const CALCULATION_TRACES: Record<string, CalculationTrace> = {
  '01': {
    title: 'Brickwork -- 19,805 pcs',
    note: NOTE,
    steps: [
      { title: 'External walls — net area', formula: '42.00 × 3.00 - 15.76', result: '= 110.24 m²' },
      { title: 'Internal walls — net area', formula: '35.00 × 3.00 - 11.13', result: '= 93.87 m²' },
      { title: 'Apply consumption rates (120 / 60 per m²)', formula: '110.24 × 120 + 93.87 × 60', result: '= 18,861 pcs' },
      { title: 'Add waste allowance 5%', formula: '18,861 × 1.05', result: '= 19,805 pcs' },
    ],
  },

    '02': {
    title: 'Wall plaster -- 204.1 m²',
    note: NOTE,
    steps: [
      { title: 'Net wall area (one side)', formula: '110.24 - 8.19', result: '= 102.05 m²' },
      { title: 'Plaster both sides', formula: '102.05 × 2', result: '= 204.1 m²' },
    ],
  },
  '03': {
    title: 'Floor tiles -- 108 m²',
    note: NOTE,
    steps: [
      { title: 'Net floor area', formula: '96.00 + 8.00', result: '= 104.00 m²' },
      { title: 'Add waste allowance 4%', formula: '104 × 1.04', result: '= 108 m²' },
    ],
  },
  '04': {
    title: 'Concrete -- 52.6 m³',
    note: NOTE,
    steps: [
      { title: 'Net slab area', formula: '360.00 - 9.33', result: '= 350.67 m²' },
      { title: 'Multiply by thickness (0.15 m)', formula: '350.67 × 0.15', result: '= 52.6 m³' },
    ],
  },
  '05': {
    title: 'Reinforcement -- 7,840 kg',
    note: NOTE,
    steps: [
      { title: 'Apply steel ratio (149 kg / m³)', formula: '52.6 × 149', result: '= 7,837 kg' },
      { title: 'Round to nearest 10 kg', formula: '7,837 → 7,840', result: '= 7,840 kg' },
    ],
  },
  '06': {
    title: 'Doors -- 8 pcs',
    note: NOTE,
    steps: [
      { title: 'Count doors from the plan', formula: '6 internal + 2 external', result: '= 8 pcs' },
    ],
  },
  '07': {
    title: 'Windows -- 12 pcs',
    note: NOTE,
    steps: [
      { title: 'Count windows from the plan', formula: '8 rooms + 4 bathrooms', result: '= 12 pcs' },
    ],
  },
  '08': {
    title: 'Paint -- 310.5 m²',
    note: NOTE,
    steps: [
      { title: 'Net wall area', formula: '102.05 + 104.95', result: '= 207.00 m²' },
      { title: 'Apply 2 coats factor (1.5)', formula: '207 × 1.5', result: '= 310.5 m²' },
    ],
  },
};

// بترجع الحساب المفصل لو موجود، وإلا حساب مؤقت لحد ما يجي من الـ API
export function getTrace(key: string, title: string, result: string): CalculationTrace {
  return (
    CALCULATION_TRACES[key] ?? {
      title: `${title} -- ${result}`,
      note: NOTE,
      steps: [
        {
          title: 'Quantity from the validated building model',
          formula: 'Geometry x local consumption rates',
          result: `= ${result}`,
        },
      ],
    }
  );
}