'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  symbol: string;
}

const SYMBOLS = ['❤️', '✨', '🦋', '🌸', '💫', '💕'];

export default function RomanticBackground() {
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 22 }, (_, i) => ({
      id: i,
      x: (i * 17 + 7) % 96,
      y: (i * 23 + 11) % 92,
      size: 14 + (i % 4) * 5,
      duration: 7 + (i % 6) * 2,
      delay: (i % 5) * 0.8,
      symbol: SYMBOLS[i % SYMBOLS.length],
    }));
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Soft dreamy ambient orbs */}
      <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-rose-300/30 blur-3xl" />
      <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-purple-300/30 blur-3xl" />
      <div className="absolute -bottom-24 left-1/3 h-96 w-96 rounded-full bg-amber-200/30 blur-3xl" />

      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{
            opacity: [0.15, 0.55, 0.15],
            y: [0, -35, 0],
            x: [0, p.id % 2 === 0 ? 14 : -14, 0],
            rotate: [0, p.id % 2 === 0 ? 12 : -12, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            fontSize: `${p.size}px`,
          }}
          className="absolute select-none"
        >
          {p.symbol}
        </motion.div>
      ))}
    </div>
  );
}
