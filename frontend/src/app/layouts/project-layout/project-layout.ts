import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ProjectSidebar } from './project-sidebar/project-sidebar';
import { ProjectStepper } from './project-stepper/project-stepper';


@Component({
  imports: [RouterOutlet, ProjectSidebar, ProjectStepper],
  selector: 'app-project-layout',
  styleUrl: './project-layout.css',
  templateUrl: './project-layout.html',
})
export class ProjectLayout {
  isSidebarCollapsed = false;

  toggleSidebar(): void {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }


}
