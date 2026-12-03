import { Component, computed, output, signal } from '@angular/core';
import { QuestionCard } from '../question-card/question-card';

@Component({
  imports: [QuestionCard],
  selector: 'app-ai-questions-panel',
  styleUrl: './ai-questions-panel.scss',
  templateUrl: './ai-questions-panel.html',
})
export class AiQuestionsPanel {
  confirmed = output<void>();

  wallHeight = signal('');
  wallHeightCustom = signal('');

  brickType = signal('');
  brickTypeOther = signal('');

  windowType = signal('');

  canContinue = computed(
    () =>
      this.wallHeight() !== '' &&
      this.brickType() !== '' &&
      this.windowType() !== '',
  );

  onConfirm(): void {
    if (!this.canContinue()) return;

    this.confirmed.emit();
  }
}