import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-plan-card',
  standalone: true,
  imports: [],
  templateUrl: './plan-card.html',
  styleUrl: './plan-card.scss',
})
export class PlanCard {

  // Plan name
  @Input({ required: true }) name!: string;

  // Plan description
  @Input() description = '';

  // Plan price
  @Input({ required: true }) price!: string;

  // Price period (example: / month)
  @Input() period = '';

  // List of plan features
  @Input() features: string[] = [];

  // Button text
  @Input({ required: true }) buttonText!: string;

  // Indicates whether this plan is selected
  @Input() selected = false;

  // Fires when the user clicks the plan button
  @Output() choose = new EventEmitter<void>();

}