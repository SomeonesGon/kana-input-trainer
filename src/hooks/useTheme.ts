import { createContext, useContext } from 'react';

/** Available visual themes including unlockables. */
export type Theme =
  | 'light'
  | 'dark'
  | 'pink'
  | 'cyberpunk'
  | 'matrix'
  | 'synthwave'
  | 'gold'
  | 'sakura'
  | 'arcade'
  | 'nebula'
  | 'emerald'
  | 'bloodmoon'
  | 'arctic'
  | 'solar'
  | 'abyss'
  | 'titanium'
  | 'cobalt'
  | 'amethyst'
  | 'obsidian'
  | 'phoenix'
  | 'celestial'
  | 'zenith'
  | 'koi'
  | 'badjoke'
  | 'glyph';

/** Secret theme identifiers with their own unlock conditions. */
export type SecretUnlockId = 'koi' | 'badJoke';

/** Whether each secret theme is unlocked for the current player. */
export type SecretUnlockState = Partial<Record<SecretUnlockId, boolean>>;

/** Streak needed to reach the highest streak tier and unlock its theme reward. */
export const TOP_STREAK_TIER_UNLOCK_STREAK = 80;

/** Available font styles including unlockables and 'theme' (auto-sync). */
export type FontId =
  | 'theme'
  | 'default'
  | 'rounded'
  | 'terminal'
  | 'matrix'
  | 'synthwave'
  | 'gold'
  | 'sakura'
  | 'arcade'
  | 'nebula'
  | 'emerald'
  | 'bloodmoon'
  | 'arctic'
  | 'solar'
  | 'abyss'
  | 'titanium'
  | 'cobalt'
  | 'amethyst'
  | 'obsidian'
  | 'phoenix'
  | 'celestial'
  | 'zenith'
  | 'koi'
  | 'badjoke'
  | 'glyph';

/** Available background particle effects including unlockables and 'theme' (auto-sync). */
export type BackgroundId =
  | 'theme'
  | 'clouds'
  | 'stars'
  | 'hearts'
  | 'embers'
  | 'matrix'
  | 'synthwave'
  | 'gold'
  | 'sakura'
  | 'arcade'
  | 'nebula'
  | 'emerald'
  | 'bloodmoon'
  | 'arctic'
  | 'solar'
  | 'abyss'
  | 'titanium'
  | 'cobalt'
  | 'amethyst'
  | 'obsidian'
  | 'phoenix'
  | 'celestial'
  | 'zenith'
  | 'koi'
  | 'badjoke'
  | 'glyph';

export const THEMES: Theme[] = [
  'light',
  'dark',
  'pink',
  'cyberpunk',
  'matrix',
  'synthwave',
  'gold',
  'sakura',
  'arcade',
  'nebula',
  'emerald',
  'bloodmoon',
  'arctic',
  'solar',
  'abyss',
  'titanium',
  'cobalt',
  'amethyst',
  'obsidian',
  'phoenix',
  'celestial',
  'zenith',
  'koi',
  'badjoke',
  'glyph',
];

/** Metadata and level requirements for each theme. */
export interface ThemeConfig {
  id: Theme;
  label: string;
  minLevel: number;
  minStreak?: number;
  description: string;
  defaultFont: FontId;
  defaultBackground: BackgroundId;
  /** Secret themes stay hidden until their own condition is met. */
  secret?: boolean;
  /** Which secret condition unlocks this theme. */
  requires?: SecretUnlockId;
}

export const THEME_CONFIGS: ThemeConfig[] = [
  {
    id: 'light',
    label: 'Light',
    minLevel: 1,
    description: 'Clean white with gentle floating clouds',
    defaultFont: 'default',
    defaultBackground: 'clouds',
  },
  {
    id: 'dark',
    label: 'Midnight Dark',
    minLevel: 1,
    description: 'Midnight navy with twinkling celestial stars',
    defaultFont: 'default',
    defaultBackground: 'stars',
  },
  {
    id: 'pink',
    label: 'Sakura Blossom',
    minLevel: 1,
    description: 'Pastel blossom with floating hearts',
    defaultFont: 'rounded',
    defaultBackground: 'hearts',
  },
  {
    id: 'cyberpunk',
    label: 'Cyberpunk Terminal',
    minLevel: 2,
    description: 'Crimson cyber terminal with glowing digital embers',
    defaultFont: 'terminal',
    defaultBackground: 'embers',
  },
  {
    id: 'matrix',
    label: 'The Matrix',
    minLevel: 3,
    description: 'Green and black with falling Japanese digital rain',
    defaultFont: 'matrix',
    defaultBackground: 'matrix',
  },
  {
    id: 'synthwave',
    label: 'Synthwave Neon',
    minLevel: 4,
    description: '80s retro neon with glowing geometric diamonds',
    defaultFont: 'synthwave',
    defaultBackground: 'synthwave',
  },
  {
    id: 'gold',
    label: 'Imperial Gold',
    minLevel: 5,
    description: 'Obsidian gold with radiant celestial sparkles',
    defaultFont: 'gold',
    defaultBackground: 'gold',
  },
  {
    id: 'sakura',
    label: 'Sakura Zen',
    minLevel: 6,
    description: 'Tranquil slate and cherry blossom with drifting petals',
    defaultFont: 'sakura',
    defaultBackground: 'sakura',
  },
  {
    id: 'arcade',
    label: '8-Bit Retro Arcade',
    minLevel: 7,
    description: 'Dark arcade cabinet with floating 8-bit geometric pixels',
    defaultFont: 'arcade',
    defaultBackground: 'arcade',
  },
  {
    id: 'nebula',
    label: 'Mystic Cosmic Nebula',
    minLevel: 8,
    description: 'Deep cosmic violet with pulsing celestial nebula stardust',
    defaultFont: 'nebula',
    defaultBackground: 'nebula',
  },
  {
    id: 'emerald',
    label: 'Emerald Shrine',
    minLevel: 9,
    description: 'Lush bamboo shrine green with floating leaves and fireflies',
    defaultFont: 'emerald',
    defaultBackground: 'emerald',
  },
  {
    id: 'bloodmoon',
    label: 'Bloodmoon Samurai',
    minLevel: 10,
    description: 'Deep eclipse obsidian and crimson with drifting maple leaves',
    defaultFont: 'bloodmoon',
    defaultBackground: 'bloodmoon',
  },
  {
    id: 'arctic',
    label: 'Arctic Aurora',
    minLevel: 11,
    description: 'Glacial blue and silver beneath a quiet polar glow',
    defaultFont: 'arctic',
    defaultBackground: 'arctic',
  },
  {
    id: 'solar',
    label: 'Solar Flare',
    minLevel: 12,
    description: 'Warm amber light against the dark of space',
    defaultFont: 'solar',
    defaultBackground: 'solar',
  },
  {
    id: 'abyss',
    label: 'Abyssal Current',
    minLevel: 13,
    description: 'Deep ocean blue with luminous bioluminescent accents',
    defaultFont: 'abyss',
    defaultBackground: 'abyss',
  },
  {
    id: 'titanium',
    label: 'Titanium Forge',
    minLevel: 14,
    description: 'Brushed steel and hot forge sparks at the edge of the workshop',
    defaultFont: 'titanium',
    defaultBackground: 'titanium',
  },
  {
    id: 'cobalt',
    label: 'Cobalt Storm',
    minLevel: 15,
    description: 'Deep storm blue lit by electric cyan lightning',
    defaultFont: 'cobalt',
    defaultBackground: 'cobalt',
  },
  {
    id: 'amethyst',
    label: 'Amethyst Cavern',
    minLevel: 16,
    description: 'Velvet violet crystal cave with a soft mystic glow',
    defaultFont: 'amethyst',
    defaultBackground: 'amethyst',
  },
  {
    id: 'obsidian',
    label: 'Obsidian Glass',
    minLevel: 17,
    description: 'Polished black stone with a thin teal reflection',
    defaultFont: 'obsidian',
    defaultBackground: 'obsidian',
  },
  {
    id: 'phoenix',
    label: 'Phoenix Ember',
    minLevel: 18,
    description: 'Ash and reborn flame in burnt orange and crimson',
    defaultFont: 'phoenix',
    defaultBackground: 'phoenix',
  },
  {
    id: 'celestial',
    label: 'Celestial Throne',
    minLevel: 19,
    description: 'Royal indigo night crowned with gold starlight',
    defaultFont: 'celestial',
    defaultBackground: 'celestial',
  },
  {
    id: 'zenith',
    label: 'Zenith Master',
    minLevel: 20,
    description: 'The peak of the mountain: bright gold and warm ivory light',
    defaultFont: 'zenith',
    defaultBackground: 'zenith',
  },
  {
    id: 'koi',
    label: 'Secret Koi Pond',
    minLevel: 1,
    secret: true,
    requires: 'koi',
    description: 'Secret theme: clear pond water with red and black koi',
    defaultFont: 'koi',
    defaultBackground: 'koi',
  },
  {
    id: 'badjoke',
    label: 'Bad Joke',
    minLevel: 1,
    secret: true,
    requires: 'badJoke',
    description: 'Secret theme: loud yellow and purple, a truly bad joke',
    defaultFont: 'badjoke',
    defaultBackground: 'badjoke',
  },
  {
    id: 'glyph',
    label: 'Glyph Signal',
    minLevel: 1,
    minStreak: TOP_STREAK_TIER_UNLOCK_STREAK,
    description: 'Minimal monochrome dot-matrix style inspired by Nothing hardware',
    defaultFont: 'glyph',
    defaultBackground: 'glyph',
  },
];

/** Metadata and level requirements for each font reward. */
export interface FontConfig {
  id: FontId;
  label: string;
  minLevel: number;
  minStreak?: number;
  fontFamily: string;
  description: string;
  /** Secret rewards stay hidden until their secret condition is met. */
  secret?: boolean;
  requires?: SecretUnlockId;
}

export const FONT_CONFIGS: FontConfig[] = [
  {
    id: 'theme',
    label: 'Theme Default (Auto)',
    minLevel: 1,
    fontFamily: '',
    description: 'Automatically switches to the active theme’s signature font',
  },
  {
    id: 'default',
    label: 'Modern Clean Sans',
    minLevel: 1,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    description: 'Ultra-clean modern sans-serif for crystal clear legibility',
  },
  {
    id: 'rounded',
    label: 'Cute Rounded',
    minLevel: 1,
    fontFamily: "'Zen Maru Gothic', 'M PLUS Rounded 1c', 'Quicksand', sans-serif",
    description: 'Friendly, rounded Japanese & Latin typography',
  },
  {
    id: 'terminal',
    label: 'Cyber Terminal CRT',
    minLevel: 2,
    fontFamily: "'VT323', 'SF Mono', Consolas, 'Liberation Mono', monospace",
    description: 'Retro phosphor monochrome command terminal display',
  },
  {
    id: 'matrix',
    label: 'Matrix Digital Code',
    minLevel: 3,
    fontFamily: "'Share Tech Mono', 'Courier New', Courier, monospace",
    description: 'Sharp tech monospace inspired by cybernetic data flows',
  },
  {
    id: 'synthwave',
    label: '80s Synthwave Neon',
    minLevel: 4,
    fontFamily: "'Orbitron', 'Century Gothic', sans-serif",
    description: 'Geometric futuristic font from an alternate 1984',
  },
  {
    id: 'gold',
    label: 'Imperial Classical Serif',
    minLevel: 5,
    fontFamily: "'Cinzel', 'Times New Roman', serif",
    description: 'Regal Roman inscriptional serif fit for royalty',
  },
  {
    id: 'sakura',
    label: 'Japanese Brush Mincho',
    minLevel: 6,
    fontFamily: "'Shippori Mincho', 'Noto Serif JP', 'Yu Mincho', serif",
    description: 'Traditional Japanese calligraphic brush & Mincho serif',
  },
  {
    id: 'arcade',
    label: '8-Bit Pixel Game',
    minLevel: 7,
    fontFamily: "'Press Start 2P', 'DotGothic16', monospace",
    description: 'Nostalgic 8-bit arcade pixel font for retro typing',
  },
  {
    id: 'nebula',
    label: 'Cosmic Mystical Serif',
    minLevel: 8,
    fontFamily: "'Cinzel Decorative', 'Georgia', serif",
    description: 'Ethereal flourished serif imbued with stellar energy',
  },
  {
    id: 'emerald',
    label: 'Zen Bamboo Gothic',
    minLevel: 9,
    fontFamily: "'Zen Maru Gothic', 'Hiragino Maru Gothic Pro', sans-serif",
    description: 'Harmonious, serene Japanese modern gothic',
  },
  {
    id: 'bloodmoon',
    label: 'Samurai Kanji Calligraphy',
    minLevel: 10,
    fontFamily: "'Yuji Boku', 'Shippori Mincho', serif",
    description: 'Fierce ink-brush strokes of an ancient master swordsman',
  },
  {
    id: 'arctic',
    label: 'Glacial Exo',
    minLevel: 11,
    fontFamily: "'Exo 2', 'Inter', sans-serif",
    description: 'Cool geometric sans shaped like polar ice',
  },
  {
    id: 'solar',
    label: 'Solar Audiowide',
    minLevel: 12,
    fontFamily: "'Audiowide', 'Orbitron', sans-serif",
    description: 'Wide sunlit display lettering with a bright flare',
  },
  {
    id: 'abyss',
    label: 'Abyssal Syne Mono',
    minLevel: 13,
    fontFamily: "'Syne Mono', 'Courier New', monospace",
    description: 'Deep-water monospace with slow, wide letterforms',
  },
  {
    id: 'titanium',
    label: 'Titanium Rajdhani',
    minLevel: 14,
    fontFamily: "'Rajdhani', 'Inter', sans-serif",
    description: 'Angular machined sans built for steel and sparks',
  },
  {
    id: 'cobalt',
    label: 'Cobalt Chakra',
    minLevel: 15,
    fontFamily: "'Chakra Petch', 'Inter', sans-serif",
    description: 'Sharp squared tech lettering with an electric cut',
  },
  {
    id: 'amethyst',
    label: 'Amethyst Philosopher',
    minLevel: 16,
    fontFamily: "'Philosopher', Georgia, serif",
    description: 'Soft engraved serif with a mystic crystal feel',
  },
  {
    id: 'obsidian',
    label: 'Obsidian Michroma',
    minLevel: 17,
    fontFamily: "'Michroma', 'Inter', sans-serif",
    description: 'Wide polished tech face with glassy strokes',
  },
  {
    id: 'phoenix',
    label: 'Phoenix Almendra',
    minLevel: 18,
    fontFamily: "'Almendra', Georgia, serif",
    description: 'Old flame-worn calligraphy with sharp serifs',
  },
  {
    id: 'celestial',
    label: 'Celestial Cormorant',
    minLevel: 19,
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    description: 'High royal serif carved for a throne of stars',
  },
  {
    id: 'zenith',
    label: 'Zenith Italiana',
    minLevel: 20,
    fontFamily: "'Italiana', Georgia, serif",
    description: 'Elegant tall serif for the top of the mountain',
  },
  {
    id: 'koi',
    label: 'Koi Zen Kurenaido',
    minLevel: 1,
    secret: true,
    requires: 'koi',
    fontFamily: "'Zen Kurenaido', 'Zen Maru Gothic', sans-serif",
    description: 'Hand-brushed Japanese pen style from the koi pond',
  },
  {
    id: 'badjoke',
    label: 'Bad Joke Bungee',
    minLevel: 1,
    secret: true,
    requires: 'badJoke',
    fontFamily: "'Bungee', 'Comic Sans MS', cursive",
    description: 'Loud poster comic font for a truly bad joke',
  },
  {
    id: 'glyph',
    label: 'Minimal Dot Matrix',
    minLevel: 1,
    minStreak: TOP_STREAK_TIER_UNLOCK_STREAK,
    fontFamily: "'DotGothic16', 'Share Tech Mono', monospace",
    description: 'Crisp Japanese dot-matrix typography with restrained tracking',
  },
];

/** Google Fonts CSS query for each font that needs a webfont file. */
export const FONT_LOAD_QUERIES: Partial<Record<FontId, string>> = {
  default: 'Inter:wght@400;500;600;700',
  rounded: 'Zen+Maru+Gothic:wght@500;700',
  terminal: 'VT323',
  matrix: 'Share+Tech+Mono',
  synthwave: 'Orbitron:wght@600;800',
  gold: 'Cinzel:wght@600;700',
  sakura: 'Shippori+Mincho:wght@600;800',
  arcade: 'Press+Start+2P&family=DotGothic16',
  nebula: 'Cinzel+Decorative:wght@700',
  emerald: 'Zen+Maru+Gothic:wght@500;700',
  bloodmoon: 'Yuji+Boku&family=Shippori+Mincho:wght@600;800',
  arctic: 'Exo+2:wght@500;700',
  solar: 'Audiowide',
  abyss: 'Syne+Mono',
  titanium: 'Rajdhani:wght@500;700',
  cobalt: 'Chakra+Petch:wght@500;700',
  amethyst: 'Philosopher:wght@400;700',
  obsidian: 'Michroma',
  phoenix: 'Almendra:wght@400;700',
  celestial: 'Cormorant+Garamond:wght@600;700',
  zenith: 'Italiana',
  koi: 'Zen+Kurenaido',
  badjoke: 'Bungee',
  glyph: 'DotGothic16&family=Share+Tech+Mono',
};

/** Metadata and level requirements for each background reward. */
export interface BackgroundConfig {
  id: BackgroundId;
  label: string;
  minLevel: number;
  minStreak?: number;
  description: string;
  /** Secret rewards stay hidden until their secret condition is met. */
  secret?: boolean;
  requires?: SecretUnlockId;
}

export const BACKGROUND_CONFIGS: BackgroundConfig[] = [
  {
    id: 'theme',
    label: 'Theme Default (Auto)',
    minLevel: 1,
    description: 'Automatically switches to the active theme’s signature effect',
  },
  {
    id: 'clouds',
    label: 'Gentle Clouds & Sparkles',
    minLevel: 1,
    description: 'Soft floating clouds with delicate celestial glimmers',
  },
  {
    id: 'stars',
    label: 'Twinkling Celestial Stars',
    minLevel: 1,
    description: 'Deep midnight starfield twinkling across the cosmos',
  },
  {
    id: 'hearts',
    label: 'Floating Blossom Hearts',
    minLevel: 1,
    description: 'Romantic pastel hearts floating gently upwards',
  },
  {
    id: 'embers',
    label: 'Rising Cyberpunk Embers',
    minLevel: 2,
    description: 'High-energy crimson sparks and digital embers',
  },
  {
    id: 'matrix',
    label: 'Japanese Digital Rain',
    minLevel: 3,
    description: 'Iconic falling streams of luminous green Japanese glyphs',
  },
  {
    id: 'synthwave',
    label: 'Synthwave Neon Diamonds',
    minLevel: 4,
    description: 'Retro-futuristic floating cyan and magenta neon diamonds',
  },
  {
    id: 'gold',
    label: 'Radiant Gold Starbursts',
    minLevel: 5,
    description: 'Brilliant gold celestial sparkles and diamond flares',
  },
  {
    id: 'sakura',
    label: 'Drifting Sakura Petals',
    minLevel: 6,
    description: 'Delicate pink cherry blossom petals tumbling in the wind',
  },
  {
    id: 'arcade',
    label: '8-Bit Arcade Pixels',
    minLevel: 7,
    description: 'Floating 8-bit geometric particles and retro pixels',
  },
  {
    id: 'nebula',
    label: 'Pulsing Cosmic Stardust',
    minLevel: 8,
    description: 'Shimmering planetary orbs and ethereal nebula dust',
  },
  {
    id: 'emerald',
    label: 'Bamboo Leaves & Fireflies',
    minLevel: 9,
    description: 'Gentle green bamboo leaves accompanied by glowing fireflies',
  },
  {
    id: 'bloodmoon',
    label: 'Bloodmoon Maple Leaves',
    minLevel: 10,
    description: 'Deep crimson Japanese autumn maple leaves and dark embers',
  },
  {
    id: 'arctic',
    label: 'Arctic Snow Crystals',
    minLevel: 11,
    description: 'Slow falling snow crystals with a cold cyan glow',
  },
  {
    id: 'solar',
    label: 'Solar Flare Winds',
    minLevel: 12,
    description: 'Hot amber flares that rise and pulse from the bottom',
  },
  {
    id: 'abyss',
    label: 'Abyssal Bubbles',
    minLevel: 13,
    description: 'Bioluminescent bubbles wobbling up from the deep',
  },
  {
    id: 'titanium',
    label: 'Titanium Sparks',
    minLevel: 14,
    description: 'Fast forge sparks that spin upward and flicker',
  },
  {
    id: 'cobalt',
    label: 'Cobalt Lightning',
    minLevel: 15,
    description: 'Sharp blue lightning flickers flashing in the storm',
  },
  {
    id: 'amethyst',
    label: 'Amethyst Crystals',
    minLevel: 16,
    description: 'Slow violet crystal shards turning as they drift down',
  },
  {
    id: 'obsidian',
    label: 'Obsidian Shards',
    minLevel: 17,
    description: 'Dark glass shards rising with a thin teal edge',
  },
  {
    id: 'phoenix',
    label: 'Phoenix Feathers',
    minLevel: 18,
    description: 'Glowing flame feathers swirling up from the ash',
  },
  {
    id: 'celestial',
    label: 'Celestial Constellations',
    minLevel: 19,
    description: 'Gold star marks and comets drifting across a royal sky',
  },
  {
    id: 'zenith',
    label: 'Zenith Halo Rays',
    minLevel: 20,
    description: 'Bright golden halo rays pulsing like a sunrise',
  },
  {
    id: 'koi',
    label: 'Koi Pond Ripples',
    minLevel: 1,
    secret: true,
    requires: 'koi',
    description: 'Secret effect: koi colours and pond ripples floating up',
  },
  {
    id: 'badjoke',
    label: 'Bad Joke Confetti',
    minLevel: 1,
    secret: true,
    requires: 'badJoke',
    description: 'Secret effect: loud confetti bouncing and spinning down',
  },
  {
    id: 'glyph',
    label: 'Glyph Signal LED Telemetry',
    minLevel: 1,
    minStreak: TOP_STREAK_TIER_UNLOCK_STREAK,
    description: 'Sparse monochrome signal traces with restrained red status pulses',
  },
];

/** Helper to resolve the effective font family based on user font choice and theme */
export function resolveEffectiveFont(theme: Theme, font: FontId): { fontId: FontId; fontFamily: string } {
  if (font === 'theme') {
    const themeCfg = THEME_CONFIGS.find((t) => t.id === theme);
    const targetFontId = themeCfg?.defaultFont ?? 'default';
    const fontCfg = FONT_CONFIGS.find((f) => f.id === targetFontId) ?? FONT_CONFIGS[1]!;
    return { fontId: targetFontId, fontFamily: fontCfg.fontFamily };
  }
  const fontCfg = FONT_CONFIGS.find((f) => f.id === font) ?? FONT_CONFIGS[1]!;
  return { fontId: font, fontFamily: fontCfg.fontFamily };
}

/** Helper to resolve the effective background effect based on user background choice and theme */
export function resolveEffectiveBackground(theme: Theme, background: BackgroundId): BackgroundId {
  if (background === 'theme') {
    const themeCfg = THEME_CONFIGS.find((t) => t.id === theme);
    return themeCfg?.defaultBackground ?? 'clouds';
  }
  return background;
}

/** Returns whether an appearance reward (theme, font or background) is unlocked. */
export function isAppearanceUnlocked(
  config: { minLevel: number; minStreak?: number; secret?: boolean; requires?: SecretUnlockId },
  userLevel: number,
  highestStreak = 0,
  secretUnlocks?: SecretUnlockState
): boolean {
  if (config.secret) {
    return Boolean(config.requires && secretUnlocks?.[config.requires]);
  }
  return isRewardUnlocked(config, userLevel, highestStreak);
}

/** Returns whether a theme is available at the player's level, lifetime streak, or secret unlock. */
export function isThemeUnlocked(
  config: ThemeConfig,
  userLevel: number,
  highestStreak = 0,
  secretUnlocks?: SecretUnlockState
): boolean {
  return isAppearanceUnlocked(config, userLevel, highestStreak, secretUnlocks);
}

/** Returns whether a level- or streak-based appearance reward is available. */
export function isRewardUnlocked(
  config: { minLevel: number; minStreak?: number },
  userLevel: number,
  highestStreak = 0
): boolean {
  return (
    userLevel >= config.minLevel &&
    (config.minStreak === undefined || highestStreak >= config.minStreak)
  );
}

/** localStorage keys */
export const THEME_STORAGE_KEY = 'kana_theme';
export const FONT_STORAGE_KEY = 'kana_font';
export const BG_STORAGE_KEY = 'kana_background';

/** Shape of the value exposed by ThemeContext. */
export interface ThemeContextValue {
  theme: Theme;
  setTheme: (t: Theme) => void;
  font: FontId;
  setFont: (f: FontId) => void;
  background: BackgroundId;
  setBackground: (b: BackgroundId) => void;
  effectiveFont: FontId;
  effectiveBackground: BackgroundId;
  isLevelingUp: boolean;
  /** Monotonically incremented each time a level-up celebration is triggered */
  levelUpTick?: number;
  triggerLevelUpAnimation: () => void;
  /** Normalized streak intensity (0 when streak < 20 or effects disabled, up to 1 at 100+) */
  streakIntensity: number;
  setStreakIntensity: (intensity: number) => void;
  /** Monotonically incremented when a 20+ streak is broken */
  streakBreakTick: number;
  triggerStreakBreak: () => void;
  /** True while a sequential left-to-right font transition sweep is active */
  isFontSweeping: boolean;
  /** Monotonically incremented on each font transition sweep */
  fontSweepTick: number;
}

/**
 * Context providing the active theme, font, background, and level-up celebration state.
 */
export const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  setTheme: () => undefined,
  font: 'theme',
  setFont: () => undefined,
  background: 'theme',
  setBackground: () => undefined,
  effectiveFont: 'default',
  effectiveBackground: 'clouds',
  isLevelingUp: false,
  levelUpTick: 0,
  triggerLevelUpAnimation: () => undefined,
  streakIntensity: 0,
  setStreakIntensity: () => undefined,
  streakBreakTick: 0,
  triggerStreakBreak: () => undefined,
  isFontSweeping: false,
  fontSweepTick: 0,
});

/**
 * Convenience hook to consume ThemeContext.
 */
export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
