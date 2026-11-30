
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatusCard } from '../../shared/components/status-card/status-card';

@Component({
  selector: 'app-payment-success',
  standalone: true,
  imports: [
    PageHeader,
    StatusCard
  ],
  templateUrl: './payment-success.html',
  styleUrl: './payment-success.scss',
})
export class PaymentSuccess {

  private router = inject(Router);


  // Payment Details
  // Placeholder data until backend integration

  planLabel = 'Professional · Monthly';
  amountPaid = 'EGP 000';
  receiptEmail = 'm.ashraf@nile-eng.com';


  // Continue
  // Navigate to the main dashboard

  onContinue(): void {
    this.router.navigate(['/dashboard']);
  }
}
