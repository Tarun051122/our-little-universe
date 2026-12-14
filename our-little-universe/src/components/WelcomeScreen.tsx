'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface WelcomeScreenProps {
  title: string;
  heading: string;
  subtext: string;
  onStart: () => void;
}

export default function WelcomeScreen({ title, heading, subtext, onStart }: WelcomeScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.6 }}
      className="relative z-10 flex min-h-[88vh] items-center justify-center px-4 py-8"
    >
      <div className="glass-card max-w-xl w-full rounded-3xl p-7 sm:p-11 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.2, 1] }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 via-pink-400 to-purple-400 shadow-lg shadow-rose-300/50"
        >
          <motion.span
            animate={{ scale: [1, 1.18, 1] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
            className="text-5xl select-none"
          >
            ❤️
          </motion.span>
        </motion.div>

        <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-rose-100/80 px-3.5 py-1 text-xs font-semibold tracking-wider text-rose-700 uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          {title}
        </p>

        <h1 className="font-romantic mt-3 text-4xl sm:text-5xl font-bold text-rose-950 leading-tight">
          {heading}
        </h1>

        <p className="mt-4 text-base sm:text-lg text-rose-800/85 leading-relaxed">
          {subtext}
        </p>

        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={onStart}
          className="rose-gold-btn mt-8 inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-base sm:text-lg font-bold text-white cursor-pointer"
        >
          START OUR JOURNEY ❤️
        </motion.button>
      </div>
    </motion.div>
  );
}
