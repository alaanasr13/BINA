import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthLayout } from '../../shared/components/auth-layout/auth-layout';
import { AuthFormField } from '../../shared/components/auth-form-field/auth-form-field';
import {
  MOCK_SIGN_IN_ACCOUNT,
  isEmailRegistered,
} from '../../shared/data/mock-auth';

// Needs something@something.something (Angular's Validators.email accepts "sara@company")
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-change-email',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AuthLayout,
    AuthFormField,
  ],
  templateUrl: './change-email.html',
  styleUrl: './change-email.scss',
})
export class ChangeEmail {

  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Email that received the first code (sent by verify-email in ?email=...)
  // The fallback is only for testing the page directly.
  currentEmail = this.route.snapshot.queryParamMap.get('email') ?? MOCK_SIGN_IN_ACCOUNT.email;

  // New email must be different from the current one
  private differentEmail = (control: AbstractControl): ValidationErrors | null => {
    const value: string = (control.value ?? '').trim().toLowerCase();

    return value && value === this.currentEmail.toLowerCase()
      ? { sameEmail: true }
      : null;
  };

  // Change email form
  changeForm = this.fb.nonNullable.group({
    newEmail: ['', [
      Validators.required,
      Validators.pattern(EMAIL_PATTERN),
      this.differentEmail,
    ]],
  });

  // True while the request is running
  isSubmitting = signal(false);

  // True when the new email already has an account
  emailTaken = signal(false);

  constructor() {
    // Remove the "already registered" state when the email changes
    this.changeForm.controls.newEmail.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.emailTaken.set(false));
  }

  // Error text of the new email field (empty = no error)
  get newEmailError(): string {
    if (this.emailTaken()) {
      return 'This email is already registered. Use a different email.';
    }

    const control = this.changeForm.controls.newEmail;

    if (!control.touched) {
      return '';
    }

    if (control.hasError('sameEmail')) {
      return 'This is already your current email. Enter a different one.';
    }

    return control.invalid ? 'Enter a valid email, like name@company.com.' : '';
  }

  // Send new code button
  onSubmit(): void {

    if (this.isSubmitting()) {
      return;
    }

    if (this.changeForm.invalid) {
      this.changeForm.markAllAsTouched();
      return;
    }

    this.emailTaken.set(false);
    this.isSubmitting.set(true);

    const { newEmail } = this.changeForm.getRawValue();

    // Temporary: simulates the request with mock data (see mock-auth.ts).
    // Replace it with the real API call later.
    setTimeout(() => {
      this.isSubmitting.set(false);

      if (isEmailRegistered(newEmail)) {
        this.emailTaken.set(true);
        return;
      }

      // Back to the verify page with the new email
      this.router.navigate(['/verify-email'], {
        queryParams: { email: newEmail.trim() },
      });
    }, 1500);

  }

}