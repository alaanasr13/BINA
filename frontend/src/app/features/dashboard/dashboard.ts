
import { Component } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { EmptyProjects } from '../shared/components/empty-projects/empty-projects';
import { MOCK_PROJECTS } from '../shared/data/mock-projects';
import { MOCK_ACTIVITIES } from '../shared/data/mock-activities';

@Component({
  imports: [
    EmptyProjects,
    RouterLink,
    DecimalPipe,
    CurrencyPipe,
  ],
  selector: 'app-dashboard',
  styleUrl: './dashboard.scss',
  templateUrl: './dashboard.html',
})
export class Dashboard {

  // Shared projects data
  projects = [...MOCK_PROJECTS];

  // Site activity data
  activities = [...MOCK_ACTIVITIES];

  // Get the most recent project
  get lastProject() {
    return this.projects[0]!;
  }

  // Get the first 3 projects for Recent Projects
  get recentProjects() {
    return this.projects.slice(0, 3);
  }

}
