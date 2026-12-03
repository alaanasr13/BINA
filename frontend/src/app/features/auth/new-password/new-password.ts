import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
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

@Component({
  selector: 'app-new-pass',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AuthLayout,
    AuthFormField,
  ],
  templateUrl: './new-password.html',
  styleUrl: './new-password.scss',
})
export class NewPassword {

  private fb = inject(FormBuilder);
  private router = inject(Router);

  // Reset password form
  resetForm = this.fb.nonNullable.group(
    {
      password: ['', [Validators.required, strongPassword]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordsMatch },
  );

  // True while the request is running
  isSubmitting = signal(false);

  // Current password value, used by the strength rules
  private passwordValue = toSignal(
    this.resetForm.controls.password.valueChanges,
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

  // Error text of the new password field (empty = no error)
  get passwordError(): string {
    const control = this.resetForm.controls.password;

    return control.touched && control.invalid
      ? 'Use 8+ characters, one letter and one number.'
      : '';
  }

  // Error text of the confirm password field (empty = no error)
  get confirmError(): string {
    const control = this.resetForm.controls.confirmPassword;

    if (!control.touched) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Confirm your new password.';
    }

    return this.resetForm.hasError('passwordMismatch')
      ? "Passwords don't match. Re-enter the same new password in both fields."
      : '';
  }

  // Reset password button
  onSubmit(): void {

    if (this.isSubmitting()) {
      return;
    }

    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    // Temporary: simulates the request.
    // Replace it with the real API call later.
    setTimeout(() => {
      this.isSubmitting.set(false);

      // Change this path to the route of your pass-updated page
      this.router.navigate(['/pass-updated']);
    }, 1500);

  }

}