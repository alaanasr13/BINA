import { Component, input, model } from '@angular/core';

export interface CategoryOption {
  id: string;
  label: string;
  icon: string;
  count: number;
}

@Component({
  selector: 'app-category-sidebar',
  styleUrl: './category-sidebar.scss',
  templateUrl: './category-sidebar.html',
})
export class CategorySidebar {
  heading = input.required<string>();
  icon = input.required<string>();
  options = input.required<CategoryOption[]>();
  activeId = model.required<string>();
}