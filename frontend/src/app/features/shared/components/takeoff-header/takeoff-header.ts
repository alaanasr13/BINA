import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-takeoff-header',
  styleUrl: './takeoff-header.scss',
  templateUrl: './takeoff-header.html',
})
export class TakeoffHeader {
  title = input.required<string>();
  subtitle = input('');

  secondaryLabel = input.required<string>();
  secondaryIcon = input.required<string>();
  primaryLabel = input.required<string>();
  primaryIcon = input.required<string>();

  secondaryClick = output<void>();
  primaryClick = output<void>();
}