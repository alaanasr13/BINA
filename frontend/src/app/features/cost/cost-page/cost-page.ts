import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CalculationTracePanel } from '../../shared/components/calculation-trace/calculation-trace';
import { StatCard } from '../../shared/components/stat-card/stat-card';
import { TakeoffHeader } from '../../shared/components/takeoff-header/takeoff-header';
import {
  COST_CATEGORIES,
  COST_ITEMS,
  FLOOR_AREA,
  OVERHEAD_SEGMENT,
  TOTAL_CARBON,
} from '../../shared/data/mock-cost-data';
import { CalculationTrace, NOTE } from '../../shared/data/mock-trace-data';
import { BreakdownSegment, CostBreakdown } from '../cost-breakdown/cost-breakdown';
import { CostRowView, CostTable } from '../cost-table/cost-table';

const categoryOf = new Map(COST_ITEMS.map((item) => [item.id, item.category]));

@Component({
  imports: [
    DecimalPipe,
    TakeoffHeader,
    StatCard,
    CostTable,
    CostBreakdown,
    CalculationTracePanel,
  ],
  selector: 'app-cost-page',
  styleUrl: './cost-page.scss',
  templateUrl: './cost-page.html',
})
export class CostPage {
  private router = inject(Router);

  readonly totalCarbon = TOTAL_CARBON;
  readonly deliveryRate = 10;
  readonly taxRate = 14;

  // السعر الحالي لكل مادة (اللي المستخدم بيعدله)
  prices = signal<Record<string, number>>(
    Object.fromEntries(COST_ITEMS.map((item) => [item.id, item.price])),
  );
  additionalRate = signal(5);
  selectedTrace = signal<CalculationTrace | null>(null);

  // كل الأرقام بتتحدث لوحدها لما أي سعر أو النسبة تتغير
  rows = computed<CostRowView[]>(() =>
    COST_ITEMS.map((item) => {
      const price = this.prices()[item.id];

      return {
        id: item.id,
        material: item.material,
        quantity: item.quantity,
        unit: item.unit,
        price,
        edited: price !== item.marketPrice,
        cost: item.quantity * price,
        carbon: item.carbon,
      };
    }),
  );

  subtotal = computed(() => this.rows().reduce((sum, row) => sum + row.cost, 0));
  additional = computed(() => (this.subtotal() * this.additionalRate()) / 100);
  total = computed(() => this.subtotal() + this.additional());
  perSquareMeter = computed(() => this.total() / FLOOR_AREA);
  delivery = computed(() => (this.subtotal() * this.deliveryRate) / 100);
  tax = computed(() => (this.subtotal() * this.taxRate) / 100);

  segments = computed<BreakdownSegment[]>(() => {
    const total = this.total();
    const byCategory = new Map<string, number>();

    for (const row of this.rows()) {
      const category = categoryOf.get(row.id) ?? '';
      byCategory.set(category, (byCategory.get(category) ?? 0) + row.cost);
    }

    const categories = COST_CATEGORIES.map((category) => ({
      label: category.label,
      color: category.color,
      percent: total ? ((byCategory.get(category.id) ?? 0) / total) * 100 : 0,
    }));

    // شريحة الـ Overhead بتظهر لما النسبة أكبر من صفر
    if (this.additionalRate() === 0) {
      return categories;
    }

    return [
      ...categories,
      {
        label: OVERHEAD_SEGMENT.label,
        color: OVERHEAD_SEGMENT.color,
        percent: total ? (this.additional() / total) * 100 : 0,
      },
    ];
  });

  setPrice(change: { id: string; price: number }): void {
    this.prices.update((prices) => ({ ...prices, [change.id]: change.price }));
  }

  resetPrices(): void {
    this.prices.set(Object.fromEntries(COST_ITEMS.map((item) => [item.id, item.marketPrice])));
  }

  goToOptimization(): void {
    this.router.navigate(['/project', 'optimization']);
  }

  openTrace(id: string): void {
    const row = this.rows().find((r) => r.id === id);

    if (!row) {
      return;
    }

    const cost = Math.round(row.cost).toLocaleString('en-US');
    const price = row.price.toLocaleString('en-US', { maximumFractionDigits: 2 });
    const quantity = row.quantity.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    this.selectedTrace.set({
      title: `${row.material} - ${cost} EGP`,
      note: NOTE,
      steps: [
        {
          title: 'Quantity from BOQ',
          formula: row.material,
          result: `= ${row.quantity.toLocaleString('en-US')} ${row.unit}`,
        },
        {
          title: row.edited ? 'unit price - edited by you' : 'unit price - market database',
          formula: `${price} EGP / ${row.unit}`,
          result: `= ${price} EGP`,
        },
        {
          title: 'Material Cost',
          formula: `${quantity} * ${price}`,
          result: `= ${cost} EGP`,
        },
      ],
    });
  }

  closeTrace(): void {
    this.selectedTrace.set(null);
  }
}