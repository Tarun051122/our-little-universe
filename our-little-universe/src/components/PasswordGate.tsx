'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Lock, Sparkles } from 'lucide-react';
import RomanticBackground from './RomanticBackground';

interface PasswordGateProps {
  gameId: string;
  title: string;
}

export default function PasswordGate({ gameId, title }: PasswordGateProps) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`/api/play/${gameId}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'That password is not quite right 💔');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen flex items-center justify-center px-4 py-10">
      <RomanticBackground />
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card relative z-10 w-full max-w-md rounded-3xl p-8 sm:p-10 text-center"
      >
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-purple-400 text-white shadow-lg">
          <Lock className="h-9 w-9" />
        </div>

        <p className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-rose-700">
          <Sparkles className="h-3.5 w-3.5" />
          {title}
        </p>

        <h1 className="font-romantic mt-3 text-3xl sm:text-4xl font-bold text-rose-950">
          A Secret Surprise Awaits ❤️
        </h1>
        <p className="mt-2 text-sm text-rose-700">
          Enter the secret password sent to you to unlock your 5-level love adventure.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter secret password..."
            required
            className="w-full rounded-2xl border border-rose-200 bg-white/90 px-4 py-3.5 text-center text-base font-medium text-rose-950 focus:border-rose-400 focus:outline-none"
          />
          {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="rose-gold-btn w-full rounded-full py-3.5 text-base font-bold text-white cursor-pointer"
          >
            {loading ? 'Unlocking...' : 'Unlock Our Story ❤️'}
          </button>
        </form>
      </motion.div>
    </main>
  );
}
