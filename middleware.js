import { NextResponse } from 'next/server';

// Session cookie name. Kept as a literal (not imported from lib/auth) so this
// edge-runtime file doesn't pull node:crypto into its bundle. Must match
// COOKIE_NAME in lib/auth.js.
const COOKIE_NAME = 'sov';

// Paths reachable without a session cookie.
const PUBLIC_PATHS = new Set(['/login.html', '/api/login', '/api/logout']);

// Fast shell gate: presence check only. Real HMAC verification happens in
// /api/state. Anything not public and without the cookie -> /login.html.
export function middleware(request) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  if (request.cookies.has(COOKIE_NAME)) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = '/login.html';
  url.search = '';
  return NextResponse.redirect(url);
}

// Run on everything except Next internals and the favicon. This intentionally
// includes "/" and "/index.html" so the dashboard shell is gated.
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
