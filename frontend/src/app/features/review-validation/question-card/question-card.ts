import { Component, input } from '@angular/core';

@Component({
  selector: 'app-question-card',
  styleUrl: './question-card.scss',
  templateUrl: './question-card.html',
})
export class QuestionCard {
  icon = input.required<string>();
  heading = input.required<string>();
  description = input.required<string>();
}