import { notFound } from 'next/navigation';
import { getUniverse, resetProgress } from '@/lib/db';
import UniversePlayer from '@/components/UniversePlayer';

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

  // Always start a fresh game when opening preview
  const freshProgress = resetProgress(id);
  return <UniversePlayer universe={universe} initialProgress={freshProgress} />;
}
