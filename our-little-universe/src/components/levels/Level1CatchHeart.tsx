'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, Heart } from 'lucide-react';

interface Level1Props {
  photoUrl: string;
  caption: string;
  targetHearts: number;
  onComplete: () => void;
}

interface FallingHeart {
  id: number;
  x: number;
  speed: number;
  emoji: string;
}

const HEART_EMOJIS = ['❤️', '💖', '💗', '💓', '💕'];

export default function Level1CatchHeart({
  photoUrl,
  caption,
  targetHearts = 5,
  onComplete,
}: Level1Props) {
  const [caught, setCaught] = useState(0);
  const [hearts, setHearts] = useState<FallingHeart[]>([]);
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (won) return;
    const interval = setInterval(() => {
      setHearts((prev) => {
        const nextId = Date.now() + Math.random();
        const newHeart: FallingHeart = {
          id: nextId,
          x: 10 + Math.random() * 80,
          speed: 3.4 + Math.random() * 1.8,
          emoji: HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)],
        };
        return [...prev.slice(-8), newHeart];
      });
    }, 750);
    return () => clearInterval(interval);
  }, [won]);

  const handleCatch = (id: number) => {
    if (won) return;
    setHearts((prev) => prev.filter((h) => h.id !== id));
    setCaught((prev) => {
      const next = prev + 1;
      if (next >= targetHearts) {
        setWon(true);
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#fb7185', '#f472b6', '#c084fc', '#fde047'],
        });
      }
      return next;
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      className="relative z-10 mx-auto max-w-2xl px-4 py-6"
    >
      <div className="glass-card rounded-3xl p-6 sm:p-8 text-center">
        <span className="inline-block rounded-full bg-rose-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-rose-700">
          Level 1 • Catch My Heart ❤️
        </span>

        {!won ? (
          <>
            <h2 className="font-romantic mt-3 text-3xl sm:text-4xl font-bold text-rose-950">
              Catch {targetHearts} Falling Hearts
            </h2>
            <p className="mt-1.5 text-sm text-rose-700">
              Tap or click the hearts as they float down!
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-sm font-bold text-rose-700 shadow-sm">
              <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
              <span>
                {caught} / {targetHearts} Caught
              </span>
            </div>

            <div className="relative mt-5 h-72 sm:h-80 w-full overflow-hidden rounded-2xl border border-rose-200/70 bg-gradient-to-b from-rose-50/70 to-purple-50/70">
              <AnimatePresence>
                {hearts.map((heart) => (
                  <motion.button
                    key={heart.id}
                    type="button"
                    initial={{ y: -40, opacity: 0.9, scale: 0.9 }}
                    animate={{ y: 340, opacity: 1, scale: 1.05 }}
                    exit={{ scale: 1.6, opacity: 0 }}
                    transition={{ duration: heart.speed, ease: 'linear' }}
                    onClick={() => handleCatch(heart.id)}
                    style={{ left: `${heart.x}%` }}
                    className="absolute -translate-x-1/2 cursor-pointer select-none text-4xl sm:text-5xl active:scale-125 focus:outline-none"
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
              <img
                src={photoUrl}
                alt="Our first special memory"
                className="h-64 sm:h-72 w-full object-cover"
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
