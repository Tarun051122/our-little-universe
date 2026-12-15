import { getUniverse, resetProgress } from '@/lib/db';
import { getAuthenticatedUserId } from '@/lib/unlock';
import UniversePlayer from '@/components/UniversePlayer';
import UserLoginScreen from '@/components/UserLoginScreen';
import UserLogoutButton from '@/components/UserLogoutButton';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const userId = await getAuthenticatedUserId();
  const universe = userId ? getUniverse(userId) : null;

  if (!universe) {
    return <UserLoginScreen />;
  }

  // Always start a fresh game from the Welcome Screen when opening the website
  const freshProgress = resetProgress(universe.id);

  return (
    <>
      <UserLogoutButton />
      <UniversePlayer universe={universe} initialProgress={freshProgress} />
    </>
  );
}
