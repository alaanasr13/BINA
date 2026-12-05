import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BoqView } from '../boq-view/boq-view';
import { StatCard } from '../../shared/components/stat-card/stat-card';
import { TakeoffHeader } from '../../shared/components/takeoff-header/takeoff-header';
import { TakeoffView, ViewSwitcher } from '../view-switcher/view-switcher';
import { ElementView } from '../element-view/element-view';
import { MaterialView } from '../material-view/material-view';

@Component({
  imports: [TakeoffHeader, StatCard, ViewSwitcher, BoqView , ElementView, MaterialView],
  selector: 'app-takeoff-page',
  styleUrl: './takeoff-page.scss',
  templateUrl: './takeoff-page.html',
})
export class TakeoffPage {
  private router = inject(Router);

  activeView = signal<TakeoffView>('boq');

  exportQuantities(): void {
    // هنربطه لما نحدد صيغة التصدير
  }

  goToCost(): void {
    this.router.navigate(['/project', 'cost']);
  }
}