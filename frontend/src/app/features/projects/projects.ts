import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmptyProjects } from '../shared/components/empty-projects/empty-projects';
import { MOCK_PROJECTS } from '../shared/data/mock-projects';


@Component({
  imports: [RouterLink, CurrencyPipe, FormsModule , EmptyProjects],
  selector: 'app-projects',
  styleUrl: './projects.css',
  templateUrl: './projects.html',
})
export class Projects {
  searchText = '';
  isSearchOpen = false;

projects = [...MOCK_PROJECTS];

  isFilterOpen = false;

  selectedFilter = 'All projects';

  filterOptions = [
    {
      label: 'All projects',
      icon: '/assets/projects/filter-all.svg',
    },
    {
      label: 'In progress',
      icon: '/assets/projects/filter-progress.svg',
    },
    {
      label: 'Draft',
      icon: '/assets/projects/filter-draft.svg',
    },
    {
      label: 'Completed',
      icon: '/assets/projects/filter-completed.svg',
    },
    {
      label: 'Archived',
      icon: '/assets/projects/filter-archived.svg',
    },
  ];

  get filteredProjects() {
    const search = this.searchText.trim().toLowerCase();

    return this.projects.filter((project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(search) ||
        project.city.toLowerCase().includes(search) ||
        project.client.toLowerCase().includes(search);

      const matchesStatus =
        this.selectedFilter === 'All projects' || project.status === this.selectedFilter;

      return matchesSearch && matchesStatus;
    });
  }

  toggleFilter() {
    this.isFilterOpen = !this.isFilterOpen;
  }

  selectFilter(status: string) {
    this.selectedFilter = status;
    this.isFilterOpen = false;
  }

  selectSuggestion(name: string) {
    this.searchText = name;
    this.isSearchOpen = false;
  }

  clearSearch() {
    this.searchText = '';
    this.isSearchOpen = false;
  }

  closeSearch(event: FocusEvent, container: HTMLElement) {
    if (!(event.relatedTarget instanceof Node) || !container.contains(event.relatedTarget)) {
      this.isSearchOpen = false;
    }
  }
}
