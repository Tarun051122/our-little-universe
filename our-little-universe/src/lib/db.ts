import fs from 'fs';
import path from 'path';
import { nanoid } from 'nanoid';
import type { GameProgress, UniverseConfig } from '@/types/universe';

interface DatabaseSchema {
  universes: Record<string, UniverseConfig>;
  progress: Record<string, GameProgress>;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'universe-db.json');

export function createDefaultUniverse(id: string): UniverseConfig {
  const now = new Date().toISOString();
  return {
    id,
    title: 'OUR LITTLE UNIVERSE ❤️',
    welcomeHeading: 'Hey, My Favourite Person ❤️',
    welcomeSubtext:
      'I have created a little adventure for you. Five levels, five surprises, and one very special question at the end.',
    bgMusicUrl: null,
    level1: {
      photoUrl: '/defaults/couple-1.svg',
      caption: 'Every beautiful story starts with a little moment. Ours is my favourite.',
      targetHearts: 5,
    },
    level2: {
      puzzlePhotoUrl: '/defaults/couple-puzzle.svg',
      galleryPhotos: [
        '/defaults/couple-1.svg',
        '/defaults/couple-2.svg',
        '/defaults/couple-3.svg',
      ],
      caption: 'Some moments become memories. Some memories become forever.',
    },
    level3: {
      questions: [
        {
          id: 'q1',
          question: 'What is my favourite thing about you?',
          options: [
            'Your magical smile & laugh',
            'The way you care so deeply',
            'Everything about you',
            'Your adorable sleepy face',
          ],
          correctIndex: 2,
        },
        {
          id: 'q2',
          question: 'Who started talking first?',
          options: ['Me, obviously!', 'You did!', 'We both texted at the exact same time', 'Destiny arranged it'],
          correctIndex: 0,
        },
        {
          id: 'q3',
          question: 'What makes our moments special?',
          options: [
            'Even silence feels warm with you',
            'Our inside jokes nobody else gets',
            'How time flies when we are together',
            'All of the above ❤️',
          ],
          correctIndex: 3,
        },
        {
          id: 'q4',
          question: 'What is our favourite memory together?',
          options: [
            'Our late-night endless talks',
            'Our first spontaneous date',
            'Laughing until our cheeks hurt',
            'Every single one with you',
          ],
          correctIndex: 3,
        },
        {
          id: 'q5',
          question: 'How much do I love you?',
          options: [
            'To the moon and back',
            'More than words can ever say',
            'Across every little universe',
            'Infinitely & always ❤️',
          ],
          correctIndex: 3,
        },
      ],
      videoUrl: '',
      caption: 'Every little detail about us is special to me.',
    },
    level4: {
      secretWord: 'FOREVER',
      hint: 'How long I want to hold your hand ❤️',
      audioUrl: '',
      letterTitle: 'To My Favourite Soul,',
      letterBody:
        'From the moment you walked into my life, every ordinary day turned into magic. Thank you for being my safe place, my brightest smile, and my greatest adventure. No matter where life takes us, my heart will always choose you.',
    },
    level5: {
      proposalIntro: 'After all these little adventures, there is just one thing I want to ask you...',
      proposalQuestion: 'Will you be the most beautiful part of my forever? ❤️',
      proposalSubQuestion: 'Will You Be Mine?',
      finalLoveMessage:
        'You just made me the happiest person in the entire universe! Here is to our forever, hand in hand, heart to heart. I love you endlessly! ❤️✨',
    },
    createdAt: now,
    updatedAt: now,
  };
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
  const id = nanoid(8);
  const base = createDefaultUniverse(id);
  const merged: UniverseConfig = {
    ...base,
    ...partial,
    id,
    createdAt: new Date().toISOString(),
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
  const updated: UniverseConfig = {
    ...existing,
    ...updates,
    id,
    updatedAt: new Date().toISOString(),
  };
  db.universes[id] = updated;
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
    updatedAt: new Date().toISOString(),
  };
  db.progress[gameId] = fresh;
  writeDb(db);
  return fresh;
}
