import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-option-card',
  styleUrl: './option-card.scss',
  templateUrl: './option-card.html',
})
export class OptionCard {

  // Path of the icon image
  @Input({ required: true }) icon = '';

  // Option title
  @Input({ required: true }) title = '';

  // Short description under the title
  @Input({ required: true }) description = '';

  // Route opened when the card is clicked
  @Input({ required: true }) link = '';

}