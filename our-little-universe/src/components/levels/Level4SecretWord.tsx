'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, RotateCcw } from 'lucide-react';

interface Level4Props {
  secretWord: string;
  hint: string;
  audioUrl: string;
  letterTitle: string;
  letterBody: string;
  onComplete: () => void;
}

export default function Level4SecretWord({
  secretWord,
  hint,
  audioUrl,
  letterTitle,
  letterBody,
  onComplete,
}: Level4Props) {
  const target = (secretWord || 'FOREVER').trim().toUpperCase();

  const scrambled = useMemo(() => {
    const chars = target.split('').map((char, idx) => ({ id: `${char}-${idx}`, char }));
    for (let i = chars.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars;
  }, [target]);

  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [won, setWon] = useState(false);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);

  const currentGuess = pickedIds
    .map((id) => scrambled.find((c) => c.id === id)?.char || '')
    .join('');

  const handlePick = (id: string) => {
    if (won || pickedIds.includes(id)) return;
    const next = [...pickedIds, id];
    setPickedIds(next);

    const guess = next.map((pid) => scrambled.find((c) => c.id === pid)?.char || '').join('');
    if (guess === target) {
      setWon(true);
      confetti({
        particleCount: 95,
        spread: 75,
        origin: { y: 0.6 },
      });
    }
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
          Level 4 • Unlock My Secret Message 💌
        </span>

        {!won ? (
          <>
            <h2 className="font-romantic mt-3 text-3xl sm:text-4xl font-bold text-rose-950">
              Unscramble the Secret Word
            </h2>
            <p className="mt-1.5 text-sm text-rose-700">Hint: {hint}</p>

            {/* Answer slots */}
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {target.split('').map((_, idx) => {
                const char = currentGuess[idx] || '';
                return (
                  <div
                    key={idx}
                    className="flex h-12 w-10 sm:h-14 sm:w-12 items-center justify-center rounded-xl border-2 border-rose-300 bg-white/85 text-xl font-bold text-rose-900 shadow-sm"
                  >
                    {char}
                  </div>
                );
              })}
            </div>

            {currentGuess.length === target.length && currentGuess !== target && (
              <p className="mt-3 text-xs font-semibold text-rose-600">
                Almost! Tap Reset to try again 💕
              </p>
            )}

            {/* Scrambled letter buttons */}
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              {scrambled.map((item) => {
                const used = pickedIds.includes(item.id);
                return (
                  <motion.button
                    key={item.id}
                    whileTap={{ scale: 0.92 }}
                    type="button"
                    disabled={used}
                    onClick={() => handlePick(item.id)}
                    className={`h-12 w-11 sm:h-13 sm:w-12 rounded-xl text-lg font-bold shadow transition cursor-pointer ${
                      used
                        ? 'bg-rose-100/40 text-rose-300 cursor-not-allowed'
                        : 'bg-gradient-to-br from-rose-400 to-purple-400 text-white hover:scale-105'
                    }`}
                  >
                    {item.char}
                  </motion.button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setPickedIds([])}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Letters
            </button>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4"
          >
            <h2 className="font-romantic text-3xl sm:text-4xl font-bold text-rose-950">
              You Unlocked My Love Letter 💌
            </h2>

            {audioUrl && (
              <div className="mt-4 rounded-2xl bg-white/80 p-4 shadow-sm">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-rose-600">
                  🎙️ Voice Message For You
                </p>
                <audio src={audioUrl} controls className="w-full" />
              </div>
            )}

            {/* Animated Envelope */}
            <div className="mt-6">
              {!envelopeOpen ? (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setEnvelopeOpen(true)}
                  className="mx-auto flex flex-col items-center justify-center rounded-3xl border-2 border-rose-200 bg-gradient-to-br from-rose-100 to-pink-50 px-10 py-8 shadow-lg cursor-pointer"
                >
                  <span className="text-6xl animate-bounce">💌</span>
                  <span className="mt-3 text-sm font-bold text-rose-700">
                    Tap to Open Your Love Letter
                  </span>
                </motion.button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.5 }}
                  className="rounded-2xl border border-rose-200 bg-[#fffaf5] p-6 sm:p-8 text-left shadow-xl"
                >
                  <p className="font-romantic text-2xl font-bold text-rose-900">
                    {letterTitle}
                  </p>
                  <p className="mt-3 whitespace-pre-line text-sm sm:text-base leading-relaxed text-rose-900/90">
                    {letterBody}
                  </p>
                </motion.div>
              )}
            </div>

            <button
              type="button"
              onClick={onComplete}
              className="rose-gold-btn mt-6 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-base font-bold text-white cursor-pointer"
            >
              Final Level <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
