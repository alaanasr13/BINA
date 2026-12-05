import { Component, computed, signal } from '@angular/core';
import { QuantitiesCard } from '../quantities-card/quantities-card';
import { BoqRow, BoqSource } from './boq-row/boq-row';
import { CalculationTracePanel } from '../../shared/components/calculation-trace/calculation-trace';
import { CalculationTrace , getTrace} from '../../shared/data/mock-trace-data';


type SourceFilter = 'all' | BoqSource;

interface BoqItem {
  number: string;
  item: string;
  description: string;
  quantity: string;
  unit: string;
  source: BoqSource;
}

@Component({
  imports: [QuantitiesCard, BoqRow , CalculationTracePanel],
  selector: 'app-boq-view',
  styleUrl: './boq-view.scss',
  templateUrl: './boq-view.html',
})


export class BoqView {
  // الداتا (هتيجي من الـ API بعدين)
  readonly items: BoqItem[] = [
    { number: '01', item: 'Brickwork', description: 'External wall (200 mm)', quantity: '19,805', unit: 'pcs', source: 'ai-rules' },
    { number: '02', item: 'Wall plaster', description: 'Cement plaster (both sides)', quantity: '204.1', unit: 'm²', source: 'ai-rules' },
    { number: '03', item: 'Floor tiles', description: 'Ceramic tiles (600x600 mm)', quantity: '108', unit: 'm²', source: 'ai-rules' },
    { number: '04', item: 'Concrete', description: 'R.C slab (thickness 15 cm)', quantity: '52.6', unit: 'm³', source: 'ai-rules' },
    { number: '05', item: 'Reinforcement', description: 'Rebar (Ø12 mm)', quantity: '7,840', unit: 'kg', source: 'ai-rules' },
    { number: '06', item: 'Doors', description: 'Wooden door (0.9 x 2.1 m)', quantity: '8', unit: 'pcs', source: 'ai' },
    { number: '07', item: 'Windows', description: 'Aluminum window (1.5 x 1.2 m)', quantity: '12', unit: 'pcs', source: 'ai' },
    { number: '08', item: 'Paint', description: 'Interior paint (2 coats)', quantity: '310.5', unit: 'm²', source: 'ai-rules' },
  ];

  currentPage = signal(1);
  searchTerm = signal('');
  sourceFilter = signal<SourceFilter>('all');

  // الصفوف اللي بتطابق البحث والفلتر، وبتتحدث لوحدها لما أي واحد فيهم يتغير
  filteredItems = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const source = this.sourceFilter();

    return this.items.filter((row) => {
      const matchesSource = source === 'all' || row.source === source;
      const matchesSearch =
        term === '' ||
        `${row.item} ${row.description} ${row.unit}`.toLowerCase().includes(term);

      return matchesSource && matchesSearch;
    });
  });

  onSearch(term: string): void {
    this.searchTerm.set(term);
    this.currentPage.set(1);
  }

  setSource(source: SourceFilter): void {
    this.sourceFilter.set(source);
    this.currentPage.set(1);
  }


selectedTrace = signal<CalculationTrace | null>(null);

openTrace(row: BoqItem): void {
  this.selectedTrace.set(getTrace(row.number, row.item, `${row.quantity} ${row.unit}`));
}

closeTrace(): void {
  this.selectedTrace.set(null);
}

}