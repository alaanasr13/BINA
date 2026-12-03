import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthLayout } from '../../shared/components/auth-layout/auth-layout';
import { AuthFormField } from '../../shared/components/auth-form-field/auth-form-field';
import { MOCK_GOOGLE_ACCOUNT, mockSignIn } from '../../shared/data/mock-auth';

// Screens of the page
type SignInView = 'default' | 'google-redirecting' | 'google-link';

// Error states shown above the form
type SignInError =
  | 'connection-error'
  | 'incorrect-credentials'
  | 'email-not-verified'
  | 'google-cancelled';

// Content of the alert box above the form
interface SignInAlert {
  tone: 'error' | 'info';
  title: string;
  text: string;
}

@Component({
  selector: 'app-sign-in',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AuthLayout,
    AuthFormField,
  ],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.scss',
})
export class SignIn {

  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  // Sign In Form
  signInForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],

    password: ['', [
      Validators.required,
      Validators.minLength(8),
    ]],

    rememberMe: [false],
  });

  // Current screen (normal, redirecting to Google, or link Google account)
  view = signal<SignInView>('default');

  // True while a request is running
  isSubmitting = signal(false);

  // Current error state (null when there is no error)
  error = signal<SignInError | null>(null);

  // Email shown in the "not verified" message
  unverifiedEmail = signal('');

  // Email of the Google account that needs to be linked
  googleEmail = signal('');

  // Timer of the simulated Google redirect
  private googleTimer?: ReturnType<typeof setTimeout>;

  // Alert box content for the current state
  alertMessage = computed<SignInAlert | null>(() => {
    switch (this.error()) {
      case 'connection-error':
        return {
          tone: 'error',
          title: "We couldn't connect",
          text: 'Your details are still here. Check your connection and try again.',
        };

      case 'incorrect-credentials':
        return {
          tone: 'error',
          title: 'Email or password is incorrect',
          text: 'Check your details and try again. You can also reset your password.',
        };

      case 'email-not-verified':
        return {
          tone: 'info',
          title: "Your email isn't verified yet",
          text: `Verify ${this.unverifiedEmail()} to access your workspace.`,
        };

      case 'google-cancelled':
        return {
          tone: 'info',
          title: "Google sign-in wasn't completed",
          text: 'Sign-in was cancelled or the connection failed. No changes were made. Try Google again or sign in with your email.',
        };

      default:
        // No error: show the link message when linking a Google account
        if (this.view() === 'google-link') {
          return {
            tone: 'info',
            title: 'Sign in to link Google',
            text: `${this.googleEmail()} already has a BINA account. Sign in to that account to securely link Google. No duplicate account will be created.`,
          };
        }

        return null;
    }
  });

  // Text of the main button for the current state
  submitLabel = computed(() => {
    if (this.isSubmitting()) {
      return 'Signing in...';
    }

    switch (this.error()) {
      case 'connection-error':
        return 'Try again';
      case 'email-not-verified':
        return 'Resend verification';
      default:
        return this.view() === 'google-link' ? 'Sign in and link Google' : 'Sign in';
    }
  });

  constructor() {

    // Remove the red borders as soon as the user edits the fields
    this.signInForm.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        if (this.error() === 'incorrect-credentials') {
          this.error.set(null);
        }
      });

    // Stop the simulated redirect if the page is closed
    this.destroyRef.onDestroy(() => clearTimeout(this.googleTimer));

  }

  // Error text of the email field
  get emailError(): string {
    const control = this.signInForm.controls.email;

    return control.touched && control.invalid
      ? 'Please enter a valid email address.'
      : '';
  }

  
  // Error text of the password field
  get passwordError(): string {
    const control = this.signInForm.controls.password;

    if (!control.touched) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Password is required.';
    }

    if (control.hasError('minlength')) {
      return 'Password must be at least 8 characters.';
    }

    return '';
  }

  // Submit Sign In Form
  onSubmit(): void {

    // Ignore extra submits while a request is running
    if (this.isSubmitting()) {
      return;
    }

    // In the "not verified" state the main button resends the verification email
    if (this.error() === 'email-not-verified') {
      this.resendVerification();
      return;
    }

    if (this.signInForm.invalid) {
      this.signInForm.markAllAsTouched();
      return;
    }

    this.error.set(null);
    this.isSubmitting.set(true);

    const { email, password } = this.signInForm.getRawValue();

    // Temporary: simulates the request with mock data (see mock-auth.ts).
    // Replace it with the real API call later.
    setTimeout(() => {
      const result = mockSignIn(email, password);

      this.isSubmitting.set(false);

      if (result === 'success') {
        console.log('Sign In Data:', {
          ...this.signInForm.value,
          linkGoogle: this.view() === 'google-link',
        });
        // Navigate to the dashboard here later
        return;
      }

      if (result === 'email-not-verified') {
        this.unverifiedEmail.set(email.trim());
      }

      this.error.set(result);
    }, 2000);

  }

  // Resend the verification email
  resendVerification(): void {
    this.isSubmitting.set(true);

    // Temporary: call the real API later
    setTimeout(() => {
      console.log('Verification email sent to:', this.unverifiedEmail());
      this.isSubmitting.set(false);
    }, 1500);
  }

  // "Back to sign in" link in the "not verified" state
  backToSignIn(): void {
    this.error.set(null);
  }

  // Continue with Google: show the redirect screen
  signInWithGoogle(): void {
    if (this.isSubmitting()) {
      return;
    }

    this.error.set(null);
    this.view.set('google-redirecting');

    // Temporary: simulates the redirect and the "account already exists" result.
    // Replace it with the real Google redirect later.
    this.googleTimer = setTimeout(() => {
      this.googleEmail.set(MOCK_GOOGLE_ACCOUNT.email);
      this.signInForm.reset({
        email: MOCK_GOOGLE_ACCOUNT.email,
        password: '',
        rememberMe: false,
      });
      this.view.set('google-link');
    }, 3000);
  }

  // "Cancel and return" on the redirect screen
  cancelGoogleRedirect(): void {
    clearTimeout(this.googleTimer);
    this.view.set('default');
    this.error.set('google-cancelled');
  }

}