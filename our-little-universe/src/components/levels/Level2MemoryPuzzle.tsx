'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, Shuffle } from 'lucide-react';

interface Level2Props {
  puzzlePhotoUrl: string;
  galleryPhotos: string[];
  caption: string;
  onComplete: () => void;
}

const GRID_SIZE = 3; // 3x3 = 9 tiles

function createShuffledBoard(): number[] {
  const arr = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure not already solved
  if (arr.every((val, idx) => val === idx)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export default function Level2MemoryPuzzle({
  puzzlePhotoUrl,
  galleryPhotos,
  caption,
  onComplete,
}: Level2Props) {
  const [tiles, setTiles] = useState<number[]>(() => createShuffledBoard());
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (!won && tiles.every((val, idx) => val === idx)) {
      setWon(true);
      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#fb7185', '#c084fc', '#fde68a'],
      });
    }
  }, [tiles, won]);

  const swapTiles = (a: number, b: number) => {
    if (won || a === b) return;
    setTiles((prev) => {
      const next = [...prev];
      [next[a], next[b]] = [next[b], next[a]];
      return next;
    });
  };

  const handleTileClick = (idx: number) => {
    if (won) return;
    if (selectedIdx === null) {
      setSelectedIdx(idx);
    } else {
      swapTiles(selectedIdx, idx);
      setSelectedIdx(null);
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
        <span className="inline-block rounded-full bg-purple-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-purple-700">
          Level 2 • Our Memory Puzzle 🧩
        </span>

        {!won ? (
          <>
            <h2 className="font-romantic mt-3 text-3xl sm:text-4xl font-bold text-rose-950">
              Piece Our Memory Together
            </h2>
            <p className="mt-1.5 text-sm text-rose-700">
              Drag &amp; drop or tap two tiles to swap them into the right place.
            </p>

            <div className="mx-auto mt-5 grid w-full max-w-[320px] grid-cols-3 gap-1.5 rounded-2xl bg-white/70 p-2 shadow-inner">
              {tiles.map((pieceValue, idx) => {
                const row = Math.floor(pieceValue / GRID_SIZE);
                const col = pieceValue % GRID_SIZE;
                const isSelected = selectedIdx === idx;

                return (
                  <button
                    key={idx}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', String(idx));
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const fromIdx = Number(e.dataTransfer.getData('text/plain'));
                      if (!Number.isNaN(fromIdx)) swapTiles(fromIdx, idx);
                    }}
                    onClick={() => handleTileClick(idx)}
                    style={{
                      backgroundImage: `url(${puzzlePhotoUrl})`,
                      backgroundSize: '300% 300%',
                      backgroundPosition: `${col * 50}% ${row * 50}%`,
                    }}
                    className={`aspect-square w-full rounded-xl transition-transform cursor-pointer ${
                      isSelected ? 'ring-4 ring-rose-500 scale-95' : 'hover:scale-[0.98]'
                    }`}
                    aria-label={`Puzzle tile ${idx + 1}`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setTiles(createShuffledBoard());
                setSelectedIdx(null);
              }}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-white cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5" /> Reshuffle
            </button>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4"
          >
            <h2 className="font-romantic text-3xl sm:text-4xl font-bold text-rose-950">
              Memory Unlocked! 📸
            </h2>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(galleryPhotos.length > 0 ? galleryPhotos : [puzzlePhotoUrl]).map((src, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.15 }}
                  className="overflow-hidden rounded-2xl border-2 border-white shadow-md"
                >
                  <img src={src} alt={`Memory ${i + 1}`} className="h-40 w-full object-cover" />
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
