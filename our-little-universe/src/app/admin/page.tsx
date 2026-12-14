'use client';

import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Share2,
  Upload,
} from 'lucide-react';
import type { UniverseConfig } from '@/types/universe';

export default function AdminDashboardPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [universes, setUniverses] = useState<UniverseConfig[]>([]);
  const [selectedId, setSelectedId] = useState<string>('demo');
  const [draft, setDraft] = useState<UniverseConfig | null>(null);

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const checkSession = async () => {
    const res = await fetch('/api/admin/session');
    const data = await res.json();
    setAuthenticated(Boolean(data.authenticated));
    if (data.authenticated) {
      await loadUniverses();
    }
  };

  const loadUniverses = async (preferId?: string) => {
    const res = await fetch('/api/universes');
    if (!res.ok) return;
    const data = await res.json();
    const list: UniverseConfig[] = data.universes || [];
    setUniverses(list);
    const target = list.find((u) => u.id === (preferId || selectedId)) || list[0];
    if (target) {
      setSelectedId(target.id);
      setDraft(target);
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setAuthenticated(true);
      setPassword('');
      await loadUniverses();
    } else {
      setLoginError('Incorrect admin password.');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false);
    setDraft(null);
  };

  const handleCreateNew = async () => {
    const res = await fetch('/api/universes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    if (res.ok) {
      const data = await res.json();
      await loadUniverses(data.universe.id);
      setStatusMsg('Created a new unique proposal game!');
    }
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    setStatusMsg('');
    const res = await fetch(`/api/universes/${draft.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft),
    });
    setSaving(false);
    if (res.ok) {
      const data = await res.json();
      setDraft(data.universe);
      setUniverses((prev) => prev.map((u) => (u.id === data.universe.id ? data.universe : u)));
      setStatusMsg('All changes saved! ❤️');
    } else {
      setStatusMsg('Failed to save changes.');
    }
  };

  const handleResetProgress = async () => {
    if (!draft) return;
    await fetch(`/api/progress/${draft.id}`, { method: 'DELETE' });
    setStatusMsg('Game progress reset to Welcome Screen.');
  };

  const uploadFile = async (file: File, fieldKey: string): Promise<string | null> => {
    if (!draft) return null;
    setUploadingField(fieldKey);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('gameId', draft.id);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.error || 'Upload failed');
        return null;
      }
      return data.url as string;
    } finally {
      setUploadingField(null);
    }
  };

  const shareUrl =
    typeof window !== 'undefined' && draft
      ? `${window.location.origin}/play/${draft.id}`
      : '';

  const copyLink = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const whatsappShare = () => {
    if (!shareUrl) return;
    const text = encodeURIComponent(
      `Hey ❤️ I made a little 5-level romantic adventure just for you! Open this link: ${shareUrl}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  if (authenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center text-rose-800">
        Loading Admin...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <form
          onSubmit={handleLogin}
          className="glass-card w-full max-w-md rounded-3xl p-8 text-center"
        >
          <h1 className="font-romantic text-3xl font-bold text-rose-950">
            Admin Dashboard ❤️
          </h1>
          <p className="mt-2 text-sm text-rose-700">
            Enter your admin password to customize your proposal game.
          </p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin Password"
            className="mt-6 w-full rounded-xl border border-rose-200 bg-white/85 px-4 py-3 text-sm text-rose-950 focus:border-rose-400 focus:outline-none"
            required
          />
          {loginError && <p className="mt-2 text-xs font-semibold text-red-600">{loginError}</p>}
          <button
            type="submit"
            className="rose-gold-btn mt-5 w-full rounded-full py-3 text-sm font-bold text-white cursor-pointer"
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8 max-w-5xl mx-auto">
      {/* Top Bar */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-romantic text-2xl sm:text-3xl font-bold text-rose-950">
            Our Little Universe • Admin
          </h1>
          <p className="text-xs text-rose-700">Customize levels, upload media &amp; share link</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedId}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedId(id);
              const found = universes.find((u) => u.id === id);
              if (found) setDraft(found);
            }}
            className="rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-xs font-semibold text-rose-900"
          >
            {universes.map((u) => (
              <option key={u.id} value={u.id}>
                {u.id} — {u.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleCreateNew}
            className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> New Game
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 rounded-xl bg-white/80 px-3 py-2 text-xs font-semibold text-rose-800 hover:bg-white cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
      </div>

      {draft && (
        <div className="space-y-6">
          {/* Shareable Link Bar */}
          <div className="glass-card rounded-2xl p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-600 mb-2">
              Unique Shareable Link For Your Girlfriend
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 rounded-xl border border-rose-200 bg-white/90 px-3.5 py-2.5 text-xs sm:text-sm text-rose-900"
              />
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-100 px-4 py-2.5 text-xs font-bold text-rose-800 hover:bg-rose-200 cursor-pointer"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
              <button
                type="button"
                onClick={whatsappShare}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 cursor-pointer"
              >
                <Share2 className="h-4 w-4" /> WhatsApp
              </button>
              <a
                href={`/play/${draft.id}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-purple-700"
              >
                <ExternalLink className="h-4 w-4" /> Preview
              </a>
              <button
                type="button"
                onClick={handleResetProgress}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/80 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-white cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" /> Reset Progress
              </button>
            </div>
          </div>

          {/* General & Welcome */}
          <section className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-romantic text-2xl font-bold text-rose-950">
              1. Website &amp; Welcome Screen
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-rose-800 mb-1">
                  Website Title
                </label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-rose-800 mb-1">
                  Welcome Heading
                </label>
                <input
                  type="text"
                  value={draft.welcomeHeading}
                  onChange={(e) => setDraft({ ...draft, welcomeHeading: e.target.value })}
                  className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-1">
                Welcome Message
              </label>
              <textarea
                rows={2}
                value={draft.welcomeSubtext}
                onChange={(e) => setDraft({ ...draft, welcomeSubtext: e.target.value })}
                className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-1">
                Background Music (MP3/WAV/OGG/M4A)
              </label>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 px-3.5 py-2 text-xs font-bold text-rose-800 cursor-pointer hover:bg-rose-200">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingField === 'bgMusic' ? 'Uploading...' : 'Upload Music'}
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadFile(f, 'bgMusic');
                      if (url) setDraft({ ...draft, bgMusicUrl: url });
                    }}
                  />
                </label>
                <span className="text-xs text-rose-700 truncate">
                  {draft.bgMusicUrl || 'Using built-in romantic ambient chime'}
                </span>
              </div>
            </div>
          </section>

          {/* Level 1 */}
          <section className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-romantic text-2xl font-bold text-rose-950">
              2. Level 1 • Catch My Heart ❤️
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-rose-800 mb-1">
                  Unlocked Photo (JPG/PNG)
                </label>
                <label className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 px-3.5 py-2 text-xs font-bold text-rose-800 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingField === 'l1Photo' ? 'Uploading...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadFile(f, 'l1Photo');
                      if (url) setDraft({ ...draft, level1: { ...draft.level1, photoUrl: url } });
                    }}
                  />
                </label>
              </div>
              <div>
                <label className="block text-xs font-semibold text-rose-800 mb-1">
                  Hearts to Catch
                </label>
                <input
                  type="number"
                  min={3}
                  max={15}
                  value={draft.level1.targetHearts}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      level1: { ...draft.level1, targetHearts: Number(e.target.value) || 5 },
                    })
                  }
                  className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-1">Caption</label>
              <input
                type="text"
                value={draft.level1.caption}
                onChange={(e) =>
                  setDraft({ ...draft, level1: { ...draft.level1, caption: e.target.value } })
                }
                className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
              />
            </div>
          </section>

          {/* Level 2 */}
          <section className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-romantic text-2xl font-bold text-rose-950">
              3. Level 2 • Our Memory Puzzle 🧩
            </h2>
            <div className="flex flex-wrap gap-4">
              <label className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 px-3.5 py-2 text-xs font-bold text-rose-800 cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                {uploadingField === 'l2Puzzle' ? 'Uploading...' : 'Upload Puzzle Photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const url = await uploadFile(f, 'l2Puzzle');
                    if (url)
                      setDraft({ ...draft, level2: { ...draft.level2, puzzlePhotoUrl: url } });
                  }}
                />
              </label>

              <label className="inline-flex items-center gap-1.5 rounded-xl bg-purple-100 px-3.5 py-2 text-xs font-bold text-purple-800 cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                {uploadingField === 'l2Gallery' ? 'Uploading...' : 'Add Gallery Photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const url = await uploadFile(f, 'l2Gallery');
                    if (url)
                      setDraft({
                        ...draft,
                        level2: {
                          ...draft.level2,
                          galleryPhotos: [...draft.level2.galleryPhotos, url],
                        },
                      });
                  }}
                />
              </label>
            </div>
            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-1">Caption</label>
              <input
                type="text"
                value={draft.level2.caption}
                onChange={(e) =>
                  setDraft({ ...draft, level2: { ...draft.level2, caption: e.target.value } })
                }
                className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
              />
            </div>
          </section>

          {/* Level 3 */}
          <section className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-romantic text-2xl font-bold text-rose-950">
              4. Level 3 • How Well Do You Know Us? 💕
            </h2>
            {draft.level3.questions.map((q, qIdx) => (
              <div key={q.id} className="rounded-xl border border-rose-200/80 bg-white/60 p-4 space-y-2">
                <input
                  type="text"
                  value={q.question}
                  onChange={(e) => {
                    const next = [...draft.level3.questions];
                    next[qIdx] = { ...q, question: e.target.value };
                    setDraft({ ...draft, level3: { ...draft.level3, questions: next } });
                  }}
                  className="w-full rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-sm font-semibold"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => (
                    <input
                      key={oIdx}
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const next = [...draft.level3.questions];
                        const opts = [...q.options];
                        opts[oIdx] = e.target.value;
                        next[qIdx] = { ...q, options: opts };
                        setDraft({ ...draft, level3: { ...draft.level3, questions: next } });
                      }}
                      className="rounded-lg border border-rose-100 bg-white px-2.5 py-1 text-xs"
                    />
                  ))}
                </div>
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 px-3.5 py-2 text-xs font-bold text-rose-800 cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                {uploadingField === 'l3Video' ? 'Uploading...' : 'Upload Video Message (MP4)'}
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const url = await uploadFile(f, 'l3Video');
                    if (url) setDraft({ ...draft, level3: { ...draft.level3, videoUrl: url } });
                  }}
                />
              </label>
              <span className="text-xs text-rose-700 truncate">
                {draft.level3.videoUrl || 'No video uploaded yet'}
              </span>
            </div>
          </section>

          {/* Level 4 */}
          <section className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-romantic text-2xl font-bold text-rose-950">
              5. Level 4 • Secret Word &amp; Love Letter 💌
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-rose-800 mb-1">
                  Secret Word
                </label>
                <input
                  type="text"
                  value={draft.level4.secretWord}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      level4: { ...draft.level4, secretWord: e.target.value.toUpperCase() },
                    })
                  }
                  className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-rose-800 mb-1">Hint</label>
                <input
                  type="text"
                  value={draft.level4.hint}
                  onChange={(e) =>
                    setDraft({ ...draft, level4: { ...draft.level4, hint: e.target.value } })
                  }
                  className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 px-3.5 py-2 text-xs font-bold text-rose-800 cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                {uploadingField === 'l4Audio' ? 'Uploading...' : 'Upload Voice Recording (MP3/M4A)'}
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const url = await uploadFile(f, 'l4Audio');
                    if (url) setDraft({ ...draft, level4: { ...draft.level4, audioUrl: url } });
                  }}
                />
              </label>
              <span className="text-xs text-rose-700 truncate">
                {draft.level4.audioUrl || 'No voice recording uploaded yet'}
              </span>
            </div>
            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-1">
                Love Letter Body
              </label>
              <textarea
                rows={4}
                value={draft.level4.letterBody}
                onChange={(e) =>
                  setDraft({ ...draft, level4: { ...draft.level4, letterBody: e.target.value } })
                }
                className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
              />
            </div>
          </section>

          {/* Level 5 & Proposal */}
          <section className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-romantic text-2xl font-bold text-rose-950">
              6. Final Proposal Screen 💍
            </h2>
            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-1">
                Proposal Question
              </label>
              <input
                type="text"
                value={draft.level5.proposalQuestion}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    level5: { ...draft.level5, proposalQuestion: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-1">
                Final Celebration Love Message
              </label>
              <textarea
                rows={3}
                value={draft.level5.finalLoveMessage}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    level5: { ...draft.level5, finalLoveMessage: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
              />
            </div>
          </section>

          {/* Save Bar */}
          <div className="sticky bottom-4 z-40 flex items-center justify-between glass-card rounded-2xl p-4">
            <span className="text-sm font-semibold text-rose-800">{statusMsg}</span>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="rose-gold-btn inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save All Changes'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
