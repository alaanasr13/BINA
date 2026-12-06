import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Data, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { ProjectSidebar } from './project-sidebar/project-sidebar';
import { ProjectStepper } from './project-stepper/project-stepper';

@Component({
  imports: [RouterOutlet, ProjectSidebar, ProjectStepper],
  selector: 'app-project-layout',
  styleUrl: './project-layout.css',
  templateUrl: './project-layout.html',
})
export class ProjectLayout {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isSidebarCollapsed = false;

  // بيانات الصفحة الحالية (data في الـ route)
  private routeData = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.route.firstChild?.snapshot?.data ?? {}),
    ),
    { initialValue: {} as Data },
  );

  hideSidebar = computed(() => this.routeData()['hideSidebar'] === true);
  backTo = computed(() => (this.routeData()['backTo'] as string | undefined) ?? 'optimization');

  toggleSidebar(): void {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  goBack(): void {
    this.router.navigate(['/project', this.backTo()]);
  }
}