import crypto from 'node:crypto';

// Name of the signed session cookie.
export const COOKIE_NAME = 'sov';

// Cookie attributes shared by login (set) and logout (clear).
// secure:true is fine on localhost — browsers treat localhost as a secure
// context and still accept the cookie over http there.
export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: '/',
  maxAge: 60 * 60 * 24 * 365, // 1 year
};

// HMAC-SHA256(AUTH_SECRET, APP_EMAIL.toLowerCase()) as a hex string.
// This is the exact value the `sov` cookie should hold when signed in.
export function expectedToken() {
  const email = (process.env.APP_EMAIL || '').toLowerCase();
  const secret = process.env.AUTH_SECRET || '';
  return crypto.createHmac('sha256', secret).update(email).digest('hex');
}

// Constant-time comparison of a candidate cookie value against the expected
// token. Returns false for missing/length-mismatched values without leaking
// timing information.
export function isValidToken(candidate) {
  if (typeof candidate !== 'string' || candidate.length === 0) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expectedToken());
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
