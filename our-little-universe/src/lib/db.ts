import fs from 'fs';
import path from 'path';
import { nanoid } from 'nanoid';
import type { GameProgress, UniverseConfig } from '@/types/universe';
import { createBlankUniverseTemplate } from './defaults';

interface DatabaseSchema {
  universes: Record<string, UniverseConfig>;
  progress: Record<string, GameProgress>;
}

export function getDataDir(): string {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join('/tmp', 'our-little-universe-data');
  }
  return path.join(process.cwd(), 'data');
}

const DATA_DIR = getDataDir();
const DB_PATH = path.join(DATA_DIR, 'universe-db.json');

export function createDefaultUniverse(id: string): UniverseConfig {
  return createBlankUniverseTemplate(id, id === 'demo' ? 'love1402' : nanoid(6).toLowerCase());
}

function ensureDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial: DatabaseSchema = {
      universes: {
        demo: createDefaultUniverse('demo'),
      },
      progress: {},
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    if (!parsed.universes) parsed.universes = {};
    if (!parsed.progress) parsed.progress = {};
    if (!parsed.universes.demo) {
      parsed.universes.demo = createDefaultUniverse('demo');
    }
    return parsed;
  } catch {
    const fallback: DatabaseSchema = {
      universes: { demo: createDefaultUniverse('demo') },
      progress: {},
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

function writeDb(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

export function listUniverses(): UniverseConfig[] {
  const db = ensureDb();
  return Object.values(db.universes).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function getUniverse(id: string): UniverseConfig | null {
  const db = ensureDb();
  return db.universes[id] || null;
}

export function createUniverse(partial?: Partial<UniverseConfig>): UniverseConfig {
  const db = ensureDb();
  const rawId =
    typeof partial?.id === 'string'
      ? partial.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '')
      : '';
  const id = rawId || nanoid(6).toLowerCase();
  const base = createDefaultUniverse(id);
  const merged: UniverseConfig = {
    ...base,
    ...partial,
    id,
    createdAt: db.universes[id]?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.universes[id] = merged;
  writeDb(db);
  return merged;
}

export function updateUniverse(id: string, updates: Partial<UniverseConfig>): UniverseConfig | null {
  const db = ensureDb();
  const existing = db.universes[id];
  if (!existing) return null;

  const requestedNewId =
    typeof updates.id === 'string'
      ? updates.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '')
      : '';
  const finalId = requestedNewId && requestedNewId !== id ? requestedNewId : id;

  const updated: UniverseConfig = {
    ...existing,
    ...updates,
    id: finalId,
    updatedAt: new Date().toISOString(),
  };

  if (finalId !== id) {
    delete db.universes[id];
    if (db.progress[id]) {
      db.progress[finalId] = { ...db.progress[id], gameId: finalId };
      delete db.progress[id];
    }
  }

  db.universes[finalId] = updated;
  writeDb(db);
  return updated;
}

export function deleteUniverse(id: string): boolean {
  if (id === 'demo') return false;
  const db = ensureDb();
  if (!db.universes[id]) return false;
  delete db.universes[id];
  delete db.progress[id];
  writeDb(db);
  return true;
}

export function getProgress(gameId: string): GameProgress {
  const db = ensureDb();
  if (db.progress[gameId]) {
    return db.progress[gameId];
  }
  return {
    gameId,
    currentLevel: 0,
    completedLevels: [],
    accepted: false,
    quizAnswers: [],
    quizCorrectCount: 0,
    quizWrongCount: 0,
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

export function saveProgress(gameId: string, progress: Partial<GameProgress>): GameProgress {
  const db = ensureDb();
  const current = getProgress(gameId);
  const next: GameProgress = {
    ...current,
    ...progress,
    gameId,
    updatedAt: new Date().toISOString(),
  };
  db.progress[gameId] = next;
  writeDb(db);
  return next;
}

export function resetProgress(gameId: string): GameProgress {
  const db = ensureDb();
  const fresh: GameProgress = {
    gameId,
    currentLevel: 0,
    completedLevels: [],
    accepted: false,
    quizAnswers: [],
    quizCorrectCount: 0,
    quizWrongCount: 0,
    updatedAt: new Date().toISOString(),
  };
  db.progress[gameId] = fresh;
  writeDb(db);
  return fresh;
}
