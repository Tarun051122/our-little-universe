import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { createUniverse, listUniverses } from '@/lib/db';

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ universes: listUniverses() });
}

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => ({}));
    const created = createUniverse(body);
    return NextResponse.json({ universe: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create universe' }, { status: 500 });
  }
}
