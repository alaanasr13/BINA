import { Component, computed, signal } from '@angular/core';
import { QuantitiesCard } from '../quantities-card/quantities-card';
import { BoqRow, BoqSource } from '../boq-view/boq-row/boq-row';
import { CalculationTracePanel } from '../../shared/components/calculation-trace/calculation-trace';
import { ELEMENT_CATEGORIES, ElementItem } from '../../shared/data/mock-element-data';
import { CalculationTrace, getTrace } from '../../shared/data/mock-trace-data';
import { CategorySidebar } from '../category-sidebar/category-sidebar';



type SourceFilter = 'all' | BoqSource;

@Component({
  imports: [QuantitiesCard, BoqRow, CategorySidebar, CalculationTracePanel],
  selector: 'app-element-view',
  styleUrl: './element-view.scss',
  templateUrl: './element-view.html',
})
export class ElementView {
  readonly categories = ELEMENT_CATEGORIES;
  readonly pageSize = 8;

  activeId = signal(this.categories[0].id);
  currentPage = signal(1);
  searchTerm = signal('');
  sourceFilter = signal<SourceFilter>('all');

  activeCategory = computed(
    () => this.categories.find((c) => c.id === this.activeId()) ?? this.categories[0],
  );

  filteredItems = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const source = this.sourceFilter();

    return this.activeCategory().items.filter((row) => {
      const matchesSource = source === 'all' || row.source === source;
      const matchesSearch =
        term === '' ||
        `${row.item} ${row.description} ${row.unit}`.toLowerCase().includes(term);

      return matchesSource && matchesSearch;
    });
  });

  totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredItems().length / this.pageSize)),
  );

  pagedItems = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredItems().slice(start, start + this.pageSize);
  });

  select(id: string): void {
    this.activeId.set(id);
    this.currentPage.set(1);
  }

  onSearch(term: string): void {
    this.searchTerm.set(term);
    this.currentPage.set(1);
  }

  setSource(source: SourceFilter): void {
    this.sourceFilter.set(source);
    this.currentPage.set(1);
  }

selectedTrace = signal<CalculationTrace | null>(null);

openTrace(row: ElementItem): void {
  this.selectedTrace.set(
    getTrace(`${this.activeId()}-${row.item}`, row.item, `${row.quantity} ${row.unit}`),
  );
}

closeTrace(): void {
  this.selectedTrace.set(null);
}

}