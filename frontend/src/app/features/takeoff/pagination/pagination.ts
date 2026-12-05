import { Component, computed, input, model } from '@angular/core';

@Component({
  selector: 'app-pagination',
  styleUrl: './pagination.scss',
  templateUrl: './pagination.html',
})
export class Pagination {
  shown = input(8);
  total = input(42);
  totalPages = input(6);
  currentPage = model(1);

  pages = computed(() =>
    Array.from({ length: this.totalPages() }, (_, i) => i + 1),
  );

  goToPage(page: number): void {
    this.currentPage.set(page);
  }

  previousPage(): void {
    this.currentPage.update((page) => Math.max(page - 1, 1));
  }

  nextPage(): void {
    this.currentPage.update((page) => Math.min(page + 1, this.totalPages()));
  }
}