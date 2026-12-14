'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface ProgressTrackerProps {
  currentLevel: number;
  completedLevels: number[];
}

const STEPS = [
  { level: 1, icon: '❤️', label: 'Level 1' },
  { level: 2, icon: '🧩', label: 'Level 2' },
  { level: 3, icon: '💕', label: 'Level 3' },
  { level: 4, icon: '💌', label: 'Level 4' },
  { level: 5, icon: '💍', label: 'Level 5' },
];

export default function ProgressTracker({ currentLevel, completedLevels }: ProgressTrackerProps) {
  return (
    <div className="w-full max-w-2xl mx-auto px-3 pt-4 pb-2 z-10 relative">
      <div className="glass-card rounded-full px-3 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between gap-1 sm:gap-2">
        {STEPS.map((step, idx) => {
          const isCompleted = completedLevels.includes(step.level);
          const isCurrent = currentLevel === step.level;

          return (
            <React.Fragment key={step.level}>
              <div className="flex flex-col items-center min-w-[44px]">
                <motion.div
                  animate={isCurrent ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                  transition={{ repeat: isCurrent ? Infinity : 0, duration: 1.8 }}
                  className={`flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full text-sm sm:text-base transition-all ${
                    isCompleted
                      ? 'bg-gradient-to-br from-rose-500 to-purple-500 text-white shadow-md'
                      : isCurrent
                      ? 'bg-rose-100 border-2 border-rose-400 text-rose-700 shadow-sm'
                      : 'bg-white/60 text-rose-300 border border-rose-100'
                  }`}
                >
                  {isCompleted ? '✓' : step.icon}
                </motion.div>
                <span
                  className={`mt-1 text-[10px] sm:text-xs font-medium ${
                    isCurrent
                      ? 'text-rose-700 font-bold'
                      : isCompleted
                      ? 'text-purple-700'
                      : 'text-rose-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {idx < STEPS.length - 1 && (
                <div className="flex-1 h-1 rounded-full bg-rose-100 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      isCompleted
                        ? 'w-full bg-gradient-to-r from-rose-400 to-purple-400'
                        : 'w-0'
                    }`}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
