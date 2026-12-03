import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthLayout } from '../../shared/components/auth-layout/auth-layout';
import { AuthFormField } from '../../shared/components/auth-form-field/auth-form-field';
import { isEmailRegistered } from '../../shared/data/mock-auth';

// Needs something@something.something (Angular's Validators.email accepts "sara@company")
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Password: 8+ characters, one letter and one number
function strongPassword(control: AbstractControl): ValidationErrors | null {
  const value: string = control.value ?? '';

  return value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value)
    ? null
    : { weakPassword: true };
}

// Password and confirm password must be the same
function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;

  return password === confirmPassword ? null : { passwordMismatch: true };
}

type FieldName =
  | 'fullName'
  | 'email'
  | 'password'
  | 'confirmPassword'
  | 'acceptTerms';

@Component({
  selector: 'app-create-account',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AuthLayout,
    AuthFormField,
  ],
  templateUrl: './create-account.html',
  styleUrl: './create-account.scss',
})
export class CreateAccount {

  private fb = inject(FormBuilder);
  private router = inject(Router);

  // Create account form
  createForm = this.fb.nonNullable.group(
    {
      fullName: ['', [Validators.required, Validators.pattern(/\S/)]],
      email: ['', [Validators.required, Validators.pattern(EMAIL_PATTERN)]],
      password: ['', [Validators.required, strongPassword]],
      confirmPassword: ['', Validators.required],
      acceptTerms: [false, Validators.requiredTrue],
    },
    { validators: passwordsMatch },
  );

  // True while the request is running
  isSubmitting = signal(false);

  // True when the email already has an account
  emailTaken = signal(false);

  // Current password value, used by the strength rules
  private passwordValue = toSignal(
    this.createForm.controls.password.valueChanges,
    { initialValue: '' },
  );

  // Password rules list (met or not)
  passwordRules = computed(() => {
    const value = this.passwordValue();

    return [
      { label: '8+ characters', met: value.length >= 8 },
      { label: 'One letter', met: /[A-Za-z]/.test(value) },
      { label: 'One number', met: /\d/.test(value) },
    ];
  });

  // none: nothing typed yet, weak: some rule is missing, strong: all rules are met
  passwordStrength = computed(() => {
    if (!this.passwordValue()) {
      return 'none';
    }

    return this.passwordRules().every((rule) => rule.met) ? 'strong' : 'weak';
  });

  constructor() {
    // Remove the "email already registered" state when the email changes
    this.createForm.controls.email.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.emailTaken.set(false));
  }

  // Show the error of a field only after the user touched it
  showError(name: FieldName): boolean {
    const control = this.createForm.controls[name];

    if (!control.touched) {
      return false;
    }

    if (name === 'confirmPassword') {
      return control.invalid || this.createForm.hasError('passwordMismatch');
    }

    return control.invalid;
  }

  // Create account button
  onSubmit(): void {

    if (this.isSubmitting()) {
      return;
    }

    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    this.emailTaken.set(false);
    this.isSubmitting.set(true);

    const { email } = this.createForm.getRawValue();

    // Temporary: simulates the request with mock data (see mock-auth.ts).
    // Replace it with the real API call later.
    setTimeout(() => {
      this.isSubmitting.set(false);

      if (isEmailRegistered(email)) {
        this.emailTaken.set(true);
        return;
      }

      // Change this path to the route of your verify email page
      this.router.navigate(['/verify-email'], {
        queryParams: { email: email.trim() },
      });
    }, 1500);

  }

}