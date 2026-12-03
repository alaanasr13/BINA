import { Component, input } from '@angular/core';

export type StepStatus = 'done' | 'pending';

@Component({
  selector: 'app-preprocessing-step',
  styleUrl: './preprocessing-step.scss',
  templateUrl: './preprocessing-step.html',
})
export class PreprocessingStep {
  title = input.required<string>();
  description = input.required<string>();
  status = input<StepStatus>('pending');
  isLast = input(false);
}