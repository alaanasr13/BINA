import { Component, output } from '@angular/core';
import { RouterLink } from '@angular/router';


@Component({
  imports: [RouterLink],
  selector: 'app-project-sidebar',
  styleUrl: './project-sidebar.css',
  templateUrl: './project-sidebar.html',
})
export class ProjectSidebar {
  collapseSidebar = output<void>();


}
