import { NextResponse } from 'next/server';

export async function POST() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set('universe_user_session', '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return res;
}
