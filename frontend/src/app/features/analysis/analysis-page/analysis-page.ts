import { Component, OnDestroy, computed, signal } from '@angular/core';
import { DrawingPreview } from '../drawing-preview/drawing-preview';
import { PreprocessingCard } from '../preprocessing-card/preprocessing-card';

@Component({
  imports: [DrawingPreview, PreprocessingCard],
  selector: 'app-analysis-page',
  styleUrl: './analysis-page.scss',
  templateUrl: './analysis-page.html',
})
export class AnalysisPage implements OnDestroy {
  private readonly totalSteps = 6;

  completedSteps = signal(0);

  progress = computed(() => (this.completedSteps() / this.totalSteps) * 100);

  // محاكاة مؤقتة لحد ما نربط الـ API الحقيقي
  private timer = setInterval(() => {
    this.completedSteps.update((count) => Math.min(count + 1, this.totalSteps));

    if (this.completedSteps() === this.totalSteps) {
      clearInterval(this.timer);
    }
  }, 1500);

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }
}