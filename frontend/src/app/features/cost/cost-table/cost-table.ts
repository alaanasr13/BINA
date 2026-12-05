import { DecimalPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';

export interface CostRowView {
  id: string;
  material: string;
  quantity: number;
  unit: string;
  price: number;
  edited: boolean;
  cost: number;
  carbon: number;
}

@Component({
  imports: [DecimalPipe],
  selector: 'app-cost-table',
  styleUrl: './cost-table.scss',
  templateUrl: './cost-table.html',
})
export class CostTable {
  rows = input.required<CostRowView[]>();
  subtotal = input.required<number>();

  priceChange = output<{ id: string; price: number }>();
  rowSelect = output<string>();

  onPrice(id: string, event: Event): void {
    const price = (event.target as HTMLInputElement).valueAsNumber;

    if (!Number.isNaN(price) && price >= 0) {
      this.priceChange.emit({ id, price });
    }
  }
}