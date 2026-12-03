import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-project-stepper',
  styleUrl: './project-stepper.css',
  templateUrl: './project-stepper.html',
})
export class ProjectStepper {
  steps = [
    { label: 'Upload File', path: 'upload' },
    { label: 'Analysis', path: 'analysis' },
    { label: 'Review & Validate', path: 'review-validation' },
    { label: 'Takeoff', path: 'takeoff' },
    { label: 'Cost', path: 'cost' },
    { label: 'Optimization', path: 'optimization' },
    { label: 'Report', path: 'report' },
    { label: 'Tracking', path: 'tracking' },
  ];


}
