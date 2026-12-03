// Mock sign in results used until the real API is ready.

export type SignInResult =
  | 'success'
  | 'connection-error'
  | 'incorrect-credentials'
  | 'email-not-verified';

// The only account that signs in successfully
export const MOCK_SIGN_IN_ACCOUNT = {
  email: 'sara@company.com',
  password: 'Password123',
};

// Special emails to test the error states
export const MOCK_OFFLINE_EMAIL = 'offline@company.com';
export const MOCK_UNVERIFIED_EMAIL = 'unverified@company.com';

export function mockSignIn(email: string, password: string): SignInResult {
  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedEmail === MOCK_OFFLINE_EMAIL) {
    return 'connection-error';
  }

  if (normalizedEmail === MOCK_UNVERIFIED_EMAIL) {
    return 'email-not-verified';
  }

  if (
    normalizedEmail === MOCK_SIGN_IN_ACCOUNT.email &&
    password === MOCK_SIGN_IN_ACCOUNT.password
  ) {
    return 'success';
  }

  return 'incorrect-credentials';
}


// Google account used by the mock Google sign in (it already has a BINA account)
export const MOCK_GOOGLE_ACCOUNT = {
  email: 'sara@company.com',
};


// Emails that already have a BINA account (used by create account)
export const MOCK_REGISTERED_EMAILS = ['sara@company.com'];

export function isEmailRegistered(email: string): boolean {
  return MOCK_REGISTERED_EMAILS.includes(email.trim().toLowerCase());
}


// Mock email verification codes used until the real API is ready.

export type VerifyCodeResult = 'success' | 'incorrect' | 'expired';

export const MOCK_VALID_CODE = '123456';
export const MOCK_EXPIRED_CODE = '000000';

export function mockVerifyEmailCode(code: string): VerifyCodeResult {
  if (code === MOCK_VALID_CODE) {
    return 'success';
  }

  if (code === MOCK_EXPIRED_CODE) {
    return 'expired';
  }

  return 'incorrect';
}