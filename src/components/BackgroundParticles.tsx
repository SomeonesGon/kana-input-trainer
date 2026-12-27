import { useEffect, useState, useCallback, useRef, memo } from 'react';
import { useTheme, BackgroundId } from '@/hooks/useTheme';

/** Data describing a single ambient background particle. */
interface Particle {
  id: number;
  left: number;
  top: number;
  size: number;
  delay: number;
  duration: number;
  opacity: number;
  glyph?: string;
  streamText?: string;
  color?: string;
  signalFormation?: SignalFormation;
  subType?: 'deep' | 'twinkle' | 'hero';
  /** Fish symbols that swim in from the sides in the Koi Pond background. */
  koi?: { dir: 'right' | 'left' };
}

interface SignalNode {
  id: number;
  x: number;
  y: number;
  delay: number;
  color: string;
  size: number;
}

interface SignalSegment {
  key: string;
  x: number;
  y: number;
  length: number;
  angle: number;
  delay: number;
  color: string;
}

interface SignalFormation {
  nodes: SignalNode[];
  segments: SignalSegment[];
  heading: readonly [number, number] | null;
}

const GLYPH_GRID_SIZE = 13;
const GLYPH_MIN_SIGNAL_COUNT = 8;
const GLYPH_MAX_SIGNAL_COUNT = 72;
let signalNodeSequence = 0;
const GLYPH_DIRECTIONS = [
  { step: [1, 0] as const, weight: 2 },
  { step: [-1, 0] as const, weight: 2 },
  { step: [0, 1] as const, weight: 2 },
  { step: [0, -1] as const, weight: 2 },
  { step: [1, 1] as const, weight: 1 },
  { step: [1, -1] as const, weight: 1 },
  { step: [-1, 1] as const, weight: 1 },
  { step: [-1, -1] as const, weight: 1 },
];

/**
 * CelebType controls what visual form a celebration particle takes:
 *   streak   – diagonal shooting-star streak (stars / dark)
 *   rise     – particle floats straight upward from the bottom (hearts, sakura, embers, emerald, bloodmoon)
 *   fall     – glyph column falls top→bottom fast (matrix)
 *   burst    – radial starburst radiating from centre (gold, nebula, synthwave, arcade, clouds)
 *   signal   – horizontal, vertical, and diagonal LED links (Glyph Signal)
 */
type CelebType = 'streak' | 'rise' | 'fall' | 'burst' | 'signal';

/** Data describing a single particle in the celebratory level-up shower. */
interface ShowerStar {
  id: number;
  top: number;
  left: number;
  length: number;
  thickness: number;
  delay: number;
  duration: number;
  color: string;
  angle: number;      // used by streak, burst, and signal traces
  distance: number;
  celebType: CelebType;
  glyph?: string;     // used by rise / fall types
  signalFormation?: SignalFormation;
}

const HEART_COUNT = 34; // Multi-layered drifting hearts & sparkles
const STAR_COUNT = 68; // Layered celestial starfield
const CLOUD_COUNT = 18;
const EMBER_COUNT = 24;
const MATRIX_COUNT = 22;
const SYNTH_COUNT = 20;
const GOLD_COUNT = 24;
const SAKURA_COUNT = 24;
const ARCADE_COUNT = 22;
const NEBULA_COUNT = 26;
const EMERALD_COUNT = 24;
const BLOODMOON_COUNT = 24;
const SHOWER_STAR_COUNT = 38; // Heavy meteor shower on level-up

const MATRIX_GLYPHS = [
  '日', 'ﾊ', 'ﾐ', 'ﾋ', 'ｰ', 'ｳ', 'ｼ', 'ﾅ', 'ﾓ', 'ｸ', 'ﾘ',
  'ｱ', 'ｶ', 'ｻ', 'ﾀ', '龍', '電', '道', '気', '夢', '星',
];
const CLOUD_GLYPHS = ['+', '·', '°', '~', '·'];
const CYBER_GLYPHS = ['◆', '▲', '■', '::', '◆'];
const SYNTH_GLYPHS = ['◇', '△', '◇', '+'];
const GOLD_GLYPHS = ['+', '*', '·', '✦'];
const SAKURA_GLYPHS = ['·', '°', '•', '❀', '·'];
const ARCADE_GLYPHS = ['▲', '■', '●', '◆', '+', 'x'];
const NEBULA_GLYPHS = ['·', '⋆', '•', '+', '·'];
const EMERALD_GLYPHS = ['·', '°', '•', '𖡡', '᠅'];
const BLOODMOON_GLYPHS = ['◆', '▲', '·', '•', '◆'];

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function getCanvasSize(canvas: HTMLDivElement | null): { width: number; height: number } {
  const bounds = canvas?.getBoundingClientRect();
  return {
    width: Math.round(bounds?.width || window.innerWidth),
    height: Math.round(bounds?.height || window.innerHeight),
  };
}

const HEART_DEEP_GLYPHS = ['♡', '·', '✧'];
const HEART_MID_GLYPHS = ['♡', '♥', '❥', '♡'];
const HEART_HERO_GLYPHS = ['♥', '♡', '✿'];
const HEART_COLORS = ['#ec4899', '#f472b6', '#db2777', '#fb7185', '#f43f5e'];

function makeHearts(): Particle[] {
  return Array.from({ length: HEART_COUNT }, (_, i) => {
    const roll = Math.random();
    let subType: 'deep' | 'twinkle' | 'hero' = 'twinkle';
    let glyph = HEART_MID_GLYPHS[i % HEART_MID_GLYPHS.length];
    let size = rand(1.05, 1.85);
    let duration = rand(10, 16);
    let opacity = rand(0.45, 0.78);
    let color = HEART_COLORS[i % HEART_COLORS.length];

    if (roll < 0.35) {
      subType = 'deep';
      glyph = HEART_DEEP_GLYPHS[i % HEART_DEEP_GLYPHS.length];
      size = rand(0.65, 1.1);
      duration = rand(14, 22);
      opacity = rand(0.22, 0.42);
      color = '#f9a8d4';
    } else if (roll > 0.85) {
      subType = 'hero';
      glyph = HEART_HERO_GLYPHS[i % HEART_HERO_GLYPHS.length];
      size = rand(1.85, 2.55);
      duration = rand(9, 14);
      opacity = rand(0.65, 0.9);
      color = '#db2777';
    }

    return {
      id: i,
      left: rand(2, 98),
      top: 0,
      size,
      delay: rand(0, 14),
      duration,
      opacity,
      glyph,
      color,
      subType,
    };
  });
}

const DEEP_STAR_GLYPHS = ['·', '•', '⋆'];
const TWINKLE_STAR_GLYPHS = ['✧', '✦', '⋆', '★'];
const HERO_STAR_GLYPHS = ['✦', '✧', '✷'];

const CELESTIAL_COLORS = [
  '#ffffff', // Diamond white
  '#e0f2fe', // Ice blue
  '#bae6fd', // Sky blue
  '#fef08a', // Stellar gold
  '#fef9c3', // Soft starlight
  '#e9d5ff', // Cosmic violet
];

function makeStars(): Particle[] {
  return Array.from({ length: STAR_COUNT }, (_, i) => {
    // 35% deep distant stars, 50% medium twinkling stars, 15% hero cross stars
    const roll = Math.random();
    let subType: 'deep' | 'twinkle' | 'hero' = 'twinkle';
    let glyph = TWINKLE_STAR_GLYPHS[Math.floor(Math.random() * TWINKLE_STAR_GLYPHS.length)];
    let size = rand(0.7, 1.25);
    let duration = rand(2.5, 6);
    let opacity = rand(0.55, 0.9);
    let color = CELESTIAL_COLORS[Math.floor(Math.random() * CELESTIAL_COLORS.length)];

    if (roll < 0.35) {
      subType = 'deep';
      glyph = DEEP_STAR_GLYPHS[Math.floor(Math.random() * DEEP_STAR_GLYPHS.length)];
      size = rand(0.35, 0.65);
      duration = rand(3, 7.5);
      opacity = rand(0.25, 0.55);
      color = '#cbd5e1';
    } else if (roll > 0.85) {
      subType = 'hero';
      glyph = HERO_STAR_GLYPHS[Math.floor(Math.random() * HERO_STAR_GLYPHS.length)];
      size = rand(1.2, 1.85);
      duration = rand(3.5, 8);
      opacity = rand(0.8, 1);
      color = Math.random() > 0.4 ? '#ffffff' : '#bae6fd';
    }

    return {
      id: i,
      left: rand(1, 99),
      top: rand(1, 95),
      size,
      delay: rand(0, 8),
      duration,
      opacity,
      glyph,
      color,
      subType,
    };
  });
}

function makeClouds(): Particle[] {
  return Array.from({ length: CLOUD_COUNT }, (_, i) => ({
    id: i,
    left: rand(3, 96),
    top: rand(4, 88),
    size: rand(1.1, 2.4),
    delay: rand(0, 12),
    duration: rand(12, 22),
    opacity: rand(0.25, 0.55),
    glyph: CLOUD_GLYPHS[i % CLOUD_GLYPHS.length],
  }));
}

function makeEmbers(): Particle[] {
  return Array.from({ length: EMBER_COUNT }, (_, i) => ({
    id: i,
    left: rand(2, 98),
    top: 0,
    size: rand(0.8, 1.8),
    delay: rand(0, 10),
    duration: rand(6, 13),
    opacity: rand(0.45, 0.85),
    glyph: CYBER_GLYPHS[i % CYBER_GLYPHS.length],
  }));
}

function makeMatrixStreams(): Particle[] {
  return Array.from({ length: MATRIX_COUNT }, (_, i) => {
    const streamLen = Math.floor(rand(5, 10));
    const streamText = Array.from({ length: streamLen }, () =>
      MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)]
    ).join('');
    return {
      id: i,
      left: rand(2, 98),
      top: 0,
      size: rand(0.85, 1.3),
      delay: rand(0, 7),
      duration: rand(4, 9),
      opacity: rand(0.65, 0.95),
      streamText,
    };
  });
}

function makeSynthwave(): Particle[] {
  return Array.from({ length: SYNTH_COUNT }, (_, i) => ({
    id: i,
    left: rand(3, 97),
    top: 0,
    size: rand(0.9, 2.0),
    delay: rand(0, 11),
    duration: rand(7, 15),
    opacity: rand(0.4, 0.8),
    glyph: SYNTH_GLYPHS[i % SYNTH_GLYPHS.length],
  }));
}

function makeGoldStars(): Particle[] {
  return Array.from({ length: GOLD_COUNT }, (_, i) => ({
    id: i,
    left: rand(2, 98),
    top: rand(3, 90),
    size: rand(0.8, 1.9),
    delay: rand(0, 6),
    duration: rand(3, 7),
    opacity: rand(0.4, 0.9),
    glyph: GOLD_GLYPHS[i % GOLD_GLYPHS.length],
  }));
}

function makeSakura(): Particle[] {
  return Array.from({ length: SAKURA_COUNT }, (_, i) => ({
    id: i,
    left: rand(2, 98),
    top: 0,
    size: rand(1.0, 2.2),
    delay: rand(0, 12),
    duration: rand(8, 16),
    opacity: rand(0.4, 0.8),
    glyph: SAKURA_GLYPHS[i % SAKURA_GLYPHS.length],
  }));
}

function makeArcade(): Particle[] {
  return Array.from({ length: ARCADE_COUNT }, (_, i) => ({
    id: i,
    left: rand(3, 97),
    top: 0,
    size: rand(0.85, 1.8),
    delay: rand(0, 10),
    duration: rand(7, 14),
    opacity: rand(0.4, 0.85),
    glyph: ARCADE_GLYPHS[i % ARCADE_GLYPHS.length],
  }));
}

function makeNebula(): Particle[] {
  return Array.from({ length: NEBULA_COUNT }, (_, i) => ({
    id: i,
    left: rand(2, 98),
    top: rand(2, 92),
    size: rand(0.7, 1.9),
    delay: rand(0, 8),
    duration: rand(4, 9),
    opacity: rand(0.4, 0.9),
    glyph: NEBULA_GLYPHS[i % NEBULA_GLYPHS.length],
  }));
}

function makeEmerald(): Particle[] {
  return Array.from({ length: EMERALD_COUNT }, (_, i) => ({
    id: i,
    left: rand(2, 98),
    top: 0,
    size: rand(0.9, 2.1),
    delay: rand(0, 12),
    duration: rand(8, 17),
    opacity: rand(0.4, 0.85),
    glyph: EMERALD_GLYPHS[i % EMERALD_GLYPHS.length],
  }));
}

function makeBloodmoon(): Particle[] {
  return Array.from({ length: BLOODMOON_COUNT }, (_, i) => ({
    id: i,
    left: rand(2, 98),
    top: 0,
    size: rand(0.95, 2.2),
    delay: rand(0, 12),
    duration: rand(7, 15),
    opacity: rand(0.45, 0.85),
    glyph: BLOODMOON_GLYPHS[i % BLOODMOON_GLYPHS.length],
  }));
}

/**
 * Unique ambient presets for the unlockable themes. Each preset has its own
 * glyphs, colours, size, speed and CSS motion (see .bg-particle--<id> rules).
 */
interface AmbientPreset {
  count: number;
  glyphs: string[];
  colors: string[];
  size: [number, number];
  duration: [number, number];
  opacity: [number, number];
  /** rise = floats up from the bottom, fall = drifts down from the top, still = fixed spot */
  motion: 'rise' | 'fall' | 'still';
}

/**
 * Streak effect style per background: matching glyphs, colours, aura tint and motion.
 */
interface StreakStyle {
  glyphs: string[];
  colors: string[];
  aura: string;
  motion: 'rise' | 'fall' | 'sway';
}

const DEFAULT_STREAK_STYLE: StreakStyle = {
  glyphs: ['✦', '•', '✧', '◆'],
  colors: ['#f59e0b', '#fbbf24', '#f97316', '#fde68a'],
  aura: '#f59e0b',
  motion: 'rise',
};

const STREAK_STYLES: Partial<Record<BackgroundId, StreakStyle>> = {
  clouds: { glyphs: ['+', '·', '°', '~'], colors: ['#bae6fd', '#7dd3fc', '#e0f2fe'], aura: '#7dd3fc', motion: 'sway' },
  stars: { glyphs: ['✦', '✧', '⋆', '☄'], colors: ['#e0f2fe', '#ffd700', '#ffffff', '#bae6fd'], aura: '#7dd3fc', motion: 'rise' },
  hearts: { glyphs: ['♡', '♥', '❥', '✧'], colors: ['#f472b6', '#ec4899', '#fb7185', '#ffd1e3'], aura: '#ec4899', motion: 'rise' },
  embers: { glyphs: ['◆', '▲', '::', '·'], colors: ['#ff5577', '#ff003c', '#ffd700', '#ff9900'], aura: '#ff003c', motion: 'rise' },
  matrix: { glyphs: ['日', 'ﾊ', 'ﾐ', 'ﾋ', '電', '星'], colors: ['#00ff66', '#39ff14', '#00ffaa'], aura: '#00ff66', motion: 'fall' },
  synthwave: { glyphs: ['◇', '△', '◆', '+'], colors: ['#00f0ff', '#ff007f', '#b942ff', '#fff700'], aura: '#ff007f', motion: 'rise' },
  gold: { glyphs: ['+', '*', '✦', '✧'], colors: ['#ffd700', '#f5c518', '#ffe4a0'], aura: '#ffd700', motion: 'rise' },
  sakura: { glyphs: ['❀', '·', '°', '•'], colors: ['#f9a8d4', '#fda4af', '#fce7f3', '#fbcfe8'], aura: '#f9a8d4', motion: 'fall' },
  arcade: { glyphs: ['▲', '■', '●', '◆', '+', 'x'], colors: ['#39ff14', '#00ffff', '#ff007f', '#ffff00'], aura: '#39ff14', motion: 'rise' },
  nebula: { glyphs: ['·', '⋆', '•', '✦'], colors: ['#c084fc', '#a855f7', '#e879f9', '#38bdf8'], aura: '#c084fc', motion: 'sway' },
  emerald: { glyphs: ['·', '°', '•', '᠅'], colors: ['#4ade80', '#22c55e', '#86efac', '#a7f3d0'], aura: '#4ade80', motion: 'sway' },
  bloodmoon: { glyphs: ['◆', '▲', '·', '•'], colors: ['#ff3344', '#dc2626', '#f87171', '#fbbf24'], aura: '#ff3344', motion: 'fall' },
  arctic: { glyphs: ['❄', '❅', '✦', '·'], colors: ['#a5f3fc', '#7dd3fc', '#e0f2fe', '#c4b5fd'], aura: '#7dd3fc', motion: 'fall' },
  solar: { glyphs: ['☀', '✹', '●', '·'], colors: ['#fb923c', '#facc15', '#fdba74', '#ffedd5'], aura: '#fb923c', motion: 'rise' },
  abyss: { glyphs: ['○', '◦', '·', '°'], colors: ['#22d3ee', '#67e8f9', '#2dd4bf', '#a5f3fc'], aura: '#22d3ee', motion: 'sway' },
  titanium: { glyphs: ['✦', '×', '+', '•'], colors: ['#f97316', '#fb923c', '#94a3b8', '#e2e8f0'], aura: '#f97316', motion: 'rise' },
  cobalt: { glyphs: ['ϟ', '✧', '·', '＋'], colors: ['#38bdf8', '#60a5fa', '#e0f2fe', '#93c5fd'], aura: '#38bdf8', motion: 'fall' },
  amethyst: { glyphs: ['❖', '◇', '✧', '·'], colors: ['#c084fc', '#a855f7', '#e9d5ff', '#f0abfc'], aura: '#c084fc', motion: 'fall' },
  obsidian: { glyphs: ['◢', '▲', '▰', '·'], colors: ['#2dd4bf', '#14b8a6', '#94a3b8', '#e5e7eb'], aura: '#2dd4bf', motion: 'rise' },
  phoenix: { glyphs: ['✹', '❋', '▲', '·'], colors: ['#fb923c', '#f97316', '#ef4444', '#fde68a'], aura: '#ef4444', motion: 'rise' },
  celestial: { glyphs: ['✦', '✧', '⋆', '☄'], colors: ['#fde047', '#facc15', '#e0e7ff', '#ffffff'], aura: '#fde047', motion: 'sway' },
  zenith: { glyphs: ['✺', '☼', '✦', '·'], colors: ['#fde047', '#fef9c3', '#facc15', '#ffffff'], aura: '#fde047', motion: 'rise' },
  koi: { glyphs: ['𓆝', '𓆟', '𓆞', '○'], colors: ['#fdba74', '#f8fafc', '#f87171', '#38bdf8'], aura: '#38bdf8', motion: 'sway' },
  badjoke: { glyphs: ['!', '?', '☺', '★', '●', '▲'], colors: ['#d946ef', '#22c55e', '#ef4444', '#2563eb', '#facc15'], aura: '#d946ef', motion: 'fall' },
  glyph: { glyphs: ['·', '•', '✦', '◆'], colors: ['#f5f5f5', '#ef4444', '#86efac'], aura: '#f5f5f5', motion: 'sway' },
};

/** Theme whose palette each background was designed for: keeps its original colours there. */
const BG_ORIGIN_THEME: Partial<Record<BackgroundId, string>> = {
  clouds: 'light',
  stars: 'dark',
  hearts: 'pink',
  embers: 'cyberpunk',
  matrix: 'matrix',
  synthwave: 'synthwave',
  gold: 'gold',
  sakura: 'sakura',
  arcade: 'arcade',
  nebula: 'nebula',
  emerald: 'emerald',
  bloodmoon: 'bloodmoon',
  glyph: 'glyph',
  arctic: 'arctic',
  solar: 'solar',
  abyss: 'abyss',
  titanium: 'titanium',
  cobalt: 'cobalt',
  amethyst: 'amethyst',
  obsidian: 'obsidian',
  phoenix: 'phoenix',
  celestial: 'celestial',
  zenith: 'zenith',
  koi: 'koi',
  badjoke: 'badjoke',
};

const BG_AMBIENT: Partial<Record<BackgroundId, AmbientPreset>> = {
  arctic: {
    count: 26,
    glyphs: ['❄', '❅', '✦', '·'],
    colors: ['#a5f3fc', '#7dd3fc', '#e0f2fe', '#c4b5fd'],
    size: [0.8, 2.0],
    duration: [11, 20],
    opacity: [0.35, 0.8],
    motion: 'fall',
  },
  solar: {
    count: 22,
    glyphs: ['☀', '✹', '●', '·'],
    colors: ['#fb923c', '#facc15', '#fdba74', '#ffedd5'],
    size: [0.85, 2.1],
    duration: [7, 14],
    opacity: [0.4, 0.85],
    motion: 'rise',
  },
  abyss: {
    count: 28,
    glyphs: ['○', '◦', '·', '°'],
    colors: ['#22d3ee', '#67e8f9', '#2dd4bf', '#a5f3fc'],
    size: [0.7, 1.9],
    duration: [9, 18],
    opacity: [0.35, 0.8],
    motion: 'rise',
  },
  titanium: {
    count: 25,
    glyphs: ['✦', '×', '+', '•'],
    colors: ['#f97316', '#fb923c', '#94a3b8', '#e2e8f0'],
    size: [0.6, 1.4],
    duration: [4, 9],
    opacity: [0.45, 0.9],
    motion: 'rise',
  },
  cobalt: {
    count: 20,
    glyphs: ['ϟ', '✧', '·', '＋'],
    colors: ['#38bdf8', '#60a5fa', '#e0f2fe', '#93c5fd'],
    size: [1.0, 2.3],
    duration: [2.5, 6],
    opacity: [0.5, 0.95],
    motion: 'still',
  },
  amethyst: {
    count: 24,
    glyphs: ['❖', '◇', '✧', '·'],
    colors: ['#c084fc', '#a855f7', '#e9d5ff', '#f0abfc'],
    size: [0.9, 2.2],
    duration: [10, 19],
    opacity: [0.35, 0.85],
    motion: 'fall',
  },
  obsidian: {
    count: 24,
    glyphs: ['◢', '▲', '▰', '·'],
    colors: ['#2dd4bf', '#14b8a6', '#94a3b8', '#e5e7eb'],
    size: [0.8, 1.9],
    duration: [8, 15],
    opacity: [0.3, 0.75],
    motion: 'rise',
  },
  phoenix: {
    count: 26,
    glyphs: ['✹', '❋', '▲', '·'],
    colors: ['#fb923c', '#f97316', '#ef4444', '#fde68a'],
    size: [0.9, 2.2],
    duration: [6, 13],
    opacity: [0.45, 0.9],
    motion: 'rise',
  },
  celestial: {
    count: 26,
    glyphs: ['✦', '✧', '⋆', '☄'],
    colors: ['#fde047', '#facc15', '#e0e7ff', '#ffffff'],
    size: [0.8, 2.0],
    duration: [8, 16],
    opacity: [0.4, 0.9],
    motion: 'still',
  },
  zenith: {
    count: 22,
    glyphs: ['✺', '☼', '✦', '·'],
    colors: ['#fde047', '#fef9c3', '#facc15', '#ffffff'],
    size: [1.1, 2.6],
    duration: [4, 9],
    opacity: [0.35, 0.85],
    motion: 'still',
  },
  koi: {
    count: 26,
    glyphs: ['~', '○', '◦', '❀'],
    colors: ['#e11d48', '#fb7185', '#38bdf8', '#f97316'],
    size: [0.9, 2.0],
    duration: [9, 17],
    opacity: [0.35, 0.8],
    motion: 'rise',
  },
  badjoke: {
    count: 28,
    glyphs: ['!', '?', '☺', '★', '●', '▲'],
    colors: ['#d946ef', '#22c55e', '#ef4444', '#2563eb', '#facc15'],
    size: [0.9, 2.0],
    duration: [7, 13],
    opacity: [0.5, 0.9],
    motion: 'fall',
  },
};

/** Fish symbol frames for the Koi Pond background (cycled to animate swimming). */
const FISH_FRAMES = ['𓆝', '𓆟', '𓆞'] as const;

/** Fish that swim across the pond from the left or right edge. */
function makeKoiFish(): Particle[] {
  return Array.from({ length: 8 }, (_, i) => ({
    id: 1000 + i,
    left: 0,
    top: rand(12, 86),
    size: rand(2.2, 4.6),
    delay: rand(0, 16),
    duration: rand(18, 30),
    opacity: rand(0.6, 0.9),
    koi: { dir: i % 2 === 0 ? 'right' : 'left' },
  }));
}

function makeAmbient(preset: AmbientPreset): Particle[] {
  return Array.from({ length: preset.count }, (_, i) => ({
    id: i,
    left: rand(2, 98),
    top: preset.motion === 'still' ? rand(3, 92) : 0,
    size: rand(preset.size[0], preset.size[1]),
    delay: rand(0, preset.motion === 'still' ? 5 : 12),
    duration: rand(preset.duration[0], preset.duration[1]),
    opacity: rand(preset.opacity[0], preset.opacity[1]),
    glyph: pickGlyph(preset.glyphs, i % preset.glyphs.length),
    color: pickColor(preset.colors, i % preset.colors.length),
  }));
}

function getGlyphSignalCount(width: number, height: number): number {
  return Math.min(
    GLYPH_MAX_SIGNAL_COUNT,
    Math.max(GLYPH_MIN_SIGNAL_COUNT, Math.ceil((width * height) / 32_000))
  );
}

function makeGlyphSignals(width: number, height: number): Particle[] {
  return Array.from({ length: getGlyphSignalCount(width, height) }, (_, i) => ({
    id: i,
    left: 0,
    top: 0,
    size: 1,
    delay: rand(0, 1.8),
    duration: 1,
    opacity: rand(0.24, 0.62),
    signalFormation: makeSignalFormation(width, height),
  }));
}

// ---------------------------------------------------------------------------
// Per-background celebration shower factories
// ---------------------------------------------------------------------------

/** Pick a colour from the palette array, cycling with a safe fallback. */
function pickColor(colors: string[], i: number): string {
  return colors[i % colors.length] || '#ffffff';
}
/** Pick a glyph from the glyph array, cycling with a safe fallback. */
function pickGlyph(glyphs: string[], i: number): string {
  return glyphs[i % glyphs.length] || '';
}

/** Meteor shower — diagonal streaks (stars / dark / default) */
function makeStreakShower(colors: string[]): ShowerStar[] {
  return Array.from({ length: SHOWER_STAR_COUNT }, (_, i) => ({
    id: i,
    celebType: 'streak' as CelebType,
    top: rand(-12, 60),
    left: rand(20, 115),
    length: Math.round(rand(120, 260)),
    thickness: rand(2.2, 3.8),
    delay: rand(0, 2.2),
    duration: rand(0.65, 1.15),
    color: pickColor(colors, i),
    angle: rand(-35, -42),
    distance: Math.round(rand(620, 950)),
  }));
}

/** Rising-particle burst — symbols float from bottom upward (hearts, sakura, embers, emerald, bloodmoon) */
function makeRiseShower(colors: string[], glyphs: string[]): ShowerStar[] {
  return Array.from({ length: SHOWER_STAR_COUNT }, (_, i) => ({
    id: i,
    celebType: 'rise' as CelebType,
    top: rand(80, 110),
    left: rand(1, 99),
    length: 0,
    thickness: rand(1.0, 2.2),
    delay: rand(0, 2.6),
    duration: rand(1.1, 2.1),
    color: pickColor(colors, i),
    angle: rand(-18, 18),
    distance: Math.round(rand(380, 700)),
    glyph: pickGlyph(glyphs, i),
  }));
}

/** Matrix cascade — dense fast-falling glyphs top→bottom */
function makeFallShower(colors: string[], glyphs: string[]): ShowerStar[] {
  return Array.from({ length: SHOWER_STAR_COUNT }, (_, i) => ({
    id: i,
    celebType: 'fall' as CelebType,
    top: rand(-10, 5),
    left: rand(1, 99),
    length: 0,
    thickness: rand(1.0, 1.6),
    delay: rand(0, 1.8),
    duration: rand(0.5, 1.0),
    color: pickColor(colors, i),
    angle: 0,
    distance: Math.round(rand(500, 950)),
    glyph: pickGlyph(glyphs, i),
  }));
}

/** Radial starburst — particles explode outward from screen centre (gold, nebula, synthwave, arcade, clouds) */
function makeBurstShower(colors: string[], glyphs: string[]): ShowerStar[] {
  return Array.from({ length: SHOWER_STAR_COUNT }, (_, i) => ({
    id: i,
    celebType: 'burst' as CelebType,
    top: 50,
    left: 50,
    length: Math.round(rand(6, 18)),
    thickness: rand(1.2, 2.6),
    delay: rand(0, 2.0),
    duration: rand(0.9, 1.8),
    color: pickColor(colors, i),
    angle: (360 / SHOWER_STAR_COUNT) * i + rand(-6, 6),
    distance: Math.round(rand(240, 580)),
    glyph: pickGlyph(glyphs, i),
  }));
}

/** Create a random walk along occupied dots of the fixed CSS dot matrix. */
function makeSignalFormation(width: number, height: number): SignalFormation {
  const gridOrigin = GLYPH_GRID_SIZE / 2;
  const maxColumn = Math.max(0, Math.floor((width - gridOrigin) / GLYPH_GRID_SIZE));
  const maxRow = Math.max(0, Math.floor((height - gridOrigin) / GLYPH_GRID_SIZE));
  const segmentCount = Math.floor(rand(4, 10));
  const nodes: SignalNode[] = [];
  let column = Math.floor(rand(0, maxColumn + 1));
  let row = Math.floor(rand(0, maxRow + 1));
  const visited = new Set([`${column},${row}`]);

  const addNode = (nodeColumn: number, nodeRow: number, index: number) => ({
    id: ++signalNodeSequence,
    x: gridOrigin + nodeColumn * GLYPH_GRID_SIZE,
    y: gridOrigin + nodeRow * GLYPH_GRID_SIZE,
    delay: index * 0.52,
    color: index > 0 && index % 4 === 0 ? '#ef4444' : '#f5f5f5',
    size: rand(3.2, 4.8),
  });
  nodes.push(addNode(column, row, 0));

  for (let i = 0; i < segmentCount; i++) {
    const availableDirections = GLYPH_DIRECTIONS.filter(({ step }) => {
      const nextColumn = column + step[0];
      const nextRow = row + step[1];
      return (
        nextColumn >= 0 &&
        nextColumn <= maxColumn &&
        nextRow >= 0 &&
        nextRow <= maxRow &&
        !visited.has(`${nextColumn},${nextRow}`)
      );
    });
    if (availableDirections.length === 0) break;

    const weightedDirections = availableDirections.flatMap(({ step, weight }) =>
      Array.from({ length: weight }, () => step)
    );
    const direction =
      weightedDirections[Math.floor(Math.random() * weightedDirections.length)] ??
      availableDirections[0]!.step;
    const nextColumn = column + direction[0];
    const nextRow = row + direction[1];
    column = nextColumn;
    row = nextRow;
    visited.add(`${column},${row}`);
    nodes.push(addNode(column, row, i + 1));
  }

  const head = nodes[nodes.length - 1]!;
  const neck = nodes[nodes.length - 2];
  const heading: readonly [number, number] | null = neck
    ? [
        Math.sign(head.x - neck.x),
        Math.sign(head.y - neck.y),
      ]
    : null;
  return { nodes, segments: makeSignalSegments(nodes, true), heading };
}

function makeSignalSegments(
  nodes: SignalNode[],
  animateInOrder = false,
  previousSegments: SignalSegment[] = []
): SignalSegment[] {
  return nodes.slice(0, -1).map((start, index) => {
    const end = nodes[index + 1]!;
    const key = `${start.id}-${end.id}`;
    const previous = previousSegments.find((segment) => segment.key === key);
    return {
      key,
      x: start.x,
      y: start.y - 0.5,
      length: Math.hypot(end.x - start.x, end.y - start.y),
      angle: Math.atan2(end.y - start.y, end.x - start.x) * (180 / Math.PI),
      delay: previous?.delay ?? (animateInOrder ? (index + 1) * 0.52 + 0.12 : 0),
      color: previous?.color ?? start.color,
    };
  });
}

function advanceSignalSnake(
  formation: SignalFormation,
  width: number,
  height: number
): SignalFormation {
  const gridOrigin = GLYPH_GRID_SIZE / 2;
  const maxX = gridOrigin + Math.floor((width - gridOrigin) / GLYPH_GRID_SIZE) * GLYPH_GRID_SIZE;
  const maxY = gridOrigin + Math.floor((height - gridOrigin) / GLYPH_GRID_SIZE) * GLYPH_GRID_SIZE;
  const head = formation.nodes[formation.nodes.length - 1]!;
  const body = formation.nodes.slice(0, -1);
  const validMoves = GLYPH_DIRECTIONS.flatMap(({ step, weight }) => {
    const x = head.x + step[0] * GLYPH_GRID_SIZE;
    const y = head.y + step[1] * GLYPH_GRID_SIZE;
    if (
      x < gridOrigin ||
      x > maxX ||
      y < gridOrigin ||
      y > maxY ||
      body.slice(1).some((node) => node.x === x && node.y === y)
    ) {
      return [];
    }
    return [{ x, y, step, weight }];
  });

  if (validMoves.length === 0) return makeSignalFormation(width, height);

  const continuingMove = validMoves.find(
    ({ step }) =>
      formation.heading !== null &&
      step[0] === formation.heading[0] &&
      step[1] === formation.heading[1]
  );
  const weightedMoves = validMoves.flatMap(({ x, y, step, weight }) =>
    Array.from({ length: weight }, () => ({ x, y, step }))
  );
  const nextPosition =
    continuingMove && Math.random() < 0.55
      ? continuingMove
      : weightedMoves[Math.floor(Math.random() * weightedMoves.length)]!;
  const nextNode: SignalNode = {
    id: ++signalNodeSequence,
    ...nextPosition,
    delay: 0,
    color: signalNodeSequence % 4 === 0 ? '#ef4444' : '#f5f5f5',
    size: rand(3.2, 4.8),
  };
  const nodes = [...formation.nodes.slice(1), nextNode];
  return {
    nodes,
    segments: makeSignalSegments(nodes, false, formation.segments),
    heading: nextPosition.step,
  };
}

/** Multi-node LED routes are composed and lit in sequence during the reward shower. */
function makeSignalShower(width: number, height: number): ShowerStar[] {
  return Array.from({ length: 14 }, (_, i) => ({
    id: i,
    celebType: 'signal' as CelebType,
    top: 0,
    left: 0,
    length: 100,
    thickness: 1,
    delay: rand(0, 1.1),
    duration: 2.8,
    color: '#f5f5f5',
    angle: 0,
    distance: 0,
    signalFormation: makeSignalFormation(width, height),
  }));
}

/** Returns celebration shower particles tuned to the active background effect */
function makeShowerStars(
  effectiveBackground: BackgroundId,
  width: number,
  height: number
): ShowerStar[] {
  switch (effectiveBackground) {
    case 'glyph':
      return makeSignalShower(width, height);
    // ── Diagonal meteor streaks ─────────────────────────────────────────────
    case 'stars':
      return makeStreakShower(['#38bdf8', '#60a5fa', '#93c5fd', '#e0f2fe', '#ffd700', '#ffffff']);

    // ── Upward rising particles ─────────────────────────────────────────────
    case 'hearts':
      return makeRiseShower(
        ['#f472b6', '#ec4899', '#fb7185', '#ffd1e3', '#ffffff'],
        ['♡', '♡', '♡', '·', '°'],
      );
    case 'sakura':
      return makeRiseShower(
        ['#f9a8d4', '#fda4af', '#fce7f3', '#fbcfe8', '#ffffff'],
        ['❀', '·', '°', '❀', '•'],
      );
    case 'embers':
      return makeRiseShower(
        ['#ff5577', '#ff003c', '#ffd700', '#ff9900', '#ffffff'],
        ['◆', '▲', '·', '◆', '::'],
      );
    case 'emerald':
      return makeRiseShower(
        ['#4ade80', '#22c55e', '#86efac', '#a7f3d0', '#ffffff'],
        ['·', '°', '•', '᠅', '·'],
      );
    case 'bloodmoon':
      return makeRiseShower(
        ['#ff3344', '#dc2626', '#f87171', '#fbbf24', '#7f1d1d'],
        ['◆', '▲', '·', '•', '◆'],
      );
    case 'clouds':
      return makeRiseShower(
        ['#bae6fd', '#7dd3fc', '#e0f2fe', '#f0f9ff', '#ffffff'],
        ['+', '·', '°', '~', '·'],
      );

    // ── Matrix — fast falling columns ───────────────────────────────────────
    case 'matrix':
      return makeFallShower(
        ['#00ff66', '#39ff14', '#00ffaa', '#00ff88', '#ffffff'],
        ['日', 'ﾊ', 'ﾐ', 'ﾋ', 'ｰ', 'ｳ', 'ｼ', 'ﾅ', '星', '電', '龍', '気'],
      );

    // ── Radial burst from centre ────────────────────────────────────────────
    case 'synthwave':
      return makeBurstShower(
        ['#00f0ff', '#ff007f', '#b942ff', '#05d9e8', '#fff700', '#ffffff'],
        ['◇', '△', '◆', '+'],
      );
    case 'gold':
      return makeBurstShower(
        ['#ffd700', '#f5c518', '#ffe4a0', '#fbbf24', '#ffffff'],
        ['+', '*', '·', '✦', '✧'],
      );
    case 'arcade':
      return makeBurstShower(
        ['#39ff14', '#00ffff', '#ff007f', '#ffff00', '#ff4500', '#ffffff'],
        ['▲', '■', '●', '◆', '+', 'x'],
      );
    case 'nebula':
      return makeBurstShower(
        ['#c084fc', '#a855f7', '#e879f9', '#38bdf8', '#818cf8', '#ffffff'],
        ['·', '⋆', '•', '+', '·'],
      );

    // ── Unique showers for the unlockable themes ────────────────────────────
    case 'arctic':
      return makeFallShower(
        ['#a5f3fc', '#7dd3fc', '#e0f2fe', '#c4b5fd', '#ffffff'],
        ['❄', '❅', '✦', '·'],
      );
    case 'solar':
      return makeRiseShower(
        ['#fb923c', '#facc15', '#fdba74', '#ffedd5'],
        ['☀', '✹', '●', '·'],
      );
    case 'abyss':
      return makeRiseShower(
        ['#22d3ee', '#67e8f9', '#2dd4bf', '#a5f3fc'],
        ['○', '◦', '·', '°'],
      );
    case 'titanium':
      return makeBurstShower(
        ['#f97316', '#fb923c', '#94a3b8', '#e2e8f0'],
        ['✦', '×', '+', '•'],
      );
    case 'cobalt':
      return makeBurstShower(
        ['#38bdf8', '#60a5fa', '#e0f2fe', '#93c5fd'],
        ['ϟ', '✧', '·', '＋'],
      );
    case 'amethyst':
      return makeFallShower(
        ['#c084fc', '#a855f7', '#e9d5ff', '#f0abfc'],
        ['❖', '◇', '✧', '·'],
      );
    case 'obsidian':
      return makeRiseShower(
        ['#2dd4bf', '#14b8a6', '#94a3b8', '#e5e7eb'],
        ['◢', '▲', '▰', '·'],
      );
    case 'phoenix':
      return makeRiseShower(
        ['#fb923c', '#f97316', '#ef4444', '#fde68a'],
        ['✹', '❋', '▲', '·'],
      );
    case 'celestial':
      return makeStreakShower(['#fde047', '#facc15', '#e0e7ff', '#ffffff']);
    case 'zenith':
      return makeBurstShower(
        ['#fde047', '#fef9c3', '#facc15', '#ffffff'],
        ['✺', '☼', '✦', '·'],
      );
    case 'koi':
      return makeRiseShower(
        ['#e11d48', '#fb7185', '#38bdf8', '#f97316'],
        ['~', '○', '◦', '❀'],
      );
    case 'badjoke':
      return makeFallShower(
        ['#d946ef', '#22c55e', '#ef4444', '#2563eb', '#facc15'],
        ['!', '?', '☺', '★', '●', '▲'],
      );

    // ── Default fallback ────────────────────────────────────────────────────
    default:
      return makeStreakShower(['#38bdf8', '#60a5fa', '#93c5fd', '#e0f2fe', '#ffd700', '#ffffff']);
  }
}

interface ParticleLayer {
  bg: BackgroundId;
  particles: Particle[];
  key: number;
  width: number;
  height: number;
}

interface CelebrationBatch {
  id: number;
  stars: ShowerStar[];
}

function buildParticlesForBackground(bg: BackgroundId, width: number, height: number): Particle[] {
  switch (bg) {
    case 'clouds':
      return makeClouds();
    case 'stars':
      return makeStars();
    case 'hearts':
      return makeHearts();
    case 'embers':
      return makeEmbers();
    case 'matrix':
      return makeMatrixStreams();
    case 'synthwave':
      return makeSynthwave();
    case 'gold':
      return makeGoldStars();
    case 'sakura':
      return makeSakura();
    case 'arcade':
      return makeArcade();
    case 'nebula':
      return makeNebula();
    case 'emerald':
      return makeEmerald();
    case 'bloodmoon':
      return makeBloodmoon();
    case 'glyph':
      return makeGlyphSignals(width, height);
    case 'arctic':
    case 'solar':
    case 'abyss':
    case 'titanium':
    case 'cobalt':
    case 'amethyst':
    case 'obsidian':
    case 'phoenix':
    case 'celestial':
    case 'zenith':
    case 'badjoke': {
      const preset = BG_AMBIENT[bg];
      return preset ? makeAmbient(preset) : makeClouds();
    }
    case 'koi': {
      const preset = BG_AMBIENT.koi;
      return [...(preset ? makeAmbient(preset) : []), ...makeKoiFish()];
    }
    default:
      return makeClouds();
  }
}

const LayerParticle = memo(function LayerParticle({
  bg,
  p,
  useOriginal,
}: {
  bg: BackgroundId;
  p: Particle;
  useOriginal: boolean;
}) {
  if (bg === 'koi' && p.koi) {
    return (
      <span
        className={`bg-particle koi-swimmer koi-swimmer--${p.koi.dir}${
          useOriginal ? '' : ' bg-particle--palette'
        }`}
        style={
          {
            top: `${p.top}%`,
            fontSize: `${p.size}rem`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            '--particle-opacity': p.opacity,
            ...(useOriginal
              ? {}
              : { '--particle-color': `var(--bg-p${(p.id % 4) + 1})` }),
            // Fish glyphs face left, so flip only the fish that swim to the right
            '--koi-flip': p.koi.dir === 'right' ? -1 : 1,
          } as React.CSSProperties
        }
      >
        <span className="koi-swimmer-inner">
          <span className="koi-swimmer-symbol" aria-hidden="true">
            {FISH_FRAMES.map((frame, index) => (
              <span
                key={frame}
                className="koi-fish-frame"
                style={{ animationDelay: `${-index * 0.4}s` }}
              >
                {frame}
              </span>
            ))}
          </span>
        </span>
      </span>
    );
  }

  if (bg === 'matrix') {
          return (
            <div
              key={p.id}
              className="bg-particle bg-particle--matrix-stream"
              style={
                {
                  left: `${p.left}%`,
                  fontSize: `${p.size}rem`,
                  animationDelay: `${p.delay}s`,
                  animationDuration: `${p.duration}s`,
                  '--particle-opacity': p.opacity,
                } as React.CSSProperties
              }
            >
              {p.streamText}
            </div>
          );
        }

        let particleClass = 'bg-particle--cloud';
        if (bg === 'hearts') {
          particleClass = `bg-particle--heart bg-particle--heart-${p.subType ?? 'twinkle'}`;
        } else if (bg === 'stars') {
          particleClass = `bg-particle--star bg-particle--star-${p.subType ?? 'twinkle'}`;
        } else if (bg === 'embers') particleClass = 'bg-particle--ember';
        else if (bg === 'synthwave') particleClass = 'bg-particle--synth';
        else if (bg === 'gold') particleClass = 'bg-particle--gold';
        else if (bg === 'sakura') particleClass = 'bg-particle--sakura';
        else if (bg === 'arcade') particleClass = 'bg-particle--arcade';
        else if (bg === 'nebula') particleClass = 'bg-particle--nebula';
        else if (bg === 'emerald') particleClass = 'bg-particle--emerald';
        else if (bg === 'bloodmoon') particleClass = 'bg-particle--bloodmoon';
        else if (bg === 'arctic' || bg === 'solar' || bg === 'abyss' || bg === 'titanium'
          || bg === 'cobalt' || bg === 'amethyst' || bg === 'obsidian' || bg === 'phoenix'
          || bg === 'celestial' || bg === 'zenith' || bg === 'koi' || bg === 'badjoke') {
          particleClass = `bg-particle--${bg}`;
        }

        const styleObj: Record<string, string | number> = {
          left: `${p.left}%`,
          fontSize: `${p.size}rem`,
          animationDelay: `${p.delay}s`,
          animationDuration: `${p.duration}s`,
          '--particle-opacity': p.opacity,
        };

        if (!useOriginal) {
          // Other palette: recolour the effect from the active palette (see --bg-p1..4)
          styleObj['--particle-color'] = `var(--bg-p${(p.id % 4) + 1})`;
        } else if (p.color) {
          // Matching palette: keep the original per-particle colour exactly
          styleObj.color = p.color;
        }

        if (p.top > 0) {
          styleObj.top = `${p.top}%`;
        }

  return (
    <span
      key={p.id}
      className={`bg-particle ${particleClass}${useOriginal ? '' : ' bg-particle--palette'}`}
      style={styleObj as React.CSSProperties}
    >
      {p.glyph}
    </span>
  );
});

/**
 * One Glyph Signal path. It owns its own move timer and formation state, so a
 * move re-renders only this path instead of the whole background layer.
 */
const GlyphPathParticle = memo(function GlyphPathParticle({
  particle,
  width,
  height,
}: {
  particle: Particle;
  width: number;
  height: number;
}) {
  const [formation, setFormation] = useState<SignalFormation | undefined>(
    particle.signalFormation
  );

  useEffect(() => {
    if (!particle.signalFormation) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    const scheduleMove = (delay: number) => {
      timer = setTimeout(() => {
        if (cancelled) return;
        setFormation((current) =>
          current ? advanceSignalSnake(current, width, height) : current
        );
        scheduleMove(rand(800, 1350));
      }, delay);
    };

    scheduleMove(rand(0, 5000));
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [particle, width, height]);

  return (
    <div
      className="bg-particle bg-particle--glyph-path"
      style={
        {
          left: '0',
          top: '0',
          '--path-opacity': particle.opacity,
          '--path-delay': `${particle.delay}s`,
        } as React.CSSProperties
      }
    >
      {formation?.segments.map((segment) => (
        <span
          key={segment.key}
          className="glyph-led-segment"
          style={
            {
              left: `${segment.x}px`,
              top: `${segment.y}px`,
              width: `${segment.length}px`,
              '--led-angle': `${segment.angle}deg`,
              '--led-delay': `${segment.delay + 0.12}s`,
              '--led-color': segment.color,
            } as React.CSSProperties
          }
        />
      ))}
      {formation?.nodes.map((node) => (
        <span
          key={node.id}
          className="glyph-led-node"
          style={
            {
              left: `${node.x}px`,
              top: `${node.y}px`,
              width: `${node.size}px`,
              height: `${node.size}px`,
              '--led-delay': `${node.delay}s`,
              '--led-color': node.color,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
});

function renderLayerParticles(layer: ParticleLayer, animClass: string, useOriginal: boolean) {
  const { bg, particles, key, width, height } = layer;
  return (
    <div key={key} className={`bg-particles-layer ${animClass}`}>
      {bg === 'glyph'
        ? particles.map((p) => (
            <GlyphPathParticle key={p.id} particle={p} width={width} height={height} />
          ))
        : particles.map((p) => (
            <LayerParticle key={p.id} bg={bg} p={p} useOriginal={useOriginal} />
          ))}

      {/* Occasional shooting stars in ambient star background */}
      {bg === 'stars' && (
        <>
          <div className="shooting-star shooting-star--1" />
          <div className="shooting-star shooting-star--2" />
          <div className="shooting-star shooting-star--3" />
          <div className="shooting-star shooting-star--4" />
        </>
      )}
    </div>
  );
}

/**
 * BackgroundParticles
 *
 * Renders dynamic ambient background animations according to effectiveBackground
 * and smoothly cross-morphs the previous background layer into the new one.
 * On Level-Up, triggers a celebratory shower streaking across the sky!
 */
export default function BackgroundParticles() {
  const {
    theme,
    effectiveBackground,
    levelUpTick = 0,
    streakIntensity = 0,
    streakBreakTick = 0,
  } = useTheme();
  const [activeLayer, setActiveLayer] = useState<ParticleLayer | null>(null);
  const [outgoingLayer, setOutgoingLayer] = useState<ParticleLayer | null>(null);
  const [isEntering, setIsEntering] = useState(false);
  const [celebrationBatches, setCelebrationBatches] = useState<CelebrationBatch[]>([]);
  const [streakSparks, setStreakSparks] = useState<Particle[]>([]);
  const [activeBreakTick, setActiveBreakTick] = useState<number>(0);
  const [mounted, setMounted] = useState(false);

  const backgroundCanvasRef = useRef<HTMLDivElement>(null);
  const layerSeqRef = useRef(0);
  const activeLayerRef = useRef<ParticleLayer | null>(null);
  const morphTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const effectiveBgRef = useRef<BackgroundId>(effectiveBackground);
  effectiveBgRef.current = effectiveBackground;
  const batchIdRef = useRef(0);
  const batchTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    setMounted(true);
    return () => {
      if (morphTimerRef.current) clearTimeout(morphTimerRef.current);
      batchTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  // Streak sparks follow the active background's glyphs, colours and motion
  useEffect(() => {
    const style = STREAK_STYLES[effectiveBackground] ?? DEFAULT_STREAK_STYLE;
    setStreakSparks(
      Array.from({ length: 20 }, (_, i) => ({
        id: i,
        left: rand(3, 97),
        top: 0,
        size: rand(0.65, 1.35),
        delay: rand(0, 6),
        duration: rand(3.5, 7.5),
        opacity: rand(0.35, 0.85),
        glyph: pickGlyph(style.glyphs, i),
        color: pickColor(style.colors, i),
      }))
    );
  }, [effectiveBackground]);

  useEffect(() => {
    if (!mounted) return;
    const prev = activeLayerRef.current;
    if (prev && prev.bg === effectiveBackground) return;

    const { width, height } = getCanvasSize(backgroundCanvasRef.current);
    const nextLayer: ParticleLayer = {
      bg: effectiveBackground,
      particles: buildParticlesForBackground(effectiveBackground, width, height),
      key: ++layerSeqRef.current,
      width,
      height,
    };
    activeLayerRef.current = nextLayer;

    if (prev) {
      // Cross-morph: keep the old particle layer alive and dissolve it into the new one
      setOutgoingLayer(prev);
      setIsEntering(true);
      setActiveLayer(nextLayer);

      if (morphTimerRef.current) clearTimeout(morphTimerRef.current);
      morphTimerRef.current = setTimeout(() => {
        setOutgoingLayer(null);
        setIsEntering(false);
        morphTimerRef.current = null;
      }, 1700);
    } else {
      setIsEntering(false);
      setActiveLayer(nextLayer);
    }
  }, [effectiveBackground, mounted]);

  // Rebuild glyph signal paths when the canvas size changes. Each path manages its
  // own move timer, so no shared timers or parent re-renders are needed here.
  useEffect(() => {
    if (!mounted || effectiveBackground !== 'glyph') return;

    let resizeTimer: ReturnType<typeof setTimeout>;
    let canvasSize = getCanvasSize(backgroundCanvasRef.current);
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const nextSize = getCanvasSize(backgroundCanvasRef.current);
        if (nextSize.width === canvasSize.width && nextSize.height === canvasSize.height) return;
        canvasSize = nextSize;
        const nextLayer: ParticleLayer = {
          bg: 'glyph',
          particles: makeGlyphSignals(nextSize.width, nextSize.height),
          key: ++layerSeqRef.current,
          width: nextSize.width,
          height: nextSize.height,
        };
        activeLayerRef.current = nextLayer;
        setActiveLayer(nextLayer);
      }, 120);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    if (backgroundCanvasRef.current) resizeObserver.observe(backgroundCanvasRef.current);
    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(resizeTimer);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [effectiveBackground, mounted]);

  // Spawn a new independent celebration batch on each level-up;
  // previous batches stay alive until their own 3.8s animation finishes, even if
  // the theme changes or another level-up triggers concurrently.
  useEffect(() => {
    if (!mounted || levelUpTick <= 0) return;

    const batchId = ++batchIdRef.current;
    const { width, height } = getCanvasSize(backgroundCanvasRef.current);
    const stars = makeShowerStars(effectiveBgRef.current, width, height);
    setCelebrationBatches((prev) => [...prev, { id: batchId, stars }]);

    const timer = setTimeout(() => {
      setCelebrationBatches((prev) => prev.filter((b) => b.id !== batchId));
      batchTimersRef.current = batchTimersRef.current.filter((t) => t !== timer);
    }, 3800);
    batchTimersRef.current.push(timer);
  }, [levelUpTick, mounted]);

  // Trigger a brief crimson flash across the background when a 20+ streak is broken
  useEffect(() => {
    if (!mounted || streakBreakTick <= 0) return;
    setActiveBreakTick(streakBreakTick);
    const timer = setTimeout(() => {
      setActiveBreakTick(0);
    }, 950);
    return () => clearTimeout(timer);
  }, [streakBreakTick, mounted]);

  if (!mounted || !activeLayer) return null;

  const hasStreak = streakIntensity > 0;
  const visibleSparkCount = hasStreak ? Math.min(streakSparks.length, Math.round(4 + streakIntensity * 16)) : 0;
  const streakStyle = STREAK_STYLES[effectiveBackground] ?? DEFAULT_STREAK_STYLE;
  const useOriginalColors = BG_ORIGIN_THEME[effectiveBackground] === theme;

  return (
    <div
      ref={backgroundCanvasRef}
      className={`bg-particles ${hasStreak ? 'has-streak' : ''}`}
      style={
        {
          '--streak-intensity': streakIntensity,
          '--streak-aura-color': useOriginalColors ? streakStyle.aura : 'var(--bg-p1)',
        } as React.CSSProperties
      }
      aria-hidden="true"
    >
      {hasStreak && <div className="bg-streak-aura" />}
      {activeBreakTick > 0 && (
        <div key={`break-flash-${activeBreakTick}`} className="bg-streak-break-flash" />
      )}
      {outgoingLayer &&
        renderLayerParticles(
          outgoingLayer,
          'bg-particles-layer--leaving',
          BG_ORIGIN_THEME[outgoingLayer.bg] === theme
        )}
      {renderLayerParticles(
        activeLayer,
        isEntering ? 'bg-particles-layer--entering' : '',
        useOriginalColors
      )}

      {/* Incremental rising streak sparks when user has a 20+ correct streak */}
      {hasStreak &&
        streakSparks.slice(0, visibleSparkCount).map((sp) => (
          <span
            key={`streak-spark-${sp.id}`}
            className={`bg-particle bg-particle--streak-spark bg-particle--streak-spark-${streakStyle.motion}`}
            style={
              {
                left: `${sp.left}%`,
                fontSize: `${(sp.size * (0.85 + streakIntensity * 0.45)).toFixed(2)}rem`,
                animationDelay: `${sp.delay}s`,
                animationDuration: `${Math.max(1.8, sp.duration * (1 - streakIntensity * 0.45)).toFixed(2)}s`,
                '--particle-opacity': Math.min(0.95, sp.opacity * (0.55 + streakIntensity * 0.55)),
                // Original streak colours on the matching palette; otherwise follow the active palette
                '--streak-color': useOriginalColors
                  ? sp.color ?? streakStyle.aura
                  : `var(--bg-p${(sp.id % 4) + 1})`,
              } as React.CSSProperties
            }
          >
            {sp.glyph}
          </span>
        ))}

      {/* Celebration Showers on Level-Up — each batch plays to completion independently */}
      {celebrationBatches.map((batch) => (
        <div key={`batch-${batch.id}`} className="shower-container" aria-hidden="true">
          <div
            className={`shower-sky-glow shower-sky-glow--${
              batch.stars[0]?.celebType ?? 'streak'
            }`}
          />
          {batch.stars.map((s) => {
            if (s.celebType === 'streak') {
              // Diagonal shooting-star streak (stars / dark)
              return (
                <div
                  key={`shower-${batch.id}-${s.id}`}
                  className="shower-star shower-star--streak"
                  style={
                    {
                      top: `${s.top}%`,
                      left: `${s.left}%`,
                      width: `${s.length}px`,
                      height: `${s.thickness}px`,
                      '--shower-color': s.color,
                      '--shower-delay': `${s.delay}s`,
                      '--shower-duration': `${s.duration}s`,
                      '--shower-angle': `${s.angle}deg`,
                      '--shower-distance': `${s.distance}px`,
                      '--shower-thickness': `${s.thickness}px`,
                    } as React.CSSProperties
                  }
                />
              );
            }

            if (s.celebType === 'rise') {
              // Symbol floats upward with slight horizontal drift
              return (
                <span
                  key={`shower-${batch.id}-${s.id}`}
                  className="shower-star shower-star--rise"
                  style={
                    {
                      top: `${s.top}%`,
                      left: `${s.left}%`,
                      fontSize: `${s.thickness}rem`,
                      '--shower-color': s.color,
                      '--shower-delay': `${s.delay}s`,
                      '--shower-duration': `${s.duration}s`,
                      '--shower-drift': `${s.angle}deg`,
                      '--shower-distance': `${s.distance}px`,
                    } as React.CSSProperties
                  }
                >
                  {s.glyph}
                </span>
              );
            }

            if (s.celebType === 'fall') {
              // Glyph drops fast top→bottom (matrix cascade)
              return (
                <span
                  key={`shower-${batch.id}-${s.id}`}
                  className="shower-star shower-star--fall"
                  style={
                    {
                      top: `${s.top}%`,
                      left: `${s.left}%`,
                      fontSize: `${s.thickness}rem`,
                      '--shower-color': s.color,
                      '--shower-delay': `${s.delay}s`,
                      '--shower-duration': `${s.duration}s`,
                      '--shower-distance': `${s.distance}px`,
                    } as React.CSSProperties
                  }
                >
                  {s.glyph}
                </span>
              );
            }

            if (s.celebType === 'burst') {
              // Particle radiates outward from screen centre
              return (
                <span
                  key={`shower-${batch.id}-${s.id}`}
                  className="shower-star shower-star--burst"
                  style={
                    {
                      top: `${s.top}%`,
                      left: `${s.left}%`,
                      fontSize: `${s.length}px`,
                      '--shower-color': s.color,
                      '--shower-delay': `${s.delay}s`,
                      '--shower-duration': `${s.duration}s`,
                      '--shower-angle': `${s.angle}deg`,
                      '--shower-distance': `${s.distance}px`,
                    } as React.CSSProperties
                  }
                >
                  {s.glyph}
                </span>
              );
            }

            if (s.celebType === 'signal') {
              return (
                <div
                  key={`shower-${batch.id}-${s.id}`}
                  className="shower-star shower-star--signal"
                  style={
                    {
                      top: '0',
                      left: '0',
                      '--path-delay': `${s.delay}s`,
                    } as React.CSSProperties
                  }
                >
                  {s.signalFormation?.segments.map((segment, i) => (
                    <span
                      key={`segment-${i}`}
                      className="glyph-led-segment glyph-led-segment--shower"
                      style={
                        {
                          left: `${segment.x}px`,
                          top: `${segment.y}px`,
                          width: `${segment.length}px`,
                          '--led-angle': `${segment.angle}deg`,
                          '--led-delay': `${s.delay + segment.delay + 0.12}s`,
                          '--led-color': segment.color,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                  {s.signalFormation?.nodes.map((node, i) => (
                    <span
                      key={`node-${i}`}
                      className="glyph-led-node glyph-led-node--shower"
                      style={
                        {
                          left: `${node.x}px`,
                          top: `${node.y}px`,
                          width: `${node.size}px`,
                          height: `${node.size}px`,
                          '--led-delay': `${s.delay + node.delay}s`,
                          '--led-color': node.color,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>
              );
            }

            return null;
          })}
        </div>
      ))}
    </div>
  );
}
