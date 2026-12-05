import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { ReportBoqRow } from '../../../shared/data/mock-report-data';

@Component({
  imports: [DecimalPipe],
  selector: 'app-boq-section',
  styleUrl: './boq-section.scss',
  templateUrl: './boq-section.html',
})
export class BoqSection {
  number = input.required<number>();
  rows = input.required<ReportBoqRow[]>();
}