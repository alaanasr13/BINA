import { Component, computed, input } from '@angular/core';
import { PreprocessingStep } from '../preprocessing-step/preprocessing-step';

@Component({
  imports: [PreprocessingStep],
  selector: 'app-preprocessing-card',
  styleUrl: './preprocessing-card.scss',
  templateUrl: './preprocessing-card.html',
})
export class PreprocessingCard {
  completedSteps = input(0);
  project = input('Villa_Rushday.pdf');
  filesCount = input(13);
  resolution = input('300 DPI');

  isCompleted = computed(() => this.completedSteps() >= 6);
}