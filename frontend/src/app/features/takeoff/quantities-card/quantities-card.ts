import { Component, input, model, output, signal } from '@angular/core';
import { Pagination } from '../../shared/components/pagination/pagination';

@Component({
  imports: [Pagination],
  selector: 'app-quantities-card',
  styleUrl: './quantities-card.scss',
  templateUrl: './quantities-card.html',
})
export class QuantitiesCard {
  icon = input.required<string>();
  heading = input.required<string>();
  description = input.required<string>();

  shownCount = input(8);
  totalCount = input(42);
  totalPages = input(6);

  filterActive = input(false);
  currentPage = model(1);
  

  searchChange = output<string>();

  filterOpen = signal(false);

  toggleFilter(): void {
    this.filterOpen.update((open) => !open);
  }
}