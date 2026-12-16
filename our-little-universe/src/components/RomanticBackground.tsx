'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { ThemeId } from '@/types/universe';
import { UNIVERSE_THEMES } from '@/lib/themes';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  symbol: string;
}

interface RomanticBackgroundProps {
  themeId?: ThemeId;
}

export default function RomanticBackground({ themeId = 'rose-pink' }: RomanticBackgroundProps) {
  const theme = UNIVERSE_THEMES[themeId] || UNIVERSE_THEMES['rose-pink'];

  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 22 }, (_, i) => ({
      id: i,
      x: (i * 17 + 7) % 96,
      y: (i * 23 + 11) % 92,
      size: 14 + (i % 4) * 5,
      duration: 7 + (i % 6) * 2,
      delay: (i % 5) * 0.8,
      symbol: theme.symbols[i % theme.symbols.length],
    }));
  }, [theme.symbols]);

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 transition-all duration-700"
      style={{ background: theme.backgroundGradient }}
      aria-hidden="true"
    >
      <div className={`absolute -top-24 -left-24 h-96 w-96 rounded-full ${theme.orb1} blur-3xl`} />
      <div className={`absolute top-1/3 -right-24 h-96 w-96 rounded-full ${theme.orb2} blur-3xl`} />
      <div className={`absolute -bottom-24 left-1/3 h-96 w-96 rounded-full ${theme.orb3} blur-3xl`} />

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
