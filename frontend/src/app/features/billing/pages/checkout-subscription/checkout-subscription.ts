
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { PageHeader } from '../../shared/components/page-header/page-header';
import { FormField } from '../../shared/components/form-field/form-field';

// Available subscription plans
type SubscriptionPlanId = 'starter' | 'professional';

@Component({
  selector: 'app-checkout-subscription',
  standalone: true,
  imports: [ReactiveFormsModule, PageHeader, FormField],
  templateUrl: './checkout-subscription.html',
  styleUrl: './checkout-subscription.scss',
})
export class CheckoutSubscription {

  private fb = inject(FormBuilder);
  private router = inject(Router);

  constructor() {

    // Receive selected plan data from Individual Plans
    const state = this.router.getCurrentNavigation()?.extras.state
      ?? history.state;

    const planId = state['planId'] as SubscriptionPlanId | undefined;
    const billingCycle = state['billingCycle'] as 'monthly' | 'annual' | undefined;

    // Update order summary according to selected plan
    if (planId === 'starter') {
      this.planName = 'Starter plan';
    } else if (planId === 'professional') {
      this.planName = 'Professional plan';
    }

    // Update billing period
    if (billingCycle === 'annual') {
      this.billingLabel = 'Billed annually';
    } else {
      this.billingLabel = 'Billed monthly';
    }
  }

  // Order Summary
  // Prices are placeholders until pricing is finalized

  planName = 'Professional plan';
  planPrice = 'EGP 000';
  billingLabel = 'Billed monthly';
  vatLabel = 'VAT (14%)';
  vatAmount = 'EGP 00';
  total = 'EGP 000';

  // Checkout Form
  checkoutForm = this.fb.group({
    companyName: ['', Validators.required],
    taxId: ['', Validators.required],
    country: ['', Validators.required],
    address: ['', Validators.required],
    cardNumber: ['', Validators.required],
    expiry: ['', Validators.required],
    cvc: ['', Validators.required],
    cardName: ['', Validators.required],
  });

  // Pay Now
  // Temporary behavior until payment integration

  onPay(): void {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    this.router.navigate(['/payment-processing'], {
      state: {
        checkoutRoute: '/checkout-subscription'
      }
    });
  }
}
