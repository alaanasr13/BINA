import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthLayout } from '../../shared/components/auth-layout/auth-layout';
import { AuthFormField } from '../../shared/components/auth-form-field/auth-form-field';

// Needs something@something.something (Angular's Validators.email accepts "sara@company")
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-forgot-password',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AuthLayout,
    AuthFormField,
  ],
  templateUrl: './forget-password.html',
  styleUrl: './forget-password.scss',
})
export class ForgetPassword {

  private fb = inject(FormBuilder);
  private router = inject(Router);

  // Forgot password form
  forgotForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.pattern(EMAIL_PATTERN)]],
  });

  // True while the request is running
  isSubmitting = signal(false);

  // Error text of the email field (empty = no error)
  get emailError(): string {
    const control = this.forgotForm.controls.email;

    return control.touched && control.invalid
      ? 'Enter a valid email, like name@company.com.'
      : '';
  }

  // Send verification code button
  onSubmit(): void {

    if (this.isSubmitting()) {
      return;
    }

    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    const { email } = this.forgotForm.getRawValue();

    // Temporary: simulates the request.
    // Replace it with the real API call later.
    setTimeout(() => {
      this.isSubmitting.set(false);

      // Change this path to the route of your recovery verification page
      this.router.navigate(['/recovery-verification'], {
        queryParams: { email: email.trim() },
      });
    }, 1500);

  }

}