import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { COOKIE_NAME, isValidToken } from '@/lib/auth';
import { getState, setState } from '@/lib/store';

// Real auth check: recompute the expected HMAC and timing-safe compare it
// against the `sov` cookie. Returns true only for a valid, signed cookie.
async function authed() {
  const jar = await cookies(); // async in Next 15
  return isValidToken(jar.get(COOKIE_NAME)?.value);
}

// GET -> the whole state blob ({} if never written).
export async function GET() {
  if (!(await authed())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const state = await getState();
  return NextResponse.json(state);
}

// PUT -> validate JSON and overwrite the whole blob.
export async function PUT(request) {
  if (!(await authed())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  // State is a single JSON object; reject anything else.
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'State must be a JSON object' }, { status: 400 });
  }

  await setState(body);
  return NextResponse.json({ ok: true });
}
