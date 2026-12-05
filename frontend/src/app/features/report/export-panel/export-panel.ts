import { Component, computed, input, model, output } from '@angular/core';
import { ReportFormat, ReportSection } from '../../shared/data/mock-report-data';

@Component({
  selector: 'app-export-panel',
  styleUrl: './export-panel.scss',
  templateUrl: './export-panel.html',
})
export class ExportPanel {
  sections = input.required<ReportSection[]>();
  companies = input.required<string[]>();

  selected = model<string[]>([]);
  company = model('');
  format = model<ReportFormat>('pdf');

  exportClick = output<void>();

  saved = input(false);

  exportNote = computed(() =>
    this.format() === 'pdf'
      ? 'Opens the print dialog — choose "Save as PDF"'
      : 'Downloads the report as an Excel file',
  );

  onToggle(id: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    this.selected.update((list) =>
      checked ? [...list, id] : list.filter((item) => item !== id),
    );
  }

  onCompany(event: Event): void {
    this.company.set((event.target as HTMLSelectElement).value);
  }
}