import { notFound } from 'next/navigation';
import { getUniverse } from '@/lib/db';
import UniversePlayer from '@/components/UniversePlayer';
import type { GameProgress } from '@/types/universe';

export const dynamic = 'force-dynamic';

export default async function PlayUniversePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const universe = getUniverse(id);
  if (!universe) {
    notFound();
  }

  const freshStart: GameProgress = {
    gameId: id,
    currentLevel: 0,
    completedLevels: [],
    accepted: false,
    quizAnswers: [],
    quizCorrectCount: 0,
    quizWrongCount: 0,
    updatedAt: new Date().toISOString(),
  };
  return <UniversePlayer universe={universe} initialProgress={freshStart} />;
}
