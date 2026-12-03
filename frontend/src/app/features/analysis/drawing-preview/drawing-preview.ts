import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-drawing-preview',
  styleUrl: './drawing-preview.scss',
  templateUrl: './drawing-preview.html',
})
export class DrawingPreview {
  progress = input(0);
  imageSrc = input.required<string>();

  readonly radius = 330;
  readonly circumference = 2 * Math.PI * this.radius;

  dashOffset = computed(
    () => this.circumference * (1 - this.progress() / 100),
  );
}