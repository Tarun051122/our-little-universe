'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { QuizAnswerRecord, QuizQuestion } from '@/types/universe';

interface Level3Props {
  questions: QuizQuestion[];
  videoUrl: string;
  caption: string;
  onQuizFinished?: (
    answers: QuizAnswerRecord[],
    correctCount: number,
    wrongCount: number
  ) => void;
  onComplete: () => void;
}

export default function Level3Quiz({
  questions,
  videoUrl,
  caption,
  onQuizFinished,
  onComplete,
}: Level3Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswerRecord[]>([]);
  const [won, setWon] = useState(false);

  const currentQ = questions[currentIndex];

  const handleSelect = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    const isCorrect = idx === currentQ.correctIndex;
    const nextScore = isCorrect ? score + 1 : score;
    if (isCorrect) {
      setScore(nextScore);
    }

    const record: QuizAnswerRecord = {
      questionId: currentQ.id,
      question: currentQ.question,
      selectedOption: currentQ.options[idx] ?? '',
      correctOption: currentQ.options[currentQ.correctIndex] ?? '',
      isCorrect,
    };
    const nextAnswers = [...answers, record];
    setAnswers(nextAnswers);

    setTimeout(() => {
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex((i) => i + 1);
        setSelectedOption(null);
      } else {
        setWon(true);
        const wrongCount = nextAnswers.length - nextScore;
        onQuizFinished?.(nextAnswers, nextScore, wrongCount);
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.6 },
        });
      }
    }, 850);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      className="relative z-10 mx-auto max-w-2xl px-4 py-6"
    >
      <div className="glass-card rounded-3xl p-6 sm:p-8 text-center">
        <span className="inline-block rounded-full bg-pink-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-pink-700">
          Level 3 • How Well Do You Know Us? 💕
        </span>

        {!won && currentQ ? (
          <>
            <p className="mt-3 text-xs font-semibold text-rose-500">
              Question {currentIndex + 1} of {questions.length}
            </p>
            <h2 className="font-romantic mt-2 text-2xl sm:text-3xl font-bold text-rose-950">
              {currentQ.question}
            </h2>

            <div className="mt-6 space-y-3 text-left">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQ.correctIndex;
                let btnStyle = 'bg-white/75 hover:bg-white border-rose-200 text-rose-900';
                if (selectedOption !== null) {
                  if (isCorrect) {
                    btnStyle = 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-100 border-rose-400 text-rose-900';
                  }
                }

                return (
                  <motion.button
                    key={idx}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => handleSelect(idx)}
                    className={`w-full rounded-2xl border px-5 py-3.5 text-sm sm:text-base font-medium transition cursor-pointer flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{opt}</span>
                    {selectedOption !== null && isCorrect && (
                      <span className="text-xs font-bold text-emerald-700">✓ Correct ❤️</span>
                    )}
                  </motion.button>
                );
              })}
            </div>
            {selectedOption !== null && (
              <p className="mt-4 text-xs font-semibold text-rose-700">
                {selectedOption === currentQ.correctIndex
                  ? 'You know us so well! 🥰'
                  : 'Aww, close! Highlighted the right answer 💕'}
              </p>
            )}
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4"
          >
            <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-4 py-1 text-xs font-bold text-rose-700">
              <Sparkles className="h-3.5 w-3.5" />
              You scored {score} / {questions.length} — 100% Loved!
            </div>

            <h2 className="font-romantic mt-3 text-3xl sm:text-4xl font-bold text-rose-950">
              A Special Video For You 🎥
            </h2>

            {videoUrl ? (
              <div className="mt-5 overflow-hidden rounded-2xl border-4 border-white bg-black shadow-xl">
                <video
                  src={videoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="max-h-80 w-full object-contain"
                />
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border-2 border-dashed border-rose-300 bg-rose-50/70 p-8 text-rose-700">
                <p className="text-3xl mb-2">🎬❤️</p>
                <p className="text-sm font-medium">
                  Personal video message slot (upload your video in the Admin Dashboard!)
                </p>
              </div>
            )}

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
