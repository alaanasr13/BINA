import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-dialog',
  host: { '(document:keydown.escape)': 'closed.emit()' },
  styleUrl: './dialog.scss',
  templateUrl: './dialog.html',
})
export class Dialog {
  label = input.required<string>();
  width = input('660px');

  closed = output<void>();
}