'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import RomanticBackground from './RomanticBackground';

export default function UserLoginScreen() {
  const router = useRouter();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/user/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userId.trim(), password: password.trim() }),
      });
      if (res.ok) {
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Invalid User ID or Password 💔');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen flex items-center justify-center px-4 py-10">
      <RomanticBackground />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card relative z-10 w-full max-w-md rounded-3xl p-8 sm:p-10 text-center"
      >
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-purple-400 text-white shadow-lg">
          <Heart className="h-9 w-9 fill-white" />
        </div>

        <p className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-rose-700">
          <Sparkles className="h-3.5 w-3.5" />
          Our Little Universe
        </p>

        <h1 className="font-romantic mt-3 text-3xl sm:text-4xl font-bold text-rose-950">
          Welcome, My Love ❤️
        </h1>
        <p className="mt-2 text-sm text-rose-700">
          Sign in with your User ID and Password to play your 5-level romantic adventure.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3.5 text-left">
          <div>
            <label className="block text-xs font-bold text-rose-800 mb-1">User ID</label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="Enter your User ID"
              required
              className="w-full rounded-2xl border border-rose-200 bg-white/90 px-4 py-3 text-sm font-medium text-rose-950 focus:border-rose-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-rose-800 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your Password"
              required
              className="w-full rounded-2xl border border-rose-200 bg-white/90 px-4 py-3 text-sm font-medium text-rose-950 focus:border-rose-400 focus:outline-none"
            />
          </div>
          {error && <p className="text-center text-xs font-semibold text-rose-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="rose-gold-btn mt-2 w-full rounded-full py-3.5 text-base font-bold text-white cursor-pointer"
          >
            {loading ? 'Signing In...' : 'Play Our Story ❤️'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-rose-200/60">
          <Link
            href="/admin"
            className="inline-flex w-full items-center justify-center rounded-full border border-rose-300 bg-white/85 px-5 py-2.5 text-xs font-bold text-rose-800 shadow-sm transition hover:bg-white hover:scale-[1.01]"
          >
            Open Admin Dashboard (Create Game) →
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
