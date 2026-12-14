import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getProgress, getUniverse } from '@/lib/db';
import UniversePlayer from '@/components/UniversePlayer';

async function PlayUniverseContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const universe = getUniverse(id);
  if (!universe) {
    notFound();
  }
  const progress = getProgress(id);

  return <UniversePlayer universe={universe} initialProgress={progress} />;
}

export default function PlayUniversePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-rose-800 font-romantic text-2xl">
          Loading Our Little Universe ❤️...
        </div>
      }
    >
      <PlayUniverseContent params={params} />
    </Suspense>
  );
}
