import { Component, DestroyRef, effect, inject, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { TakeoffHeader } from '../../shared/components/takeoff-header/takeoff-header';
import {
  REPORT_COMPANIES,
  REPORT_PROJECT,
  REPORT_SECTIONS,
  ReportFormat,
} from '../../shared/data/mock-report-data';
import { ExportPanel } from '../export-panel/export-panel';
import { ReportPreview } from '../report-preview/report-preview';

@Component({
  imports: [TakeoffHeader, ExportPanel, ReportPreview],
  selector: 'app-report-page',
  styleUrl: './report-page.scss',
  templateUrl: './report-page.html',
})
export class ReportPage {
  private router = inject(Router);
  private finishTimer?: ReturnType<typeof setTimeout>;

  readonly sections = REPORT_SECTIONS;
  readonly companies = REPORT_COMPANIES;
  readonly project = REPORT_PROJECT;

  selectedSections = signal<string[]>([]);
  company = signal(REPORT_COMPANIES[0]);
  format = signal<ReportFormat>('pdf');
  loading = signal(true);
  saved = signal(false);
  finished = signal(false);

  constructor() {
    // مؤقتاً: الداتا بتحمّل ثانية ونص، وبعدين هتيجي من الـ API
    const loadTimer = setTimeout(() => this.loading.set(false), 1500);

    inject(DestroyRef).onDestroy(() => {
      clearTimeout(loadTimer);
      clearTimeout(this.finishTimer);
    });

    // أي تغيير في الأقسام أو الشركة أو الصيغة بيشيل رسالة "File is saved"
    effect(() => {
      this.selectedSections();
      this.company();
      this.format();

      untracked(() => {
        clearTimeout(this.finishTimer);
        this.saved.set(false);
      });
    });
  }

  exportReport(): void {
    if (this.format() === 'pdf') {
      window.print();
    }

    this.saved.set(true);

    // بعد ثانيتين البانل يختفي وتظهر الورقة لوحدها
    clearTimeout(this.finishTimer);
    this.finishTimer = setTimeout(() => this.finished.set(true), 2000);
  }

  editReport(): void {
    this.finished.set(false);
    this.saved.set(false);
  }

  goToOverview(): void {
    this.router.navigate(['/project', 'overview']);
  }

  goToTracking(): void {
    this.router.navigate(['/project', 'tracking']);
  }
}