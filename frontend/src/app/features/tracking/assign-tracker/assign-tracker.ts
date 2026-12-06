import { Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { Router } from '@angular/router';
import { TakeoffHeader } from '../../shared/components/takeoff-header/takeoff-header';
import {
  SCOPE_OPTIONS,
  TRACKER_MEMBERS,
  TRACKING_PROJECT_ITEMS,
  TrackerAssignment,
  TrackingScope,
} from '../../shared/data/mock-tracking-data';

@Component({
  imports: [TakeoffHeader],
  selector: 'app-assign-tracker',
  styleUrl: './assign-tracker.scss',
  templateUrl: './assign-tracker.html',
})
export class AssignTracker {
  private router = inject(Router);

  readonly members = TRACKER_MEMBERS;
  readonly scopes = SCOPE_OPTIONS;
  readonly projectItems = TRACKING_PROJECT_ITEMS;

  // لو فيه تعيين قديم (Change Tracker) بيتملى منه، وإلا بيبدأ فاضي
  current = input<TrackerAssignment | null>(null);
  confirmed = output<{ memberId: string; scope: TrackingScope }>();

  memberId = linkedSignal<string | null>(() => this.current()?.memberId ?? null);
  scope = linkedSignal<TrackingScope>(() => this.current()?.scope ?? 'all');

  summary = computed(() => {
    const member = this.members.find((m) => m.id === this.memberId());
    const scope = this.scopes.find((s) => s.id === this.scope());

    return `${member ? member.name : 'No tracker selected'} · ${scope?.summary ?? ''}`;
  });

  accept(): void {
    const memberId = this.memberId();

    if (!memberId) {
      return;
    }

    this.confirmed.emit({ memberId, scope: this.scope() });
  }

  goToOverview(): void {
    this.router.navigate(['/dashboard']);
  }
}