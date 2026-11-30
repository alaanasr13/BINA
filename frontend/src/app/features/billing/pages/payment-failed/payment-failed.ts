
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatusCard } from '../../shared/components/status-card/status-card';

@Component({
  selector: 'app-payment-failed',
  standalone: true,
  imports: [
    PageHeader,
    StatusCard
  ],
  templateUrl: './payment-failed.html',
  styleUrl: './payment-failed.scss',
})
export class PaymentFailed {

  private router = inject(Router);

  // Checkout page from which the payment was started
  private checkoutRoute: string =
    history.state['checkoutRoute'] || '/checkout-subscription';

  // Error Details
  errorTitle = 'Card declined';

  errorMessage =
    'Your bank declined the payment. Contact your bank or use another card.';

  // Return to the original checkout page
  onTryAgain(): void {
    this.router.navigate([this.checkoutRoute]);
  }

  // Return to checkout to update payment details
  onUseAnotherMethod(): void {
    this.router.navigate([this.checkoutRoute]);
  }
}
