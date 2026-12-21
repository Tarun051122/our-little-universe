'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  BarChart3,
  Check,
  Copy,
  ExternalLink,
  KeyRound,
  RefreshCw,
  RotateCcw,
  Save,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import type { GameProgress, PhotoRatio, ThemeId, UniverseConfig } from '@/types/universe';
import { createBlankUniverseTemplate } from '@/lib/defaults';
import { THEME_LIST } from '@/lib/themes';
import RomanticBackground from '@/components/RomanticBackground';

type AdminTab = 'welcome' | 'level1' | 'level2' | 'level3' | 'level4' | 'level5' | 'results';

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'welcome', label: '✨ Welcome & Music' },
  { id: 'level1', label: '❤️ Level 1' },
  { id: 'level2', label: '🃏 Level 2' },
  { id: 'level3', label: '💕 Level 3' },
  { id: 'level4', label: '💌 Level 4' },
  { id: 'level5', label: '💍 Proposal' },
  { id: 'results', label: '📊 Player Results' },
];

const RATIO_OPTIONS: { value: PhotoRatio; label: string }[] = [
  { value: 'auto', label: 'Auto (Full Photo - No Crop)' },
  { value: 'square', label: 'Square (1:1)' },
  { value: 'portrait', label: 'Portrait (3:4)' },
  { value: 'landscape', label: 'Landscape (16:9)' },
];

export default function AdminDashboardPage() {
  const [persistedId, setPersistedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<UniverseConfig>(() => createBlankUniverseTemplate('', ''));
  const [activeTab, setActiveTab] = useState<AdminTab>('welcome');

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const [resultsUserId, setResultsUserId] = useState('');
  const [resultsData, setResultsData] = useState<GameProgress | null>(null);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [resultsError, setResultsError] = useState('');

  const fetchPlayerResults = async (targetId: string) => {
    const clean = targetId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!clean) {
      setResultsError('Enter a Player User ID to check results.');
      setResultsData(null);
      return;
    }
    setResultsLoading(true);
    setResultsError('');
    try {
      const res = await fetch(`/api/progress/${clean}`);
      if (!res.ok) {
        setResultsError(`User ID "${clean}" not found.`);
        setResultsData(null);
        return;
      }
      const data = await res.json();
      setResultsData(data.progress as GameProgress);
    } finally {
      setResultsLoading(false);
    }
  };

  const handleResetForm = () => {
    setPersistedId(null);
    setDraft(createBlankUniverseTemplate('', ''));
    setStatusMsg('Form reset! Enter a new User ID & Password and click Save when ready.');
  };

  const handleSaveSection = async (sectionLabel?: string) => {
    const cleanId = draft.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const cleanPassword = (draft.gamePassword || '').trim();

    if (!cleanId) {
      setStatusMsg('Please enter a Player User ID first before saving.');
      return;
    }
    if (!cleanPassword) {
      setStatusMsg('Please enter a Player Password first before saving.');
      return;
    }

    setSaving(true);
    setStatusMsg('');
    const payload = { ...draft, id: cleanId, gamePassword: cleanPassword };

    try {
      const res = persistedId
        ? await fetch(`/api/universes/${persistedId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/universes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

      if (res.ok) {
        const data = await res.json();
        setPersistedId(data.universe.id);
        setDraft(data.universe);
        setStatusMsg(
          sectionLabel
            ? `${sectionLabel} saved for "${data.universe.id}" ❤️`
            : `All changes saved for "${data.universe.id}" ❤️`
        );
      } else {
        setStatusMsg('Failed to save changes.');
      }
    } finally {
      setSaving(false);
    }
  };

  const uploadFile = async (file: File, fieldKey: string): Promise<string | null> => {
    setUploadingField(fieldKey);
    const cleanUploadId =
      persistedId ||
      draft.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') ||
      'draft-media';
    const formData = new FormData();
    formData.append('file', file);
    formData.append('gameId', cleanUploadId);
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

  const appUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') ||
    (typeof window !== 'undefined' ? window.location.origin : '');

  const copyCredentials = () => {
    const text = `Open: ${appUrl}\nUser ID: ${draft.id}\nPassword: ${draft.gamePassword || ''}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const whatsappShare = () => {
    const text = encodeURIComponent(
      `Hey ❤️ I made a little 5-level romantic game just for you!\nOpen: ${appUrl}\nUser ID: ${draft.id}\nPassword: ${draft.gamePassword || ''}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const renderSectionSaveButton = (sectionName: string) => (
    <div className="pt-4 border-t border-rose-200/60 flex flex-wrap items-center justify-between gap-3">
      <span className="text-xs font-semibold text-rose-700">
        {persistedId ? `Saved User ID: ${persistedId}` : 'Not saved yet — click Save to apply'}
      </span>
      <button
        type="button"
        onClick={() => handleSaveSection(sectionName)}
        disabled={saving}
        className="rose-gold-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs sm:text-sm font-bold text-white cursor-pointer"
      >
        <Save className="h-4 w-4" />
        {saving ? 'Saving...' : `Save ${sectionName}`}
      </button>
    </div>
  );

  return (
    <div className="relative min-h-screen px-4 py-6 sm:py-8">
      <RomanticBackground themeId={draft.theme} />
      <div className="relative z-10 max-w-5xl mx-auto">
        {/* Header */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="font-romantic text-2xl sm:text-3xl font-bold text-rose-950">
            Customize Your Proposal Game ❤️
          </h1>
          <p className="text-xs text-rose-700">
            Starts fresh automatically. Content is only saved when you click Save.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetForm}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/90 px-4 py-2.5 text-xs font-bold text-rose-800 hover:bg-white shadow-sm cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset All Fields
        </button>
      </div>

      <div className="space-y-5">
        {/* Player Login Credentials Card */}
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-rose-700 mb-1.5">
                Player User ID
              </label>
              <input
                type="text"
                value={draft.id}
                onChange={(e) => setDraft({ ...draft, id: e.target.value })}
                placeholder="Enter User ID (e.g. sweety or 1402)"
                className="w-full rounded-xl border border-rose-200 bg-white/90 px-3.5 py-2.5 text-sm font-bold text-rose-950 focus:border-rose-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-700 mb-1.5">
                <KeyRound className="h-3.5 w-3.5" />
                Player Password
              </label>
              <input
                type="text"
                value={draft.gamePassword || ''}
                onChange={(e) => setDraft({ ...draft, gamePassword: e.target.value })}
                placeholder="Enter Password (e.g. mylove)"
                className="w-full rounded-xl border border-rose-200 bg-white/90 px-3.5 py-2.5 text-sm text-rose-950 focus:border-rose-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-rose-200/60 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSaveSection('User ID & Password')}
              disabled={saving}
              className="rose-gold-btn inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Credentials'}
            </button>
            <button
              type="button"
              onClick={copyCredentials}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-100 px-4 py-2.5 text-xs font-bold text-rose-800 hover:bg-rose-200 cursor-pointer"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied!' : 'Copy User ID & Password'}
            </button>
            <button
              type="button"
              onClick={whatsappShare}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 cursor-pointer"
            >
              <Share2 className="h-4 w-4" /> Send on WhatsApp
            </button>
            {persistedId && (
              <a
                href={`/play/${persistedId}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-purple-700"
              >
                <ExternalLink className="h-4 w-4" /> Preview Game
              </a>
            )}
          </div>
        </div>

        {/* Clean Tab Switcher */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'results') {
                  const candidate = persistedId || draft.id.trim();
                  if (candidate) {
                    setResultsUserId(candidate);
                    void fetchPlayerResults(candidate);
                  }
                }
              }}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-rose-500 to-purple-500 text-white shadow-md'
                  : 'glass-card text-rose-800 hover:bg-white/90'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Welcome & Music */}
        {activeTab === 'welcome' && (
          <section className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-romantic text-2xl font-bold text-rose-950">
              Welcome Screen &amp; Background Music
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
                  Welcome Greeting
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
                Intro Message
              </label>
              <textarea
                rows={2}
                value={draft.welcomeSubtext}
                onChange={(e) => setDraft({ ...draft, welcomeSubtext: e.target.value })}
                className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-2">
                Choose Theme (Default: Romantic Pink)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {THEME_LIST.map((t) => {
                  const active = (draft.theme || 'rose-pink') === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setDraft({ ...draft, theme: t.id as ThemeId })}
                      className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition cursor-pointer ${
                        active
                          ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-300'
                          : 'border-rose-200 bg-white/80 hover:bg-white'
                      }`}
                    >
                      <span
                        className="h-6 w-6 shrink-0 rounded-full border border-white shadow-sm"
                        style={{ background: t.previewColor }}
                      />
                      <span className="text-xs font-bold text-rose-950 leading-tight">
                        {t.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-1">
                Background Song (Plays Across All 5 Levels &amp; Proposal)
              </label>
              <div className="flex flex-wrap items-center gap-3">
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
                <span className="text-xs text-rose-700">
                  {draft.bgMusicUrl ? 'Custom music uploaded ✓' : 'Using built-in romantic chime'}
                </span>
              </div>
              {draft.bgMusicUrl && (
                <audio src={draft.bgMusicUrl} controls className="mt-3 w-full max-w-md" />
              )}
            </div>
            {renderSectionSaveButton('Welcome & Music')}
          </section>
        )}

        {/* Level 1 */}
        {activeTab === 'level1' && (
          <section className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-romantic text-2xl font-bold text-rose-950">
              Level 1 • Pop the Love Hearts ❤️
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-rose-800 mb-1">
                  Level 1 Heading
                </label>
                <input
                  type="text"
                  value={draft.level1.heading ?? ''}
                  onChange={(e) =>
                    setDraft({ ...draft, level1: { ...draft.level1, heading: e.target.value } })
                  }
                  placeholder="e.g. Tap 5 Floating Hearts"
                  className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-rose-800 mb-1">
                  Hearts to Tap (Number)
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={draft.level1.targetHearts}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      level1: {
                        ...draft.level1,
                        targetHearts: Math.max(1, Number(e.target.value) || 1),
                      },
                    })
                  }
                  className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-1">
                Instruction Text
              </label>
              <input
                type="text"
                value={draft.level1.instruction ?? ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    level1: { ...draft.level1, instruction: e.target.value },
                  })
                }
                placeholder="Just tap the glowing hearts as they float up..."
                className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <div className="overflow-hidden rounded-2xl border-2 border-white shadow-md w-44 h-32 shrink-0 bg-rose-50">
                <Image
                  src={draft.level1.photoUrl}
                  alt="Level 1 preview"
                  width={176}
                  height={128}
                  unoptimized
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex-1 space-y-3 w-full">
                <label className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 px-3.5 py-2 text-xs font-bold text-rose-800 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingField === 'l1Photo' ? 'Uploading...' : 'Change Level 1 Photo'}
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
                <div>
                  <label className="block text-xs font-semibold text-rose-800 mb-1">
                    Photo Ratio
                  </label>
                  <select
                    value={draft.level1.photoRatio || 'auto'}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        level1: {
                          ...draft.level1,
                          photoRatio: e.target.value as PhotoRatio,
                        },
                      })
                    }
                    className="w-full sm:w-64 rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
                  >
                    {RATIO_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-1">
                Romantic Caption
              </label>
              <input
                type="text"
                value={draft.level1.caption}
                onChange={(e) =>
                  setDraft({ ...draft, level1: { ...draft.level1, caption: e.target.value } })
                }
                className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
              />
            </div>
            {renderSectionSaveButton('Level 1')}
          </section>
        )}

        {/* Level 2 */}
        {activeTab === 'level2' && (
          <section className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-romantic text-2xl font-bold text-rose-950">
              Level 2 • Love Card Match &amp; Photo Gallery 🃏
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-rose-800 mb-1">
                  Level 2 Heading
                </label>
                <input
                  type="text"
                  value={draft.level2.heading ?? ''}
                  onChange={(e) =>
                    setDraft({ ...draft, level2: { ...draft.level2, heading: e.target.value } })
                  }
                  placeholder="Match All 4 Love Pairs"
                  className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-rose-800 mb-1">
                  Card Pairs (2–6)
                </label>
                <input
                  type="number"
                  min={2}
                  max={6}
                  value={draft.level2.pairCount ?? 4}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      level2: {
                        ...draft.level2,
                        pairCount: Math.max(2, Math.min(6, Number(e.target.value) || 4)),
                      },
                    })
                  }
                  className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-rose-800 mb-1">
                  Photo Ratio (All Ratios)
                </label>
                <select
                  value={draft.level2.photoRatio || 'auto'}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      level2: {
                        ...draft.level2,
                        photoRatio: e.target.value as PhotoRatio,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
                >
                  {RATIO_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-2">
                Unlocked Gallery Photos (Add or Remove Any Photo)
              </label>
              <div className="flex flex-wrap gap-3">
                {draft.level2.galleryPhotos.map((src, i) => (
                  <div
                    key={i}
                    className="relative overflow-hidden rounded-xl border-2 border-white shadow-sm w-28 h-28 bg-rose-50"
                  >
                    <Image
                      src={src}
                      alt={`Gallery ${i + 1}`}
                      width={112}
                      height={112}
                      unoptimized
                      className="w-full h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          level2: {
                            ...draft.level2,
                            galleryPhotos: draft.level2.galleryPhotos.filter(
                              (_, idx) => idx !== i
                            ),
                          },
                        })
                      }
                      aria-label="Remove photo"
                      className="absolute top-1 right-1 rounded-full bg-rose-600 p-1 text-white shadow hover:bg-rose-700 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <label className="inline-flex items-center gap-1.5 rounded-xl bg-purple-100 px-3.5 py-2 text-xs font-bold text-purple-800 cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                {uploadingField === 'l2Gallery' ? 'Uploading...' : '+ Add Photo'}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files || []);
                    if (files.length === 0) return;
                    const uploaded: string[] = [];
                    for (const f of files) {
                      const url = await uploadFile(f, 'l2Gallery');
                      if (url) uploaded.push(url);
                    }
                    if (uploaded.length > 0) {
                      setDraft({
                        ...draft,
                        level2: {
                          ...draft.level2,
                          galleryPhotos: [...draft.level2.galleryPhotos, ...uploaded],
                        },
                      });
                    }
                  }}
                />
              </label>
              {draft.level2.galleryPhotos.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      level2: { ...draft.level2, galleryPhotos: [] },
                    })
                  }
                  className="rounded-xl bg-white/80 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-white cursor-pointer"
                >
                  Clear All Photos
                </button>
              )}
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
            {renderSectionSaveButton('Level 2')}
          </section>
        )}

        {/* Level 3 */}
        {activeTab === 'level3' && (
          <section className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-romantic text-2xl font-bold text-rose-950">
              Level 3 • Relationship Quiz &amp; Video 💕
            </h2>
            {draft.level3.questions.map((q, qIdx) => (
              <div
                key={q.id}
                className="rounded-xl border border-rose-200/80 bg-white/60 p-4 space-y-2"
              >
                <label className="block text-[11px] font-bold text-rose-600">
                  Question {qIdx + 1}
                </label>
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
                  {q.options.map((opt, oIdx) => {
                    const isCorrect = q.correctIndex === oIdx;
                    return (
                      <div key={oIdx} className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...draft.level3.questions];
                            next[qIdx] = { ...q, correctIndex: oIdx };
                            setDraft({ ...draft, level3: { ...draft.level3, questions: next } });
                          }}
                          title="Mark as correct answer"
                          className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                            isCorrect
                              ? 'bg-emerald-500 text-white shadow-sm'
                              : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                          }`}
                        >
                          {isCorrect ? '✓ Correct' : 'Set Correct'}
                        </button>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const next = [...draft.level3.questions];
                            const opts = [...q.options];
                            opts[oIdx] = e.target.value;
                            next[qIdx] = { ...q, options: opts };
                            setDraft({ ...draft, level3: { ...draft.level3, questions: next } });
                          }}
                          className={`w-full rounded-lg border bg-white px-2.5 py-1.5 text-xs ${
                            isCorrect ? 'border-emerald-400 font-semibold' : 'border-rose-100'
                          }`}
                        />
                      </div>
                    );
                  })}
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
              <span className="text-xs text-rose-700">
                {draft.level3.videoUrl ? 'Video uploaded ✓' : 'No video uploaded yet'}
              </span>
            </div>
            {draft.level3.videoUrl && (
              <video
                src={draft.level3.videoUrl}
                controls
                playsInline
                preload="metadata"
                className="max-h-56 w-full max-w-md rounded-xl border border-rose-200 bg-black"
              />
            )}
            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-1">
                Video Caption
              </label>
              <input
                type="text"
                value={draft.level3.caption}
                onChange={(e) =>
                  setDraft({ ...draft, level3: { ...draft.level3, caption: e.target.value } })
                }
                className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
              />
            </div>
            {renderSectionSaveButton('Level 3')}
          </section>
        )}

        {/* Level 4 */}
        {activeTab === 'level4' && (
          <section className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-romantic text-2xl font-bold text-rose-950">
              Level 4 • Secret Word &amp; Love Letter 💌
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-rose-800 mb-1">
                  Secret Word (She will spell this)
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
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 px-3.5 py-2 text-xs font-bold text-rose-800 cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                {uploadingField === 'l4Audio' ? 'Uploading...' : 'Upload Voice Recording'}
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
              <span className="text-xs text-rose-700">
                {draft.level4.audioUrl ? 'Voice note uploaded ✓' : 'No voice recording yet'}
              </span>
            </div>
            {draft.level4.audioUrl && (
              <audio src={draft.level4.audioUrl} controls className="w-full max-w-md" />
            )}
            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-1">
                Love Letter Title
              </label>
              <input
                type="text"
                value={draft.level4.letterTitle}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    level4: { ...draft.level4, letterTitle: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-1">
                Love Letter Message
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
            {renderSectionSaveButton('Level 4')}
          </section>
        )}

        {/* Level 5 */}
        {activeTab === 'level5' && (
          <section className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-romantic text-2xl font-bold text-rose-950">
              Final Proposal Screen 💍
            </h2>
            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-1">Intro Line</label>
              <input
                type="text"
                value={draft.level5.proposalIntro}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    level5: { ...draft.level5, proposalIntro: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-rose-200 bg-white/90 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-rose-800 mb-1">
                Main Proposal Question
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
                Final Celebration Love Message (Shown after she clicks YES!)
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
            {renderSectionSaveButton('Proposal')}
          </section>
        )}

        {/* Player Progress & Quiz Results */}
        {activeTab === 'results' && (
          <section className="glass-card rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-romantic text-2xl font-bold text-rose-950 flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-rose-600" />
                  Player Progress &amp; Quiz Results
                </h2>
                <p className="text-xs text-rose-700">
                  Check how many levels she completed and which quiz answers were right or wrong.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={resultsUserId}
                onChange={(e) => setResultsUserId(e.target.value)}
                placeholder="Enter Player User ID (e.g. demo)"
                className="flex-1 rounded-xl border border-rose-200 bg-white/90 px-3.5 py-2.5 text-sm font-medium text-rose-950 focus:border-rose-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => fetchPlayerResults(resultsUserId)}
                disabled={resultsLoading}
                className="rose-gold-btn inline-flex items-center justify-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                <RefreshCw className={`h-4 w-4 ${resultsLoading ? 'animate-spin' : ''}`} />
                {resultsLoading ? 'Checking...' : 'Check Results'}
              </button>
            </div>

            {resultsError && (
              <p className="text-xs font-semibold text-rose-600">{resultsError}</p>
            )}

            {resultsData && (
              <div className="space-y-5 pt-2">
                {/* Level Completion Summary */}
                <div className="rounded-2xl border border-rose-200/80 bg-white/75 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-rose-950">
                      Levels Completed: {resultsData.completedLevels.length} / 5
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        resultsData.accepted
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {resultsData.accepted ? '💍 Proposal Accepted: YES ❤️' : 'Proposal: Pending'}
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map((lvl) => {
                      const done = resultsData.completedLevels.includes(lvl);
                      return (
                        <div
                          key={lvl}
                          className={`rounded-xl py-2.5 text-center text-xs font-bold border ${
                            done
                              ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                              : 'bg-rose-50/70 border-rose-200 text-rose-400'
                          }`}
                        >
                          Level {lvl} {done ? '✓' : '•'}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Level 3 Quiz Breakdown */}
                <div className="rounded-2xl border border-rose-200/80 bg-white/75 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-rose-950">
                      Level 3 Quiz Answers
                    </h3>
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">
                        ✓ Correct: {resultsData.quizCorrectCount ?? 0}
                      </span>
                      <span className="rounded-full bg-red-100 px-3 py-1 text-red-700">
                        ✗ Wrong: {resultsData.quizWrongCount ?? 0}
                      </span>
                    </div>
                  </div>

                  {!resultsData.quizAnswers || resultsData.quizAnswers.length === 0 ? (
                    <p className="text-xs text-rose-600">
                      She has not completed the Level 3 quiz yet.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {resultsData.quizAnswers.map((ans, idx) => (
                        <div
                          key={idx}
                          className={`rounded-xl border p-3 text-xs space-y-1 ${
                            ans.isCorrect
                              ? 'border-emerald-200 bg-emerald-50/60'
                              : 'border-red-200 bg-red-50/60'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-bold text-rose-950">
                              Q{idx + 1}: {ans.question}
                            </p>
                            <span
                              className={`shrink-0 rounded-full px-2.5 py-0.5 font-bold ${
                                ans.isCorrect
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-red-500 text-white'
                              }`}
                            >
                              {ans.isCorrect ? '✓ Correct' : '✗ Wrong'}
                            </span>
                          </div>
                          <p className="text-rose-900">
                            <strong>Her Answer:</strong> {ans.selectedOption}
                          </p>
                          {!ans.isCorrect && (
                            <p className="text-emerald-800">
                              <strong>Correct Answer:</strong> {ans.correctOption}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Sticky Bottom Save Bar */}
        <div className="sticky bottom-4 z-40 flex items-center justify-between glass-card rounded-2xl p-4">
          <span className="text-xs sm:text-sm font-semibold text-rose-800">{statusMsg}</span>
          <button
            type="button"
            onClick={() => handleSaveSection()}
            disabled={saving}
            className="rose-gold-btn inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save All Changes'}
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
