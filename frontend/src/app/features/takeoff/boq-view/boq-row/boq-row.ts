import { Component, input, output } from '@angular/core';

export type BoqSource = 'ai-rules' | 'ai';

@Component({
  selector: 'app-boq-row',
  host: {
    role: 'row',
    tabindex: '0',
    '(click)': 'rowSelect.emit()',
    '(keydown.enter)': 'rowSelect.emit()',
  },
  styleUrl: './boq-row.scss',
  templateUrl: './boq-row.html',
})
export class BoqRow {
  number = input<string>();
  item = input.required<string>();
  description = input.required<string>();
  quantity = input.required<string>();
  unit = input.required<string>();
  source = input<BoqSource>('ai-rules');

  rowSelect = output<void>();
}