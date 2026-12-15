import { NextResponse } from 'next/server';
import { getUniverse } from '@/lib/db';
import { signUnlockToken } from '@/lib/unlock';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const universe = getUniverse(id);
  if (!universe) {
    return NextResponse.json({ error: 'Private link not found' }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));
  const entered = typeof body?.password === 'string' ? body.password.trim() : '';
  const expected = (universe.gamePassword || '').trim();

  if (expected && entered !== expected) {
    return NextResponse.json({ error: 'Incorrect secret password 💔' }, { status: 401 });
  }

  const isHttps =
    request.headers.get('x-forwarded-proto') === 'https' || request.url.startsWith('https://');

  const res = NextResponse.json({ unlocked: true });
  res.cookies.set(`universe_unlock_${id}`, signUnlockToken(id), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
