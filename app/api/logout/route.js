import { NextResponse } from 'next/server';
import { COOKIE_NAME, COOKIE_OPTIONS } from '@/lib/auth';

// POST -> clear the session cookie.
export async function POST() {
  const res = NextResponse.json({ ok: true });
  // Overwrite with an empty, immediately-expired cookie on the same path.
  res.cookies.set(COOKIE_NAME, '', { ...COOKIE_OPTIONS, maxAge: 0 });
  return res;
}
