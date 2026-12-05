import { Component, input, output } from '@angular/core';
import type { CalculationTrace } from '../../shared/data/mock-trace-data';

@Component({
  selector: 'app-calculation-trace',
  host: { '(document:keydown.escape)': 'closed.emit()' },
  styleUrl: './calculation-trace.scss',
  templateUrl: './calculation-trace.html',
})
export class CalculationTracePanel {
  trace = input.required<CalculationTrace>();
  closed = output<void>();
}