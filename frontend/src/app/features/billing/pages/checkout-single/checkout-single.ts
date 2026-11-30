
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { PageHeader } from '../../shared/components/page-header/page-header';
import { FormField } from '../../shared/components/form-field/form-field';

@Component({
  selector: 'app-checkout-single',
  standalone: true,
  imports: [ReactiveFormsModule, PageHeader, FormField],
  templateUrl: './checkout-single.html',
  styleUrl: './checkout-single.scss',
})
export class CheckoutSingle {

  private fb = inject(FormBuilder);
  private router = inject(Router);

  constructor() {

    // Receive selected plan data from Individual Plans
    const state = this.router.getCurrentNavigation()?.extras.state
      ?? history.state;

    const planId = state['planId'];

    // Confirm that the selected plan is a single project
    if (planId === 'single-project') {
      this.planName = 'Single project · Villa 01';
    }
  }

  // Order Summary
  // Prices are placeholders until pricing is finalized

  planName = 'Single project · Villa 01';
  planPrice = 'EGP 000';
  billingLabel = 'One-time payment';
  vatLabel = 'VAT (14%)';
  vatAmount = 'EGP 00';
  total = 'EGP 000';

  // Checkout Form
  checkoutForm = this.fb.group({
    project: ['', Validators.required],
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
        checkoutRoute: '/checkout-single'
      }
    });
  }
}
