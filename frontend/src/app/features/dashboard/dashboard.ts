import { Component, HostListener } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { EmptyProjects } from '../shared/components/empty-projects/empty-projects';
import { MOCK_PROJECTS } from '../shared/data/mock-projects';
import { MOCK_ACTIVITIES } from '../shared/data/mock-activities';

// Project and id types taken from the shared mock data
type Project = (typeof MOCK_PROJECTS)[number];
type ProjectId = Project['id'];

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

  // Page states: set one of them to true to preview its screen
  isLoading = false;
  hasError = false;

  // Id of the project whose options menu is open (null means all closed)
  openMenuProjectId: ProjectId | null = null;

  // Project waiting for delete confirmation (null means the modal is closed)
  projectToDelete: Project | null = null;

  // Text typed in the delete confirmation input
  deleteConfirmName = '';

  // Get the most recent project
  get lastProject() {
    return this.projects[0]!;
  }

  // Get the first 3 projects for Recent Projects
  get recentProjects() {
    return this.projects.slice(0, 3);
  }

  // Try again after a data error
  retryLoad(): void {
    this.hasError = false;
    this.isLoading = true;

    // Simulates a request, replace it with the real API call later
    setTimeout(() => {
      this.projects = [...MOCK_PROJECTS];
      this.isLoading = false;
    }, 1000);
  }

  // Open the menu of one project, or close it if it is already open
  toggleProjectMenu(projectId: ProjectId): void {
    this.openMenuProjectId =
      this.openMenuProjectId === projectId ? null : projectId;
  }

  // Close any open project menu
  closeProjectMenu(): void {
    this.openMenuProjectId = null;
  }

  // Close the menu when Escape is pressed
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeProjectMenu();
    this.closeDeleteModal();
  }

  // Menu actions (add the real logic inside each one)
  openProject(project: Project): void {
    this.closeProjectMenu();
    // Navigate to the project page here
  }

  editProject(project: Project): void {
    this.closeProjectMenu();
    // Open the edit details screen here
  }

  duplicateProject(project: Project): void {
    this.closeProjectMenu();
    // Duplicate the project here
  }

  archiveProject(project: Project): void {
    this.closeProjectMenu();
    // Archive the project here
  }

  // Delete from the menu: open the confirmation modal first
  deleteProject(project: Project): void {
    this.closeProjectMenu();
    this.projectToDelete = project;
    this.deleteConfirmName = '';
  }

  // Keep the typed text in sync with the input
  onDeleteConfirmInput(event: Event): void {
    this.deleteConfirmName = (event.target as HTMLInputElement).value;
  }

  // The Delete button is enabled only when the typed name matches exactly
  get canConfirmDelete(): boolean {
    return (
      this.projectToDelete !== null &&
      this.deleteConfirmName.trim() === this.projectToDelete.name
    );
  }

  // Close the modal and clear the input
  closeDeleteModal(): void {
    this.projectToDelete = null;
    this.deleteConfirmName = '';
  }

  // Remove the project from the list after confirmation
  confirmDeleteProject(): void {
    if (!this.canConfirmDelete || this.projectToDelete === null) {
      return;
    }

    const deletedId = this.projectToDelete.id;
    this.projects = this.projects.filter((project) => project.id !== deletedId);
    this.closeDeleteModal();
  }

}