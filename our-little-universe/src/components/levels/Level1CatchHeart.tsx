'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, Heart } from 'lucide-react';
import type { PhotoRatio } from '@/types/universe';

interface Level1Props {
  photoUrl: string;
  photoRatio?: PhotoRatio;
  heading?: string;
  instruction?: string;
  caption: string;
  targetHearts: number;
  onComplete: () => void;
}

interface FloatingHeart {
  id: number;
  x: number;
  duration: number;
  emoji: string;
}

const HEART_EMOJIS = ['❤️', '💖', '💗', '💓', '💝'];

const RATIO_CLASS: Record<PhotoRatio, string> = {
  auto: 'max-h-96 w-full object-contain bg-rose-50/40',
  square: 'aspect-square w-full object-cover',
  portrait: 'aspect-[3/4] w-full max-w-xs mx-auto object-cover',
  landscape: 'aspect-video w-full object-cover',
};

export default function Level1CatchHeart({
  photoUrl,
  photoRatio = 'auto',
  heading,
  instruction,
  caption,
  targetHearts = 5,
  onComplete,
}: Level1Props) {
  const [caught, setCaught] = useState(0);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (won) return;
    const spawn = () => {
      setHearts((prev) => [
        ...prev.slice(-6),
        {
          id: Date.now() + Math.random(),
          x: 14 + Math.random() * 72,
          duration: 4.4 + Math.random() * 1.4,
          emoji: HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)],
        },
      ]);
    };
    spawn();
    const interval = setInterval(spawn, 850);
    return () => clearInterval(interval);
  }, [won]);

  const handleCatch = (id: number) => {
    if (won) return;
    setHearts((prev) => prev.filter((h) => h.id !== id));
    const next = caught + 1;
    setCaught(next);
    if (next >= targetHearts) {
      setWon(true);
      confetti({
        particleCount: 85,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#fb7185', '#f472b6', '#c084fc', '#fde047'],
      });
    }
  };

  const progressPct = Math.min(100, Math.round((caught / targetHearts) * 100));

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      className="relative z-10 mx-auto max-w-2xl px-4 py-6"
    >
      <div className="glass-card rounded-3xl p-6 sm:p-8 text-center">
        <span className="inline-block rounded-full bg-rose-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-rose-700">
          Level 1 • Pop the Love Hearts ❤️
        </span>

        {!won ? (
          <>
            <h2 className="font-romantic mt-3 text-3xl sm:text-4xl font-bold text-rose-950">
              {heading || `Tap ${targetHearts} Floating Hearts`}
            </h2>
            <p className="mt-1.5 text-sm text-rose-700">
              {instruction || 'Just tap the glowing hearts as they float up to unlock your first surprise!'}
            </p>

            <div className="mx-auto mt-4 max-w-xs">
              <div className="flex items-center justify-between text-xs font-bold text-rose-700 mb-1.5">
                <span className="inline-flex items-center gap-1">
                  <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                  Progress
                </span>
                <span>
                  {caught} / {targetHearts}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-rose-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-400 to-purple-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="relative mt-5 h-72 sm:h-80 w-full overflow-hidden rounded-2xl border border-rose-200/70 bg-gradient-to-t from-rose-100/70 via-pink-50/60 to-purple-50/70">
              <AnimatePresence>
                {hearts.map((heart) => (
                  <motion.button
                    key={heart.id}
                    type="button"
                    initial={{ y: 310, opacity: 0.9, scale: 0.9 }}
                    animate={{ y: -60, opacity: 1, scale: 1.05 }}
                    exit={{ scale: 1.7, opacity: 0 }}
                    transition={{ duration: heart.duration, ease: 'easeOut' }}
                    onClick={() => handleCatch(heart.id)}
                    style={{ left: `${heart.x}%` }}
                    className="absolute -translate-x-1/2 flex h-16 w-16 items-center justify-center rounded-full bg-white/55 shadow-md backdrop-blur-sm text-4xl cursor-pointer select-none hover:scale-110 active:scale-125 focus:outline-none"
                    aria-label="Catch heart"
                  >
                    {heart.emoji}
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4"
          >
            <h2 className="font-romantic text-3xl sm:text-4xl font-bold text-rose-950">
              You Caught My Heart! ✨
            </h2>
            <div className="mt-5 overflow-hidden rounded-2xl border-4 border-white shadow-xl">
              <Image
                src={photoUrl}
                alt="Our first special memory"
                width={800}
                height={600}
                unoptimized
                className={RATIO_CLASS[photoRatio] || RATIO_CLASS.auto}
              />
            </div>
            <p className="font-romantic mt-4 text-xl sm:text-2xl italic text-rose-900">
              &ldquo;{caption}&rdquo;
            </p>
            <button
              type="button"
              onClick={onComplete}
              className="rose-gold-btn mt-6 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-base font-bold text-white cursor-pointer"
            >
              Next Level <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
