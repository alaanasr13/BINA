import { Component, computed, input, output } from '@angular/core';
import {
  REPORT_BOQ,
  REPORT_SECTIONS,
  REPORT_SUMMARY,
  ReportProject,
} from '../../shared/data/mock-report-data';
import { BoqSection } from './boq-section/boq-section';
import { SummarySection } from './summary-section/summary-section';

// الأقسام اللي اتعمل لها تصميم (ضيفي هنا كل قسم جديد بعد ما نبنيه)
const SUPPORTED = ['summary', 'boq'];

@Component({
  imports: [SummarySection, BoqSection],
  selector: 'app-report-preview',
  styleUrl: './report-preview.scss',
  templateUrl: './report-preview.html',
})
export class ReportPreview {
  loading = input(false);
  finished = input(false);
  project = input.required<ReportProject>();
  selected = input<string[]>([]);

  edit = output<void>();

  readonly summary = REPORT_SUMMARY;
  readonly boqRows = REPORT_BOQ;

  // الأقسام المتعلّمة بترتيبها الثابت، والترقيم بيتحسب من ترتيب ظهورها
  visibleSections = computed(() =>
    REPORT_SECTIONS.map((section) => section.id).filter(
      (id) => SUPPORTED.includes(id) && this.selected().includes(id),
    ),
  );
}