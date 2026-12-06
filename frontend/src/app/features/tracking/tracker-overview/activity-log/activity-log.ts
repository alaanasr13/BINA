import { Component, computed, input, signal } from '@angular/core';
import { ActivityEntry } from '../../../shared/data/mock-tracking-data';

type ActivityFilter = 'all' | 'used' | 'received';

@Component({
  selector: 'app-activity-log',
  styleUrl: './activity-log.scss',
  templateUrl: './activity-log.html',
})
export class ActivityLog {
  entries = input.required<ActivityEntry[]>();

  readonly usedIcon = '/assets/takeoff/block.svg';
  readonly receivedIcon = '/assets/report/tracking.svg';

  readonly filterOptions: { id: ActivityFilter; label: string }[] = [
    { id: 'all', label: 'All activity' },
    { id: 'used', label: 'Material used' },
    { id: 'received', label: 'Deliveries' },
  ];

  searchTerm = signal('');
  filter = signal<ActivityFilter>('all');
  filterOpen = signal(false);

  visible = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const filter = this.filter();

    return this.entries().filter((entry) => {
      const matchesFilter = filter === 'all' || entry.action === filter;
      const matchesSearch =
        term === '' ||
        `${entry.actor} ${entry.action} ${entry.amount} ${entry.material} ${entry.detail}`
          .toLowerCase()
          .includes(term);

      return matchesFilter && matchesSearch;
    });
  });

  setFilter(filter: ActivityFilter): void {
    this.filter.set(filter);
    this.filterOpen.set(false);
  }
}