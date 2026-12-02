
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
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
  selector: 'app-organization-details',
  styleUrl: './organization-details.scss',
  templateUrl: './organization-details.html',
})
export class OrganizationDetails {

  private formBuilder = inject(FormBuilder);
  private router = inject(Router);

  // Organization details form
  organizationForm = this.formBuilder.nonNullable.group({
    organizationName: ['', Validators.required],

    organizationType: ['', Validators.required],

    companySize: ['', Validators.required],

    businessEmail: ['', [
      Validators.required,
      Validators.email,
    ]],
  });

  // Validate the form, then navigate to Organization Plans
  continueToPlans(): void {

    if (this.organizationForm.invalid) {
      this.organizationForm.markAllAsTouched();
      return;
    }

    // Save organization details here later (service or API)
    this.router.navigate(['/organization-plans']);
  }

}
