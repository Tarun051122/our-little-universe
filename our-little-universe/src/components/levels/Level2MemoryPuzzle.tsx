'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, RotateCcw } from 'lucide-react';
import type { PhotoRatio } from '@/types/universe';

interface Level2Props {
  puzzlePhotoUrl: string;
  galleryPhotos: string[];
  photoRatio?: PhotoRatio;
  heading?: string;
  pairCount?: number;
  caption: string;
  onComplete: () => void;
}

interface MemoryCard {
  uid: number;
  symbol: string;
  label: string;
}

const ALL_PAIRS = [
  { symbol: '💖', label: 'Heart' },
  { symbol: '🌹', label: 'Rose' },
  { symbol: '💍', label: 'Ring' },
  { symbol: '✨', label: 'Sparkle' },
  { symbol: '🦋', label: 'Butterfly' },
  { symbol: '💌', label: 'Letter' },
];

const RATIO_CLASS: Record<PhotoRatio, string> = {
  auto: 'max-h-64 w-full object-contain bg-rose-50/40',
  square: 'aspect-square w-full object-cover',
  portrait: 'aspect-[3/4] w-full object-cover',
  landscape: 'aspect-video w-full object-cover',
};

function createDeck(pairCount: number): MemoryCard[] {
  const count = Math.max(2, Math.min(ALL_PAIRS.length, pairCount));
  const chosen = ALL_PAIRS.slice(0, count);
  const deck: MemoryCard[] = [...chosen, ...chosen].map((p, idx) => ({
    uid: idx,
    symbol: p.symbol,
    label: p.label,
  }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export default function Level2MemoryPuzzle({
  puzzlePhotoUrl,
  galleryPhotos,
  photoRatio = 'auto',
  heading,
  pairCount = 4,
  caption,
  onComplete,
}: Level2Props) {
  const safePairs = Math.max(2, Math.min(ALL_PAIRS.length, pairCount || 4));
  const [cards, setCards] = useState<MemoryCard[]>(() => createDeck(safePairs));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [won, setWon] = useState(false);

  const handleCardClick = (idx: number) => {
    if (won || locked || flipped.includes(idx) || matched.includes(idx)) return;

    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setLocked(true);
      const [firstIdx, secondIdx] = nextFlipped;
      if (cards[firstIdx].symbol === cards[secondIdx].symbol) {
        const nextMatched = [...matched, firstIdx, secondIdx];
        setMatched(nextMatched);
        setFlipped([]);
        setLocked(false);

        if (nextMatched.length === cards.length) {
          setWon(true);
          confetti({
            particleCount: 95,
            spread: 75,
            origin: { y: 0.6 },
            colors: ['#fb7185', '#c084fc', '#fde68a'],
          });
        }
      } else {
        setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 700);
      }
    }
  };

  const resetGame = () => {
    setCards(createDeck(safePairs));
    setFlipped([]);
    setMatched([]);
    setLocked(false);
  };

  const photos = galleryPhotos.length > 0 ? galleryPhotos : [puzzlePhotoUrl];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      className="relative z-10 mx-auto max-w-2xl px-4 py-6"
    >
      <div className="glass-card rounded-3xl p-6 sm:p-8 text-center">
        <span className="inline-block rounded-full bg-purple-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-purple-700">
          Level 2 • Love Card Match 🃏
        </span>

        {!won ? (
          <>
            <h2 className="font-romantic mt-3 text-3xl sm:text-4xl font-bold text-rose-950">
              {heading || `Match All ${safePairs} Love Pairs`}
            </h2>
            <p className="mt-1.5 text-sm text-rose-700">
              Tap two cards to flip them and find matching pairs ({matched.length / 2} / {safePairs} found).
            </p>

            <div className="mx-auto mt-6 grid max-w-sm grid-cols-4 gap-3">
              {cards.map((card, idx) => {
                const isOpen = flipped.includes(idx) || matched.includes(idx);
                const isMatched = matched.includes(idx);

                return (
                  <motion.button
                    key={card.uid}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleCardClick(idx)}
                    aria-label={isOpen ? card.label : 'Hidden love card'}
                    className={`aspect-square rounded-2xl text-3xl sm:text-4xl font-bold shadow-md transition-all cursor-pointer flex items-center justify-center ${
                      isMatched
                        ? 'bg-gradient-to-br from-rose-200 to-purple-200 border-2 border-rose-400 scale-95'
                        : isOpen
                        ? 'bg-white border-2 border-rose-300'
                        : 'bg-gradient-to-br from-rose-400 to-purple-500 text-white hover:scale-105'
                    }`}
                  >
                    {isOpen ? card.symbol : '💌'}
                  </motion.button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={resetGame}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Restart Cards
            </button>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4"
          >
            <h2 className="font-romantic text-3xl sm:text-4xl font-bold text-rose-950">
              Memories Unlocked! 📸
            </h2>

            <div
              className={`mt-5 grid gap-3 ${
                photos.length === 1
                  ? 'grid-cols-1 max-w-md mx-auto'
                  : photos.length === 2
                  ? 'grid-cols-1 sm:grid-cols-2'
                  : 'grid-cols-1 sm:grid-cols-3'
              }`}
            >
              {photos.map((src, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.15 }}
                  className="overflow-hidden rounded-2xl border-2 border-white shadow-md"
                >
                  <Image
                    src={src}
                    alt={`Memory ${i + 1}`}
                    width={600}
                    height={500}
                    unoptimized
                    className={RATIO_CLASS[photoRatio] || RATIO_CLASS.auto}
                  />
                </motion.div>
              ))}
            </div>

            <p className="font-romantic mt-5 text-xl sm:text-2xl italic text-rose-900">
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
