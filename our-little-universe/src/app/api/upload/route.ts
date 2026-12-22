import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { nanoid } from 'nanoid';
import { getDataDir } from '@/lib/db';

const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
};

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const gameId = (formData.get('gameId') as string | null) || 'shared';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    const mime = MIME_TYPES[ext];
    if (!mime) {
      return NextResponse.json(
        { error: `Unsupported file type (${ext}). Allowed: JPG, PNG, WebP, MP4, WebM, MP3, WAV, OGG, M4A.` },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // On Vercel serverless, embed small/medium media as data URLs so all instances can serve it
    if (process.env.VERCEL && buffer.length <= 3_500_000) {
      return NextResponse.json({
        url: `data:${mime};base64,${buffer.toString('base64')}`,
      });
    }

    const safeGameId = gameId.replace(/[^a-zA-Z0-9_-]/g, '');
    const uploadDir = path.join(getDataDir(), 'uploads', safeGameId);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filename = `${Date.now()}-${nanoid(6)}${ext}`;
    const filePath = path.join(uploadDir, filename);
    fs.writeFileSync(filePath, buffer);

    return NextResponse.json({ url: `/api/media/${safeGameId}/${filename}` });
  } catch {
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
