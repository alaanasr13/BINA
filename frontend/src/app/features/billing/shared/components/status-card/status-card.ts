
import { Component, Input } from '@angular/core';

export type PaymentStatus = 'processing' | 'success' | 'failed';

@Component({
  selector: 'app-status-card',
  standalone: true,
  imports: [],
  templateUrl: './status-card.html',
  styleUrl: './status-card.scss',
})
export class StatusCard {

  // Decides the icon and its color
  @Input({ required: true }) status!: PaymentStatus;

  // Card title
  @Input({ required: true }) heading!: string;

  // Text under the title
  @Input() description = '';

  // Optional live announcement setting
  @Input() ariaLive = '';
}
