import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { isGameUnlockedByCookie } from '@/lib/unlock';
import { getProgress, getUniverse, resetProgress, saveProgress } from '@/lib/db';

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const universe = getUniverse(id);
  if (!universe) {
    return NextResponse.json({ error: 'Universe not found' }, { status: 404 });
  }
  const authed = await isAdminAuthenticated();
  const unlocked = await isGameUnlockedByCookie(id);
  if (!authed && !unlocked) {
    return NextResponse.json({ error: 'Private link locked' }, { status: 401 });
  }
  return NextResponse.json({ progress: getProgress(id) });
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const universe = getUniverse(id);
  if (!universe) {
    return NextResponse.json({ error: 'Universe not found' }, { status: 404 });
  }
  const authed = await isAdminAuthenticated();
  const unlocked = await isGameUnlockedByCookie(id);
  if (!authed && !unlocked) {
    return NextResponse.json({ error: 'Private link locked' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const updated = saveProgress(id, body);
    return NextResponse.json({ progress: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid progress payload' }, { status: 400 });
  }
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const fresh = resetProgress(id);
  return NextResponse.json({ progress: fresh });
}
