'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface Level5Props {
  onComplete: () => void;
}

const HEART_SEQUENCE = [
  { id: 1, label: '1', x: '20%', y: '25%' },
  { id: 2, label: '2', x: '75%', y: '22%' },
  { id: 3, label: '3', x: '50%', y: '50%' },
  { id: 4, label: '4', x: '24%', y: '75%' },
  { id: 5, label: '5', x: '76%', y: '75%' },
];

export default function Level5FinalHeart({ onComplete }: Level5Props) {
  const [nextExpected, setNextExpected] = useState(1);
  const [transitioning, setTransitioning] = useState(false);

  const handleTap = (id: number) => {
    if (transitioning) return;
    if (id === nextExpected) {
      if (id === 5) {
        setTransitioning(true);
        setTimeout(() => {
          onComplete();
        }, 2000);
      } else {
        setNextExpected((n) => n + 1);
      }
    } else if (id > nextExpected) {
      // Gentle reset if tapped out of order
      setNextExpected(1);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="relative z-10 mx-auto max-w-2xl px-4 py-6"
    >
      <div className="glass-card rounded-3xl p-6 sm:p-8 text-center">
        <span className="inline-block rounded-full bg-rose-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-rose-700">
          Level 5 • The Final Heart 💍
        </span>

        {!transitioning ? (
          <>
            <h2 className="font-romantic mt-3 text-3xl sm:text-4xl font-bold text-rose-950">
              Light Up Our Final Heart
            </h2>
            <p className="mt-1.5 text-sm text-rose-700">
              Tap the glowing hearts in order from <strong>1</strong> to <strong>5</strong>.
            </p>

            <div className="relative mt-6 h-72 sm:h-80 w-full rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-950/90 via-purple-950/90 to-rose-900/90 shadow-inner overflow-hidden">
              {HEART_SEQUENCE.map((h) => {
                const lit = h.id < nextExpected;
                const isNext = h.id === nextExpected;
                return (
                  <motion.button
                    key={h.id}
                    type="button"
                    onClick={() => handleTap(h.id)}
                    animate={isNext ? { scale: [1, 1.16, 1] } : { scale: 1 }}
                    transition={{ repeat: isNext ? Infinity : 0, duration: 1.2 }}
                    style={{ left: h.x, top: h.y }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full text-xl font-bold transition cursor-pointer ${
                      lit
                        ? 'bg-gradient-to-br from-rose-400 to-pink-500 text-white shadow-[0_0_25px_rgba(251,113,133,0.9)]'
                        : isNext
                        ? 'bg-white/20 text-white ring-2 ring-rose-300 shadow-[0_0_20px_rgba(253,164,175,0.6)]'
                        : 'bg-white/10 text-rose-200 hover:bg-white/20'
                    }`}
                  >
                    <span className="flex flex-col items-center leading-none">
                      <span className="text-lg">{lit ? '💖' : '🤍'}</span>
                      <span className="text-xs mt-0.5">{h.label}</span>
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-16"
          >
            <motion.div
              animate={{ scale: [1, 1.25, 1], rotate: [0, 8, -8, 0] }}
              transition={{ repeat: Infinity, duration: 1.4 }}
              className="text-7xl"
            >
              🌹❤️✨
            </motion.div>
            <h2 className="font-romantic mt-6 text-3xl sm:text-4xl font-bold text-rose-950">
              Opening Your Final Surprise...
            </h2>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
