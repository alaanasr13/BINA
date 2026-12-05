import { DecimalPipe } from '@angular/common';
import { Component, computed, input, model } from '@angular/core';

export interface BreakdownSegment {
  label: string;
  color: string;
  percent: number;
}

@Component({
  imports: [DecimalPipe],
  selector: 'app-cost-breakdown',
  styleUrl: './cost-breakdown.scss',
  templateUrl: './cost-breakdown.html',
})
export class CostBreakdown {
  readonly maxRate = 20;

  segments = input.required<BreakdownSegment[]>();
  subtotal = input.required<number>();
  additional = input.required<number>();
  total = input.required<number>();
  perSquareMeter = input.required<number>();
  rate = model(5);

  donut = computed(() => {
    let start = 0;

    const stops = this.segments().map((segment) => {
      const end = start + segment.percent;
      const stop = `${segment.color} ${start}% ${end}%`;
      start = end;
      return stop;
    });

    return `conic-gradient(${stops.join(', ')})`;
  });

  rateFill = computed(() => (this.rate() / this.maxRate) * 100);

  onRate(event: Event): void {
    this.rate.set((event.target as HTMLInputElement).valueAsNumber);
  }
}