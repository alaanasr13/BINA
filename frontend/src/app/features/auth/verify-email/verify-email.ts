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
import {
  MOCK_SIGN_IN_ACCOUNT,
  mockVerifyEmailCode,
} from '../../shared/data/mock-auth';

// idle: normal, incorrect: wrong code, expired: the code is no longer valid
type VerifyStatus = 'idle' | 'incorrect' | 'expired';

// Content of the alert box under the code boxes
interface VerifyAlert {
  title: string;
  text: string;
}

const CODE_LENGTH = 6;

// Seconds before the user can ask for a new code
const RESEND_SECONDS = 60;

@Component({
  selector: 'app-verify-email',
  imports: [
    RouterLink,
    AuthLayout,
  ],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  // Email that received the code (sent by create-account in ?email=...)
  // The fallback is only for testing the page directly.
  email = this.route.snapshot.queryParamMap.get('email') ?? MOCK_SIGN_IN_ACCOUNT.email;

  // One index per code box
  codeIndexes = Array.from({ length: CODE_LENGTH }, (_, index) => index);

  // The 6 digits typed by the user
  digits = signal<string[]>(Array(CODE_LENGTH).fill(''));

  // Current state of the page
  status = signal<VerifyStatus>('idle');

  // True while the code is being checked
  isVerifying = signal(false);

  // True after the code is verified (shows the success screen)
  isVerified = signal(false);

  // Seconds left before a new code can be requested
  secondsLeft = signal(RESEND_SECONDS);

  // The code boxes in the template
  private inputs = viewChildren<ElementRef<HTMLInputElement>>('codeInput');

  private countdownTimer?: ReturnType<typeof setInterval>;
  private verifyTimer?: ReturnType<typeof setTimeout>;

  // The full code as text
  code = computed(() => this.digits().join(''));

  isCodeComplete = computed(() => this.code().length === CODE_LENGTH);

  // Countdown as mm:ss
  countdownText = computed(() => {
    const seconds = this.secondsLeft();
    const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
    const rest = String(seconds % 60).padStart(2, '0');

    return `${minutes}:${rest}`;
  });

  // Alert box content for the current state
  alertMessage = computed<VerifyAlert | null>(() => {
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
      default:
        return 'Verify & continue';
    }
  });

  // The main button is disabled until the 6 digits are typed
  isSubmitDisabled = computed(
    () =>
      this.isVerifying() ||
      (this.status() === 'idle' && !this.isCodeComplete()),
  );

  constructor() {
    this.startCountdown();

    // Focus the first box when the page opens
    afterNextRender(() => this.focusInput(0));

    this.destroyRef.onDestroy(() => {
      clearInterval(this.countdownTimer);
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
    this.focusInput(Math.min(pasted.length, CODE_LENGTH - 1));
  }

  // Main button: verify, try again, or send a new code (depends on the state)
  onSubmit(): void {

    if (this.isVerifying()) {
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

    // Temporary: simulates the request with mock data (see mock-auth.ts).
    // Replace it with the real API call later.
    this.verifyTimer = setTimeout(() => {
      const result = mockVerifyEmailCode(this.code());

      this.isVerifying.set(false);

      if (result === 'success') {
        clearInterval(this.countdownTimer);
        this.isVerified.set(true);
        return;
      }

      this.status.set(result);
    }, 1200);

  }

  // Ask for a new code and restart the countdown
  resendCode(): void {
    this.resetCode();
    this.startCountdown();

    // Request the new code from the API here later
    console.log('New code requested for:', this.email);
  }

  // "Choose workspace" button on the success screen
  continueToWorkspace(): void {
    // Change this path to the page after verification
    this.router.navigate(['/register']);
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

    // Editing the code removes the error state
    if (this.status() !== 'idle') {
      this.status.set('idle');
    }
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

}