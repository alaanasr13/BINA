import { DecimalPipe } from '@angular/common';
import { Component, input, signal } from '@angular/core';
import { Pagination } from '../../../shared/components/pagination/pagination';

export interface TrackingRowView {
  id: string;
  material: string;
  plannedQuantity: number;
  unit: string;
  plannedCost: number;
  actualQuantity: number | null;
  actualCost: number | null;
  progress: number;
}

@Component({
  imports: [DecimalPipe, Pagination],
  selector: 'app-tracking-table',
  styleUrl: './tracking-table.scss',
  templateUrl: './tracking-table.html',
})
export class TrackingTable {
  rows = input.required<TrackingRowView[]>();

  currentPage = signal(1);
}