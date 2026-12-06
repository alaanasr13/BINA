import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-takeoff-header',
  styleUrl: './takeoff-header.scss',
  templateUrl: './takeoff-header.html',
})
export class TakeoffHeader {
  title = input.required<string>();
  subtitle = input('');
  large = input(false);

  secondaryLabel = input.required<string>();
  secondaryIcon = input('');

  primaryLabel = input('');
  primaryIcon = input('');

  secondaryClick = output<void>();
  primaryClick = output<void>();
}