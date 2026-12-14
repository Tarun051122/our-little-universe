import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { deleteUniverse, getUniverse, updateUniverse } from '@/lib/db';

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const universe = getUniverse(id);
  if (!universe) {
    return NextResponse.json({ error: 'Universe not found' }, { status: 404 });
  }
  return NextResponse.json({ universe });
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const body = await request.json();
    const updated = updateUniverse(id, body);
    if (!updated) {
      return NextResponse.json({ error: 'Universe not found' }, { status: 404 });
    }
    return NextResponse.json({ universe: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  const ok = deleteUniverse(id);
  if (!ok) {
    return NextResponse.json({ error: 'Cannot delete this universe' }, { status: 400 });
  }
  return NextResponse.json({ deleted: true });
}
