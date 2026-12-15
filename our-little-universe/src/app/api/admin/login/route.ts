import { NextResponse } from 'next/server';
import { COOKIE_NAME, createSessionToken, verifyAdminPassword } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!verifyAdminPassword(password)) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }
    const isHttps =
      request.headers.get('x-forwarded-proto') === 'https' || request.url.startsWith('https://');
    const token = createSessionToken();
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps,
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }
}
