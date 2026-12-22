// Maps Firebase error codes to friendly messages. Returns '' for harmless cancellations.
export function authErrorMessage(err) {
  switch (err?.code) {
    case 'auth/email-already-in-use': return 'An account with this email already exists. Try logging in instead.';
    case 'auth/invalid-email': return 'Please enter a valid email address.';
    case 'auth/weak-password': return 'Password is too weak. Use at least 8 characters with letters and numbers.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password': return 'Incorrect email or password.';
    case 'auth/user-disabled': return 'This account has been disabled. Please contact support.';
    case 'auth/too-many-requests': return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed': return 'Network problem. Check your connection and try again.';
    case 'auth/popup-blocked': return 'Your browser blocked the Google sign-in window. Allow pop-ups and try again.';
    case 'auth/account-exists-with-different-credential': return 'This email is already registered with a different sign-in method.';

    // Phone / OTP
    case 'auth/invalid-phone-number': return 'Enter a valid mobile number.';
    case 'auth/invalid-verification-code': return 'That code is incorrect. Please check it and try again.';
    case 'auth/code-expired': return 'This code has expired. Please request a new one.';
    case 'auth/missing-code': return 'Enter the 6-digit code.';
    case 'auth/quota-exceeded': return 'SMS limit reached right now. Please try again later or use another login method.';
    case 'auth/captcha-check-failed':
    case 'auth/invalid-app-credential': return 'Security check failed. Refresh the page and try again.';
    case 'auth/credential-already-in-use': return 'This phone number is already linked to another account. Log in with that number instead.';
    case 'auth/provider-already-linked': return 'A phone number is already linked to this account.';
    case 'auth/requires-recent-login': return 'For your security, please log out, log in again and retry.';
    case 'auth/operation-not-allowed': return 'Phone login is not enabled yet. Please use another method.';
    case 'auth/billing-not-enabled': return 'Phone login is temporarily unavailable. Please use email or Google.';
    case 'auth/internal-error': return 'Phone login is temporarily unavailable. Please try again shortly.';

    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request': return '';
    default: return 'Something went wrong. Please try again.';
  }
}