import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { RegistrationLayout } from '../../shared/components/registration-layout/registration-layout';
import { FormField } from '../../shared/components/form-field/form-field';

@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    RegistrationLayout,
    FormField,
  ],
  selector: 'app-individual-details',
  styleUrl: './individual-details.scss',
  templateUrl: './individual-details.html',
})
export class IndividualDetails {

  private formBuilder = inject(FormBuilder);
  private router = inject(Router);

  // Form fields, all required
  detailsForm = this.formBuilder.nonNullable.group({
    specialty: ['', Validators.required],
    jobTitle: ['', Validators.required],
    country: ['', Validators.required],
  });

  // Continue button: validate first, then go to the plans page
  continueToPlans(): void {
    if (this.detailsForm.invalid) {
      this.detailsForm.markAllAsTouched();
      return;
    }

    // Save the details here later (service or API)
    // Change this path to the route of your individual plans page
    this.router.navigate(['/individual-plans']);
  }

}