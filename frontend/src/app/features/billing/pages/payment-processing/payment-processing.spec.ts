import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-payment-processing',
  standalone: true,
  imports: [],
  templateUrl: './payment-processing.html',
  styleUrl: './payment-processing.scss',
})
export class PaymentProcessing implements OnInit, OnDestroy {

  private router = inject(Router);
  private timerId?: ReturnType<typeof setTimeout>;

  // Temporary UI behavior until payment integration
  // After a few seconds, go to the success page

  ngOnInit(): void {
    this.timerId = setTimeout(() => {
      this.router.navigate(['/payment-success']);
    }, 3000);
  }

  ngOnDestroy(): void {
    clearTimeout(this.timerId);
  }
}