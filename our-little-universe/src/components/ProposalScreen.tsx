'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';

interface ProposalScreenProps {
  intro: string;
  question: string;
  subQuestion: string;
  finalMessage: string;
  alreadyAccepted?: boolean;
  onAccept: () => void;
}

export default function ProposalScreen({
  intro,
  question,
  subQuestion,
  finalMessage,
  alreadyAccepted = false,
  onAccept,
}: ProposalScreenProps) {
  const [accepted, setAccepted] = useState(alreadyAccepted);

  const launchFireworks = () => {
    const duration = 3500;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#fb7185', '#f472b6', '#c084fc', '#fde047'],
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#fb7185', '#f472b6', '#c084fc', '#fde047'],
      });
      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  const handleYes = () => {
    setAccepted(true);
    launchFireworks();
    onAccept();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9 }}
      className="relative z-10 flex min-h-[88vh] items-center justify-center px-4 py-10"
    >
      <div className="glass-card max-w-2xl w-full rounded-3xl p-7 sm:p-12 text-center">
        {!accepted ? (
          <>
            <motion.div
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ repeat: Infinity, duration: 1.8 }}
              className="mx-auto mb-5 text-6xl"
            >
              💍
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-base sm:text-lg text-rose-700 font-medium"
            >
              {intro}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="font-romantic mt-5 text-3xl sm:text-5xl font-bold text-rose-950 leading-tight"
            >
              {question}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.0 }}
              className="font-romantic mt-4 text-2xl sm:text-3xl font-semibold text-rose-600"
            >
              {subQuestion}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.3 }}
              className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <button
                type="button"
                onClick={handleYes}
                className="rose-gold-btn w-full sm:w-auto rounded-full px-9 py-4 text-lg font-bold text-white cursor-pointer"
              >
                YES ❤️
              </button>
              <button
                type="button"
                onClick={handleYes}
                className="w-full sm:w-auto rounded-full border-2 border-rose-300 bg-white/85 px-9 py-4 text-lg font-bold text-rose-700 shadow-md transition hover:scale-105 hover:bg-white cursor-pointer"
              >
                YES, ALWAYS 🥹
              </button>
            </motion.div>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-6xl mb-4">🥂❤️✨</div>
            <h1 className="font-romantic text-4xl sm:text-5xl font-bold text-rose-950">
              She Said YES! ❤️
            </h1>
            <p className="mt-5 text-base sm:text-xl leading-relaxed text-rose-900">
              {finalMessage}
            </p>
            <button
              type="button"
              onClick={launchFireworks}
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-rose-100 px-6 py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-200 cursor-pointer"
            >
              Celebrate Again 🎉
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
