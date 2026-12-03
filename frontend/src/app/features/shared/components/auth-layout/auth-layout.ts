import { Component, DestroyRef, inject, signal } from '@angular/core';

// Time between the slides (5 seconds)
const SLIDE_INTERVAL = 5000;

// Number of slides in the left panel
const SLIDES_COUNT = 3;

@Component({
  selector: 'app-auth-layout',
  imports: [],
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.scss',
})
export class AuthLayout {

  // Index of the slide that is showing now
  activeIndex = signal(0);

  // Holds the running timer so we can stop it later
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.startSlider();

    // Stop the timer when the page is closed
    inject(DestroyRef).onDestroy(() => this.stopSlider());
  }

  // Show the next slide every 5 seconds
  startSlider() {
    // Make sure we never have two timers running together
    this.stopSlider();

    this.timer = setInterval(() => {
      this.activeIndex.update((index) => (index + 1) % SLIDES_COUNT);
    }, SLIDE_INTERVAL);
  }

  // Pause the slider
  stopSlider() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

}