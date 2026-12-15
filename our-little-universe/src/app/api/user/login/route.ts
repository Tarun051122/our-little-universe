import { NextResponse } from 'next/server';
import { getUniverse } from '@/lib/db';
import { createUserSessionToken, signUnlockToken } from '@/lib/unlock';

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const userId = typeof body?.userId === 'string' ? body.userId.trim() : '';
  const password = typeof body?.password === 'string' ? body.password.trim() : '';

  if (!userId || !password) {
    return NextResponse.json({ error: 'Please enter both User ID and Password.' }, { status: 400 });
  }

  const universe = getUniverse(userId);
  if (!universe || (universe.gamePassword || '').trim() !== password) {
    return NextResponse.json({ error: 'Invalid User ID or Password 💔' }, { status: 401 });
  }

  const isHttps =
    request.headers.get('x-forwarded-proto') === 'https' || request.url.startsWith('https://');

  const res = NextResponse.json({ authenticated: true, userId });
  res.cookies.set('universe_user_session', createUserSessionToken(userId), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  res.cookies.set(`universe_unlock_${userId}`, signUnlockToken(userId), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
