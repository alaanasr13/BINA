import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthLayout } from '../../shared/components/auth-layout/auth-layout';
import { MOCK_SIGN_IN_ACCOUNT } from '../../shared/data/mock-auth';

// idle: normal, incorrect: wrong code, expired: the code is no longer valid,
// lockout: too many wrong attempts (temporary lockout)
type RecoveryStatus = 'idle' | 'incorrect' | 'expired' | 'lockout';

// Content of the alert boxes
interface RecoveryAlert {
  title: string;
  text: string;
}

const CODE_LENGTH = 6;

// Seconds before the user can ask for a new code
const RESEND_SECONDS = 60;

// Wrong attempts before the temporary lockout (set it to 3 to test faster)
const MAX_ATTEMPTS = 5;

// Lockout time: 15 minutes
const LOCKOUT_SECONDS = 15 * 60;

// Temporary test codes for this page (until the real API is ready)
const MOCK_CORRECT_CODE = '482196';
const MOCK_EXPIRED_CODE = '000000';

// Any other code is incorrect
function mockVerifyRecoveryCode(code: string): 'success' | 'incorrect' | 'expired' {
  if (code === MOCK_CORRECT_CODE) {
    return 'success';
  }

  return code === MOCK_EXPIRED_CODE ? 'expired' : 'incorrect';
}

// 75 seconds -> "01:15"
function formatTime(totalSeconds: number): string {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');

  return `${minutes}:${seconds}`;
}

@Component({
  selector: 'app-recovery-verification',
  imports: [
    RouterLink,
    AuthLayout,
  ],
  templateUrl: './recovery-verification.html',
  styleUrl: './recovery-verification.scss',
})
export class RecoveryVerification {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  // Email that received the code (sent by forgot-password in ?email=...)
  // The fallback is only for testing the page directly.
  email = this.route.snapshot.queryParamMap.get('email') ?? MOCK_SIGN_IN_ACCOUNT.email;

  // One index per code box
  codeIndexes = Array.from({ length: CODE_LENGTH }, (_, index) => index);

  // The 6 digits typed by the user
  digits = signal<string[]>(Array(CODE_LENGTH).fill(''));

  // Current state of the page
  status = signal<RecoveryStatus>('idle');

  // True while the code is being checked
  isVerifying = signal(false);

  // True after a new code was requested (until the user types again)
  resent = signal(false);

  // Seconds left before a new code can be requested
  secondsLeft = signal(RESEND_SECONDS);

  // Seconds left in the temporary lockout
  lockoutSecondsLeft = signal(0);

  // Number of wrong codes in a row
  private failedAttempts = 0;

  // The code boxes in the template
  private inputs = viewChildren<ElementRef<HTMLInputElement>>('codeInput');

  private countdownTimer?: ReturnType<typeof setInterval>;
  private lockoutTimer?: ReturnType<typeof setInterval>;
  private verifyTimer?: ReturnType<typeof setTimeout>;

  // The full code as text
  code = computed(() => this.digits().join(''));

  isCodeComplete = computed(() => this.code().length === CODE_LENGTH);

  // Countdowns as mm:ss
  countdownText = computed(() => formatTime(this.secondsLeft()));
  lockoutText = computed(() => formatTime(this.lockoutSecondsLeft()));

  // Light alert at the top (new code requested / temporary lockout)
  infoAlert = computed<RecoveryAlert | null>(() => {
    if (this.status() === 'lockout') {
      return {
        title: 'Check your inbox',
        text: "If an account exists for this email, we've sent a verification code.",
      };
    }

    if (this.resent()) {
      return {
        title: 'New code requested',
        text: "If an account exists for this email, we've sent a verification code.",
      };
    }

    return null;
  });

  // Red alert under the code boxes
  alertMessage = computed<RecoveryAlert | null>(() => {
    switch (this.status()) {
      case 'incorrect':
        return {
          title: 'That code is incorrect',
          text: 'Check the 6 digits and try again. Use the most recent code.',
        };

      case 'expired':
        return {
          title: 'This code has expired',
          text: 'Send a new code, then enter the latest 6 digits to continue.',
        };

      case 'lockout':
        return {
          title: 'Too many attempts',
          text: `For your security, verification is paused for 15 minutes. Try again in ${this.lockoutText()}. You can request a new code when the wait ends.`,
        };

      default:
        return null;
    }
  });

  // Text of the main button for the current state
  submitLabel = computed(() => {
    if (this.isVerifying()) {
      return 'Verifying...';
    }

    switch (this.status()) {
      case 'incorrect':
        return 'Try again';
      case 'expired':
        return 'Send a new code';
      case 'lockout':
        return `Try again in ${this.lockoutText()}`;
      default:
        return 'Verify & continue';
    }
  });

  // The main button is disabled until the 6 digits are typed (and during the lockout)
  isSubmitDisabled = computed(
    () =>
      this.isVerifying() ||
      this.status() === 'lockout' ||
      (this.status() === 'idle' && !this.isCodeComplete()),
  );

  constructor() {
    this.startCountdown();

    // Focus the first box when the page opens
    afterNextRender(() => this.focusInput(0));

    this.destroyRef.onDestroy(() => {
      clearInterval(this.countdownTimer);
      clearInterval(this.lockoutTimer);
      clearTimeout(this.verifyTimer);
    });
  }

  // A digit was typed in a box
  onDigitInput(index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const digit = input.value.replace(/\D/g, '').slice(-1);

    input.value = digit;
    this.setDigit(index, digit);

    if (digit && index < CODE_LENGTH - 1) {
      this.focusInput(index + 1);
    }
  }

  // Backspace and arrow keys move between the boxes
  onKeydown(index: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace' && !this.digits()[index] && index > 0) {
      event.preventDefault();
      this.setDigit(index - 1, '');
      this.focusInput(index - 1);
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      this.focusInput(index - 1);
    }

    if (event.key === 'ArrowRight' && index < CODE_LENGTH - 1) {
      event.preventDefault();
      this.focusInput(index + 1);
    }
  }

  // Paste a full code into the boxes
  onPaste(event: ClipboardEvent): void {
    event.preventDefault();

    if (this.status() === 'lockout') {
      return;
    }

    const pasted = (event.clipboardData?.getData('text') ?? '')
      .replace(/\D/g, '')
      .slice(0, CODE_LENGTH);

    if (!pasted) {
      return;
    }

    const next = Array(CODE_LENGTH).fill('');
    pasted.split('').forEach((digit, index) => (next[index] = digit));

    this.digits.set(next);
    this.status.set('idle');
    this.resent.set(false);
    this.focusInput(Math.min(pasted.length, CODE_LENGTH - 1));
  }

  // Main button: verify, try again, or send a new code (depends on the state)
  onSubmit(): void {

    if (this.isVerifying() || this.status() === 'lockout') {
      return;
    }

    if (this.status() === 'incorrect') {
      this.resetCode();
      return;
    }

    if (this.status() === 'expired') {
      this.resendCode();
      return;
    }

    if (!this.isCodeComplete()) {
      return;
    }

    this.isVerifying.set(true);

    // Temporary: simulates the request with test codes (see mockVerifyRecoveryCode).
    // Replace it with the real API call later.
    this.verifyTimer = setTimeout(() => {
      const result = mockVerifyRecoveryCode(this.code());

      this.isVerifying.set(false);

      if (result === 'success') {
        clearInterval(this.countdownTimer);

        // Change this path to the route of your new-pass page
        this.router.navigate(['/new-pass'], {
          queryParams: { email: this.email },
        });
        return;
      }

      // Too many wrong codes: start the temporary lockout
      if (result === 'incorrect') {
        this.failedAttempts += 1;

        if (this.failedAttempts >= MAX_ATTEMPTS) {
          this.startLockout();
          return;
        }
      }

      this.status.set(result);
    }, 1200);

  }

  // Ask for a new code and restart the countdown
  resendCode(): void {
    this.failedAttempts = 0;
    this.resetCode();
    this.startCountdown();
    this.resent.set(true);

    // Request the new code from the API here later
    console.log('New recovery code requested for:', this.email);
  }

  // Clear the boxes and go back to the normal state
  private resetCode(): void {
    this.digits.set(Array(CODE_LENGTH).fill(''));
    this.status.set('idle');
    this.focusInput(0);
  }

  private setDigit(index: number, value: string): void {
    this.digits.update((digits) =>
      digits.map((digit, i) => (i === index ? value : digit)),
    );

    // Editing the code removes the error state and the "new code" message
    if (this.status() !== 'idle') {
      this.status.set('idle');
    }

    this.resent.set(false);
  }

  private focusInput(index: number): void {
    this.inputs()[index]?.nativeElement.focus();
  }

  private startCountdown(): void {
    clearInterval(this.countdownTimer);
    this.secondsLeft.set(RESEND_SECONDS);

    this.countdownTimer = setInterval(() => {
      this.secondsLeft.update((seconds) => Math.max(0, seconds - 1));

      if (this.secondsLeft() === 0) {
        clearInterval(this.countdownTimer);
      }
    }, 1000);
  }

  // Temporary lockout: the boxes and the button are disabled until the time ends
  private startLockout(): void {
    clearInterval(this.countdownTimer);
    clearInterval(this.lockoutTimer);

    this.secondsLeft.set(0);
    this.resent.set(false);
    this.lockoutSecondsLeft.set(LOCKOUT_SECONDS);
    this.status.set('lockout');

    this.lockoutTimer = setInterval(() => {
      this.lockoutSecondsLeft.update((seconds) => Math.max(0, seconds - 1));

      if (this.lockoutSecondsLeft() === 0) {
        this.endLockout();
      }
    }, 1000);
  }

  private endLockout(): void {
    clearInterval(this.lockoutTimer);
    this.failedAttempts = 0;
    this.resetCode();
  }

}