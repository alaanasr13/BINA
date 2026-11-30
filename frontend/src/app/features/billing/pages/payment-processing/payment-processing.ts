
import { Component } from '@angular/core';

import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatusCard } from '../../shared/components/status-card/status-card';

@Component({
  selector: 'app-payment-processing',
  standalone: true,
  imports: [
    PageHeader,
    StatusCard
  ],
  templateUrl: './payment-processing.html',
  styleUrl: './payment-processing.scss',
})
export class PaymentProcessing {}
