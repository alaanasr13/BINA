import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  MOCK_PROJECT,
  PROJECT_DRAWINGS,
  PROJECT_STEPS,
  PROJECT_TEAM,
  ProjectDetails,
  ProjectMember,
} from '../../shared/data/mock-project-data';
import { EditDetailsDialog } from '../edit-details-dialog/edit-details-dialog';
import { Invitation, InviteMemberDialog } from '../invite-member-dialog/invite-member-dialog';
import { ProgressCard } from '../progress-card/progress-card';

@Component({
  imports: [DecimalPipe, RouterLink, ProgressCard, InviteMemberDialog, EditDetailsDialog],
  selector: 'app-project-overview-page',
  styleUrl: './project-overview-page.scss',
  templateUrl: './project-overview-page.html',
})
export class ProjectOverviewPage {
  private router = inject(Router);

  readonly drawings = PROJECT_DRAWINGS;

  project = signal<ProjectDetails>(MOCK_PROJECT);
  team = signal<ProjectMember[]>(PROJECT_TEAM);
  inviteOpen = signal(false);
  editOpen = signal(false);

  // الخطوة الحالية: منها الـ badge واسم زرار Continue ووجهته
  currentStep = computed(() => {
    const index = Math.min(this.project().currentStep, PROJECT_STEPS.length) - 1;
    return PROJECT_STEPS[index];
  });

  // اسم المدينة بس (من "New Cairo, Cairo")
  cityName = computed(() => this.project().location.split(',')[0].trim());

  continueToStep(): void {
    this.router.navigate(['/project', this.currentStep().route]);
  }

  saveDetails(updated: ProjectDetails): void {
    this.project.set({ ...updated, updatedAgo: 'just now' });
    this.editOpen.set(false);
  }

  invite(invitations: Invitation[]): void {
    const members = invitations.map((invitation, index) => ({
      id: `invited-${Date.now()}-${index}`,
      name: invitation.email,
      role: invitation.role,
      initials: invitation.email.slice(0, 2).toUpperCase(),
    }));

    this.team.update((team) => [...team, ...members]);
    this.inviteOpen.set(false);
  }
}