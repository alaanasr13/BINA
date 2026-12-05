import { Component, input } from '@angular/core';
import { ReportStat } from '../../../shared/data/mock-report-data';

@Component({
  selector: 'app-summary-section',
  styleUrl: './summary-section.scss',
  templateUrl: './summary-section.html',
})
export class SummarySection {
  number = input.required<number>();
  stats = input.required<ReportStat[]>();
}