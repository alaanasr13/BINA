import { Component, signal } from '@angular/core';
import {
  ACTIVITY_LOG,
  ActivityEntry,
  TrackerAssignment,
  TrackingScope,
} from '../../shared/data/mock-tracking-data';
import { AssignTracker } from '../assign-tracker/assign-tracker';
import { TrackerOverview } from '../tracker-overview/tracker-overview';

@Component({
  imports: [AssignTracker, TrackerOverview],
  selector: 'app-tracking-page',
  styleUrl: './tracking-page.scss',
  templateUrl: './tracking-page.html',
})
export class TrackingPage {
  // المتتبّع المعيّن (فاضي لحد ما المستخدم يعمل Accept)
  assignment = signal<TrackerAssignment | null>(null);
  // true لما المستخدم يضغط Change Tracker
  editing = signal(false);
  // سجل النشاط. خليه [] عشان تشوفي حالة "no activity yet"
  activity = signal<ActivityEntry[]>(ACTIVITY_LOG);

  assign(choice: { memberId: string; scope: TrackingScope }): void {
    const assignedOn = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date());

    this.assignment.set({ ...choice, assignedOn });
    this.editing.set(false);
  }
}