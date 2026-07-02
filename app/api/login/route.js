import { NextResponse } from 'next/server';
import { COOKIE_NAME, COOKIE_OPTIONS, expectedToken } from '@/lib/auth';

// POST { email, password } -> validate against env vars.
// On success: set the signed `sov` cookie and return { ok: true }.
// On failure: 401 + { error }, and no cookie is set.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  const emailOk = email === (process.env.APP_EMAIL || '').toLowerCase();
  const passwordOk = password === (process.env.APP_PASSWORD || '');

  if (!emailOk || !passwordOk) {
    return NextResponse.json({ error: 'Wrong email or password.' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, expectedToken(), COOKIE_OPTIONS);
  return res;
}
