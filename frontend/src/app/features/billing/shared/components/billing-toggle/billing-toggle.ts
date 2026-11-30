import { Component, EventEmitter, Input, Output } from '@angular/core';

export type BillingCycle = 'monthly' | 'annual';

@Component({
  selector: 'app-billing-toggle',
  standalone: true,
  imports: [],
  templateUrl: './billing-toggle.html',
  styleUrl: './billing-toggle.scss',
})
export class BillingToggle {

  // The selected option (comes from the page)
  @Input() cycle: BillingCycle = 'monthly';

  // Fires when the user clicks Monthly or Annual
  @Output() cycleChange = new EventEmitter<BillingCycle>();
}