import type { ThemeId } from '@/types/universe';

export interface UniverseTheme {
  id: ThemeId;
  name: string;
  previewColor: string;
  backgroundGradient: string;
  orb1: string;
  orb2: string;
  orb3: string;
  isDark?: boolean;
  symbols: string[];
}

export const UNIVERSE_THEMES: Record<ThemeId, UniverseTheme> = {
  'rose-pink': {
    id: 'rose-pink',
    name: 'Romantic Pink (Default)',
    previewColor: 'linear-gradient(135deg, #fda4af, #f472b6)',
    backgroundGradient: 'linear-gradient(135deg, #fff1f5 0%, #ffe4e6 40%, #fbcfe8 75%, #fff5f7 100%)',
    orb1: 'bg-rose-300/35',
    orb2: 'bg-pink-300/35',
    orb3: 'bg-rose-200/35',
    symbols: ['❤️', '💖', '🌸', '✨', '💕', '🦋'],
  },
  'lavender-dream': {
    id: 'lavender-dream',
    name: 'Lavender Dream',
    previewColor: 'linear-gradient(135deg, #d8b4fe, #a855f7)',
    backgroundGradient: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 45%, #e9d5ff 80%, #fdf4ff 100%)',
    orb1: 'bg-purple-300/35',
    orb2: 'bg-fuchsia-300/30',
    orb3: 'bg-indigo-200/30',
    symbols: ['💜', '✨', '🦋', '🌸', '💫', '🔮'],
  },
  'midnight-stars': {
    id: 'midnight-stars',
    name: 'Midnight Starlight',
    previewColor: 'linear-gradient(135deg, #1e1b4b, #be185d)',
    backgroundGradient: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 45%, #3b0764 80%, #1e1b4b 100%)',
    orb1: 'bg-rose-500/25',
    orb2: 'bg-purple-500/25',
    orb3: 'bg-amber-400/20',
    isDark: true,
    symbols: ['✨', '🌙', '💫', '💖', '⭐', '🌹'],
  },
  'golden-sunset': {
    id: 'golden-sunset',
    name: 'Golden Sunset',
    previewColor: 'linear-gradient(135deg, #fdba74, #fb7185)',
    backgroundGradient: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 40%, #fecdd3 80%, #fef3c7 100%)',
    orb1: 'bg-amber-300/35',
    orb2: 'bg-rose-300/30',
    orb3: 'bg-orange-200/35',
    symbols: ['🌅', '🧡', '✨', '🌸', '💛', '🦋'],
  },
  'crimson-velvet': {
    id: 'crimson-velvet',
    name: 'Crimson Velvet',
    previewColor: 'linear-gradient(135deg, #e11d48, #881337)',
    backgroundGradient: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 40%, #fecdd3 75%, #fff7ed 100%)',
    orb1: 'bg-red-400/30',
    orb2: 'bg-rose-400/30',
    orb3: 'bg-amber-200/35',
    symbols: ['❤️', '🌹', '🍷', '✨', '💋', '💍'],
  },
  'mint-blossom': {
    id: 'mint-blossom',
    name: 'Mint & Blossom',
    previewColor: 'linear-gradient(135deg, #6ee7b7, #f9a8d4)',
    backgroundGradient: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 38%, #fce7f3 78%, #fff1f2 100%)',
    orb1: 'bg-emerald-300/30',
    orb2: 'bg-pink-300/30',
    orb3: 'bg-teal-200/30',
    symbols: ['🌸', '🌿', '💕', '🦋', '✨', '🌷'],
  },
};

export const THEME_LIST: UniverseTheme[] = Object.values(UNIVERSE_THEMES);
