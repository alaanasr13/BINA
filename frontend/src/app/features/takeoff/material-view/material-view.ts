import { DecimalPipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { CategorySidebar } from '../category-sidebar/category-sidebar';
import { QuantitiesCard } from '../quantities-card/quantities-card';
import { BoqSource } from '../boq-view/boq-row/boq-row';
import { CalculationTracePanel } from '../../shared/components/calculation-trace/calculation-trace';
import { MATERIAL_CATEGORIES, MaterialItem } from '../../shared/data/mock-material-data';
import { CalculationTrace, getTrace } from '../../shared/data/mock-trace-data'


type SourceFilter = 'all' | BoqSource;

@Component({
  imports: [DecimalPipe, CategorySidebar, QuantitiesCard , CalculationTracePanel],
  selector: 'app-material-view',
  styleUrl: './material-view.scss',
  templateUrl: './material-view.html',
})
export class MaterialView {
  readonly categories = MATERIAL_CATEGORIES;
  readonly pageSize = 8;

  readonly options = this.categories.map((c) => ({
    id: c.id,
    label: c.label,
    icon: c.icon,
    count: c.items.length,
  }));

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
        term === '' || `${row.element} ${row.specification}`.toLowerCase().includes(term);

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

  totalQuantity = computed(() =>
    this.filteredItems().reduce((sum, row) => sum + row.quantity, 0),
  );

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

openTrace(row: MaterialItem): void {
  const unit = this.activeCategory().unit;
  this.selectedTrace.set(
    getTrace(
      `${this.activeId()}-${row.element}`,
      row.element,
      `${row.quantity.toLocaleString('en-US')} ${unit}`,
    ),
  );
}

closeTrace(): void {
  this.selectedTrace.set(null);
}


}