import { NextResponse } from 'next/server';
import { createUniverse, listUniverses } from '@/lib/db';

export async function GET() {
  return NextResponse.json({ universes: listUniverses() });
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const created = createUniverse(body);
    return NextResponse.json({ universe: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create universe' }, { status: 500 });
  }
}
