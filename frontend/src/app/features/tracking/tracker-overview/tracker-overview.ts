import { Component, computed, inject, input, output } from '@angular/core';
import { Router } from '@angular/router';
import { TakeoffHeader } from '../../shared/components/takeoff-header/takeoff-header';
import { TOTAL_CARBON } from '../../shared/data/mock-cost-data';
import {
  ActivityEntry,
  MATERIAL_ACTUALS,
  SCOPE_OPTIONS,
  TRACKED_MATERIALS,
  TRACKER_MEMBERS,
  TrackerAssignment,
  WASTE_ALLOWANCE,
} from '../../shared/data/mock-tracking-data';
import { ActivityLog } from './activity-log/activity-log';
import { TrackingRowView, TrackingTable } from './tracking-table/tracking-table';

@Component({
  imports: [TakeoffHeader, TrackingTable, ActivityLog],
  selector: 'app-tracker-overview',
  styleUrl: './tracker-overview.scss',
  templateUrl: './tracker-overview.html',
})
export class TrackerOverview {
  private router = inject(Router);

  assignment = input.required<TrackerAssignment>();
  activity = input.required<ActivityEntry[]>();

  changeTracker = output<void>();

  member = computed(
    () => TRACKER_MEMBERS.find((m) => m.id === this.assignment().memberId) ?? TRACKER_MEMBERS[0],
  );
  scope = computed(
    () => SCOPE_OPTIONS.find((s) => s.id === this.assignment().scope) ?? SCOPE_OPTIONS[0],
  );
  hasActivity = computed(() => this.activity().length > 0);

  readonly stats = [
    {
      label: 'Materials tracked',
      value: String(TRACKED_MATERIALS.length),
      unit: 'items',
      caption: 'Across the whole project',
      green: false,
    },
    {
      label: 'Planned cost',
      value: TRACKED_MATERIALS.reduce((sum, m) => sum + m.plannedCost, 0).toLocaleString('en-US'),
      unit: 'EGP',
      caption: 'Baseline from the Cost step',
      green: false,
    },
    {
      label: 'Waste allowance',
      value: String(WASTE_ALLOWANCE),
      unit: '%',
      caption: 'Planned waste across materials',
      green: false,
    },
    {
      label: 'Carbon (planned)',
      value: TOTAL_CARBON.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
      unit: 'tCO₂e',
      caption: 'Based on emission factors',
      green: true,
    },
  ];

  // القيم الفعلية بتظهر بس لما يكون فيه نشاط
  rows = computed<TrackingRowView[]>(() =>
    TRACKED_MATERIALS.map((material) => {
      const actual = this.hasActivity() ? MATERIAL_ACTUALS[material.id] : undefined;

      return {
        id: material.id,
        material: material.material,
        plannedQuantity: material.plannedQuantity,
        unit: material.unit,
        plannedCost: material.plannedCost,
        actualQuantity: actual?.quantity ?? null,
        actualCost: actual?.cost ?? null,
        progress: actual?.progress ?? 0,
      };
    }),
  );

  goToOverview(): void {
    this.router.navigate(['/dashboard']);
  }
}