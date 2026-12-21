import { getUniverse } from '@/lib/db';
import { getAuthenticatedUserId } from '@/lib/unlock';
import UniversePlayer from '@/components/UniversePlayer';
import UserLoginScreen from '@/components/UserLoginScreen';
import UserLogoutButton from '@/components/UserLogoutButton';
import type { GameProgress } from '@/types/universe';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const userId = await getAuthenticatedUserId();
  const universe = userId ? getUniverse(userId) : null;

  if (!universe) {
    return <UserLoginScreen />;
  }

  // Start client session fresh from Welcome Screen without wiping saved admin report
  const freshStart: GameProgress = {
    gameId: universe.id,
    currentLevel: 0,
    completedLevels: [],
    accepted: false,
    quizAnswers: [],
    quizCorrectCount: 0,
    quizWrongCount: 0,
    updatedAt: new Date().toISOString(),
  };

  return (
    <>
      <UserLogoutButton />
      <UniversePlayer universe={universe} initialProgress={freshStart} />
    </>
  );
}
