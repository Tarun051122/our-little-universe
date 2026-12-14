import Link from 'next/link';
import { getProgress, getUniverse } from '@/lib/db';
import UniversePlayer from '@/components/UniversePlayer';

export default function HomePage() {
  const universe = getUniverse('demo')!;
  const progress = getProgress('demo');

  return (
    <>
      <UniversePlayer universe={universe} initialProgress={progress} />
      <div className="fixed bottom-4 left-4 z-50">
        <Link
          href="/admin"
          className="glass-card rounded-full px-3.5 py-2 text-xs font-semibold text-rose-800 hover:bg-white/90 transition"
        >
          ✨ Customize in Admin
        </Link>
      </div>
    </>
  );
}
