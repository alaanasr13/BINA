import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';


@Component({
  imports: [RouterLink, CurrencyPipe, FormsModule],
  selector: 'app-projects',
  styleUrl: './projects.css',
  templateUrl: './projects.html',
})
export class Projects {
  searchText = '';
  isSearchOpen = false;

  projects = [
    {
      id: 1,
      name: 'Villa 01',
      projectType: 'Residential Villa',
      city: 'New Cairo',
      client: 'Ahmed Hassan',
      status: 'In progress',
      stage: 'Take off',
      trackedBy: 'Ahmed Hassan',
      estimatedCost: 482759,
      image: '/assets/projects/project-cover.png',
      avatar: '/assets/projects/tracker-avatar.png',
    },
    {
      id: 2,
      name: 'Green Valley',
      projectType: 'Residential Building',
      city: 'Alexandria',
      client: 'Sara Ahmed',
      status: 'Draft',
      stage: 'Upload',
      trackedBy: 'Sara Ahmed',
      estimatedCost: 0,
      image: '/assets/projects/project-cover.png',
      avatar: '/assets/projects/tracker-avatar.png',
    },
    {
      id: 3,
      name: 'Nile Tower',
      projectType: 'Commercial Building',
      city: 'Mansoura',
      client: 'Mohamed Ali',
      status: 'Completed',
      stage: 'Report',
      trackedBy: 'Mohamed Ali',
      estimatedCost: 920000,
      image: '/assets/projects/project-cover.png',
      avatar: '/assets/projects/tracker-avatar.png',
    },
    {
      id: 4,
      name: 'Palm Residence',
      projectType: 'Residential Villa',
      city: 'Giza',
      client: 'Omar Adel',
      status: 'Archived',
      stage: 'Report',
      trackedBy: 'Omar Adel',
      estimatedCost: 350000,
      image: '/assets/projects/project-cover.png',
      avatar: '/assets/projects/tracker-avatar.png',
    },
  ];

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
