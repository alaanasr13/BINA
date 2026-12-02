import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-registration-layout',
  styleUrl: './registration-layout.scss',
  templateUrl: './registration-layout.html',
})
export class RegistrationLayout {

  // Small uppercase label above the title (optional)
  @Input() eyebrow = '';

  // Main title of the card
  @Input({ required: true }) title = '';

  // Short description under the title (optional)
  @Input() subtitle = '';

}