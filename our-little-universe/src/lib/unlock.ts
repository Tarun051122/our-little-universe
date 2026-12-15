import crypto from 'crypto';
import { cookies } from 'next/headers';

function getSecret(): string {
  return process.env.AUTH_SECRET || 'fallback-dev-secret-change-me';
}

export function signUnlockToken(gameId: string): string {
  return crypto.createHmac('sha256', getSecret()).update(`unlock:${gameId}`).digest('hex');
}

export function verifyUnlockToken(gameId: string, token: string | undefined): boolean {
  if (!token) return false;
  const expected = signUnlockToken(gameId);
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function isGameUnlockedByCookie(gameId: string): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(`universe_unlock_${gameId}`)?.value;
  return verifyUnlockToken(gameId, token);
}

export function createUserSessionToken(userId: string): string {
  const encoded = Buffer.from(JSON.stringify({ userId })).toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(`user:${encoded}`).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyUserSessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', getSecret()).update(`user:${encoded}`).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    return typeof parsed.userId === 'string' ? parsed.userId : null;
  } catch {
    return null;
  }
}

export async function getAuthenticatedUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('universe_user_session')?.value;
  return verifyUserSessionToken(token);
}
