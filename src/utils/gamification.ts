import {
  allInputCharactersArray,
  KATAKANA_CHARACTER_SET,
  HALFWIDTH_KATAKANA_SET,
  ROMAJI_ASCII_SET,
  ROMAJI_FULLWIDTH_SET,
  KANA_CATEGORIES,
  HALFWIDTH_KATAKANA_LIST,
  getKanaCategoriesForMode,
} from '@/constants/kanas';
import { InputMode, KanaCategoryId, PromptMode } from '@/types/kana';
import { buildStringPools } from '@/utils/stringPrompts';
import { isCharacterEnabled } from '@/utils/srs';
import {
  THEME_CONFIGS,
  FONT_CONFIGS,
  BACKGROUND_CONFIGS,
  ThemeConfig,
  FontConfig,
  BackgroundConfig,
  TOP_STREAK_TIER_UNLOCK_STREAK,
} from '@/hooks/useTheme';

export interface GamificationStats {
  level: number;
  currentXP: number;
  nextLevelXP: number;
  progressPercent: number;
  coveragePercent: number;
  coverageCount: number;
  totalCharacters: number;
  accuracyPercent: number;
  totalCorrect: number;
  totalMistakes: number;
  speedCPM: number;
  speedWPM: number;
  /** Highest level currently allowed by progression gates (null when not capped). */
  levelCap: number | null;
  /** Short hint shown when the level is capped by a progression gate. */
  levelCapHint: string | null;
  /** Coverage of the Kana Keyboard categories (stage > 0), in percent. */
  kanaKeyboardCoveragePercent: number;
}

/**
 * Rewards unlocked at a specific level.
 */
export interface LevelRewards {
  themes: ThemeConfig[];
  fonts: FontConfig[];
  backgrounds: BackgroundConfig[];
}

/**
 * XP thresholds required to reach each level.
 * Level 1: 0 - 500 (Light, Dark, Pink themes; Sans, Rounded fonts; Clouds, Stars, Hearts bgs)
 * Level 2: 500 - 1500 (Unlocks Cyberpunk Terminal theme, Terminal CRT font, Cyber Embers bg)
 * Level 3: 1500 - 3000 (Unlocks The Matrix theme, Matrix Digital Code font, Matrix Rain bg)
 * Level 4: 3000 - 5500 (Unlocks Synthwave Neon theme, 80s Synthwave font, Synthwave Diamonds bg)
 * Level 5: 5500 - 9000 (Unlocks Imperial Gold theme, Classical Serif font, Gold Starbursts bg)
 * Level 6: 9000 - 13500 (Unlocks Sakura Zen theme, Brush Mincho font, Sakura Petals bg)
 * Level 7: 13500 - 19000 (Unlocks 8-Bit Retro Arcade theme, Pixel Game font, Arcade Pixels bg)
 * Level 8: 19000 - 26000 (Unlocks Mystic Cosmic Nebula theme, Cosmic Serif font, Nebula Stardust bg)
 * Level 9: 26000 - 35000 (Unlocks Emerald Shrine theme, Zen Bamboo font, Bamboo Leaves bg)
 * Level 10: 35000 - 46000 (Unlocks Bloodmoon Samurai theme, Samurai Kanji font, Bloodmoon Maple bg)
 * Level 11: 46000 - 58000 XP (Arctic Aurora)
 * Level 12: 58000 - 70000 XP (Solar Flare)
 * Level 13: 70000 - 82000 XP (Abyssal Current)
 * Level 14: 82000 - 94000 XP (Titanium Forge)
 * Level 15: 94000 - 106000 XP (Cobalt Storm)
 * Level 16: 106000 - 118000 XP (Amethyst Cavern)
 * Level 17: 118000 - 130000 XP (Obsidian Glass)
 * Level 18: 130000 - 142000 XP (Phoenix Ember)
 * Level 19: 142000 - 154000 XP (Celestial Throne)
 * Level 20: 154000+ XP (Zenith Master)
 * Highest streak tier (80 correct): Glyph Signal theme
 *
 * Progression gates:
 * - Level 10 requires full coverage of the Kana Keyboard categories (level is capped at 9 before that).
 * - Levels above 10 require progress made in the Short Strings mode.
 */
export const LEVEL_THRESHOLDS = [
  0,       // Level 1
  500,     // Level 2
  1500,    // Level 3
  3000,    // Level 4
  5500,    // Level 5
  9000,    // Level 6
  13500,   // Level 7
  19000,   // Level 8
  26000,   // Level 9
  35000,   // Level 10
  46000,   // Level 11
  58000,   // Level 12
  70000,   // Level 13
  82000,   // Level 14
  94000,   // Level 15
  106000,  // Level 16
  118000,  // Level 17
  130000,  // Level 18
  142000,  // Level 19
  154000,  // Level 20
];

/** Level at which Kana Keyboard coverage stops blocking progress. */
export const COVERAGE_GATE_LEVEL = 10;

/** Category groups used for progression gates and secret theme unlocks. */
export const KANA_KEYBOARD_CATEGORY_IDS: KanaCategoryId[] = [
  'basic',
  'dakuten',
  'handakuten',
  'shift',
  'punctuation',
];
export const KATAKANA_EXTRA_CATEGORY_IDS: KanaCategoryId[] = ['katakana', 'halfwidthKatakana'];
export const ALL_CATEGORY_IDS: KanaCategoryId[] = [
  ...KANA_KEYBOARD_CATEGORY_IDS,
  ...KATAKANA_EXTRA_CATEGORY_IDS,
  'romajiAscii',
  'romajiFullwidth',
];

/**
 * Returns every typed character item for the given categories
 * (halfwidth katakana keeps its 2-code-unit items like ｶﾞ).
 */
export function getCategoryCharacters(categoryIds: KanaCategoryId[]): string[] {
  const chars: string[] = [];
  for (const id of categoryIds) {
    if (id === 'halfwidthKatakana') {
      chars.push(...HALFWIDTH_KATAKANA_LIST);
      continue;
    }
    const category = KANA_CATEGORIES.find((c) => c.id === id);
    if (category) chars.push(...category.characters.split(''));
  }
  return chars;
}

/**
 * Coverage of the Kana Keyboard categories from mastery stages (stage > 0 = covered).
 * Only characters that can actually be answered are required: characters unavailable
 * in the active input mode, disabled categories, and symbols that never appear in
 * string prompts are left out.
 */
export function calculateKanaKeyboardCoverage(
  stages: Record<string, number>,
  inputMode: InputMode = 'kana',
  enabledCategories?: Record<KanaCategoryId, boolean>,
  promptMode: PromptMode = 'single'
): {
  count: number;
  total: number;
  percent: number;
} {
  const modeCategories = getKanaCategoriesForMode(inputMode);
  const allEnabled = Object.fromEntries(
    ALL_CATEGORY_IDS.map((id) => [id, true])
  ) as Record<KanaCategoryId, boolean>;
  const stringReachable =
    promptMode === 'single'
      ? null
      : new Set(buildStringPools(allEnabled, inputMode).flat());

  const required: string[] = [];
  const seen = new Set<string>();
  for (const id of KANA_KEYBOARD_CATEGORY_IDS) {
    const category = modeCategories.find((c) => c.id === id);
    if (!category) continue;
    for (const ch of category.characters.split('')) {
      if (seen.has(ch)) continue;
      seen.add(ch);
      // Unavailable in this input mode?
      if (!isCharacterEnabled(ch, allEnabled, inputMode)) continue;
      // Category turned off?
      if (enabledCategories && !(enabledCategories[id] ?? true)) continue;
      // Symbols never shown in string prompts?
      if (stringReachable && !stringReachable.has(ch)) continue;
      required.push(ch);
    }
  }

  const total = required.length;
  const count = required.filter((ch) => (stages[ch] ?? 0) > 0).length;
  const percent = total > 0 ? Math.floor((count / total) * 100) : 100;
  return { count, total, percent };
}

/**
 * Characters of the given categories that can actually appear in string prompts
 * (symbols and other characters never shown in strings are left out).
 */
export function getStringReachableCharacters(
  categoryIds: KanaCategoryId[],
  inputMode: InputMode = 'kana'
): string[] {
  const allEnabled = Object.fromEntries(
    ALL_CATEGORY_IDS.map((id) => [id, true])
  ) as Record<KanaCategoryId, boolean>;
  const reachable = new Set(buildStringPools(allEnabled, inputMode).flat());
  return getCategoryCharacters(categoryIds).filter((ch) => reachable.has(ch));
}

/**
 * True when every string-reachable character of the given categories is covered
 * in the provided list. Characters that never appear in string prompts are ignored.
 */
export function isModeCoverageComplete(
  coveredChars: string[] | undefined,
  categoryIds: KanaCategoryId[],
  inputMode: InputMode = 'kana'
): boolean {
  const covered = new Set(coveredChars ?? []);
  const chars = getStringReachableCharacters(categoryIds, inputMode);
  return chars.length > 0 && chars.every((ch) => covered.has(ch));
}

/** Progression gate inputs for computeGamificationStats. */
export interface ProgressionInfo {
  /** All Kana Keyboard characters are covered (stage > 0). */
  kanaKeyboardComplete: boolean;
  /** Percent coverage of the Kana Keyboard categories. */
  kanaKeyboardCoveragePercent: number;
  /** Correct characters answered in Short Strings mode. */
  shortModeAnswered: number;
  /** Characters covered in Short Strings mode. */
  shortModeCoveredCount: number;
}

/**
 * Helper to fetch all themes, fonts, and background elements unlocked at a given level.
 */
export function getUnlockedRewardsForLevel(level: number): LevelRewards {
  const themes = THEME_CONFIGS.filter(
    (t) => !t.secret && t.minLevel === level && t.minStreak === undefined
  );
  const fonts = FONT_CONFIGS.filter(
    (f) => f.minLevel === level && f.minStreak === undefined && f.id !== 'theme'
  );
  const backgrounds = BACKGROUND_CONFIGS.filter(
    (b) => b.minLevel === level && b.minStreak === undefined && b.id !== 'theme'
  );
  return { themes, fonts, backgrounds };
}

/**
 * Calculates keyboard coverage statistics based on mastery stages.
 * Excludes optional extra categories (Katakana, Halfwidth Katakana, Romaji) unless enabled.
 */
export function calculateCoverage(
  stages: Record<string, number>,
  includeKatakana: boolean = false,
  includeHalfwidthKatakana: boolean = false,
  includeRomajiAscii: boolean = false,
  includeRomajiFullwidth: boolean = false,
  inputMode: InputMode = 'kana'
): {
  count: number;
  total: number;
  percent: number;
} {
  const allEnabled = Object.fromEntries(
    ALL_CATEGORY_IDS.map((id) => [id, true])
  ) as Record<KanaCategoryId, boolean>;
  const activePool = allInputCharactersArray.filter((ch) => {
    if (!includeKatakana && KATAKANA_CHARACTER_SET.has(ch)) return false;
    if (!includeHalfwidthKatakana && HALFWIDTH_KATAKANA_SET.has(ch)) return false;
    if (!includeRomajiAscii && ROMAJI_ASCII_SET.has(ch)) return false;
    if (!includeRomajiFullwidth && ROMAJI_FULLWIDTH_SET.has(ch)) return false;
    // Characters that cannot be typed in this input mode are not counted
    if (!isCharacterEnabled(ch, allEnabled, inputMode)) return false;
    return true;
  });
  const total = activePool.length;
  // Characters practiced and advanced at least to stage 1
  const count = activePool.filter((ch) => (stages[ch] ?? 0) > 0).length;
  const percent = total > 0 ? Math.round((count / total) * 100) : 0;
  return { count, total, percent };
}

/**
 * Calculates all-time accuracy percentage.
 */
export function calculateAccuracy(
  charsAnswered: number,
  mistakes: Record<string, number>
): number {
  const totalMistakes = Object.values(mistakes).reduce((sum, val) => sum + val, 0);
  const totalAttempts = charsAnswered + totalMistakes;
  if (totalAttempts === 0) return 100;
  return Math.round((charsAnswered / totalAttempts) * 1000) / 10;
}

/**
 * Computes user level, XP progress, accuracy, keyboard coverage, and speed.
 */
export function computeGamificationStats(
  charsAnswered: number,
  stages: Record<string, number>,
  mistakes: Record<string, number>,
  speedCPM: number = 0,
  includeKatakana: boolean = false,
  includeHalfwidthKatakana: boolean = false,
  includeRomajiAscii: boolean = false,
  includeRomajiFullwidth: boolean = false,
  progression?: ProgressionInfo,
  inputMode: InputMode = 'kana'
): GamificationStats {
  const coverage = calculateCoverage(
    stages,
    includeKatakana,
    includeHalfwidthKatakana,
    includeRomajiAscii,
    includeRomajiFullwidth,
    inputMode
  );
  const accuracy = calculateAccuracy(charsAnswered, mistakes);
  const totalMistakes = Object.values(mistakes).reduce((sum, val) => sum + val, 0);
  const totalStages = Object.values(stages).reduce((sum, val) => sum + val, 0);

  // Gamified XP formula:
  // - 8 XP per correct answer
  // - 15 XP per unique character mastered (coverage)
  // - 12 XP per stage upgrade
  // - Multiplied by accuracy efficiency factor (70% to 125%)
  // - Bonus for sustained typing rhythm
  let rawXP = charsAnswered * 8 + coverage.count * 15 + totalStages * 12;
  const accuracyMultiplier = Math.max(0.65, Math.min(1.25, accuracy / 90));
  let calculatedXP = Math.round(rawXP * accuracyMultiplier);

  if (speedCPM > 40) {
    calculatedXP += Math.round((speedCPM - 40) * 0.4);
  }

  calculatedXP = Math.max(0, calculatedXP);

  // Determine the raw level from XP thresholds
  let rawLevel = 1;
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    const threshold = LEVEL_THRESHOLDS[i] ?? 0;
    if (calculatedXP >= threshold) {
      rawLevel = i + 1;
      break;
    }
  }

  // Progression gates
  const kanaKeyboardComplete = progression?.kanaKeyboardComplete ?? true;
  const kanaKeyboardCoveragePercent = progression?.kanaKeyboardCoveragePercent ?? 100;
  let level = rawLevel;
  let levelCap: number | null = null;
  let levelCapHint: string | null = null;

  // Gate 1: full Kana Keyboard coverage is required to reach Level 10
  if (!kanaKeyboardComplete) {
    levelCap = COVERAGE_GATE_LEVEL - 1;
    if (rawLevel >= COVERAGE_GATE_LEVEL) {
      levelCapHint = `Reach 100% Kana Keyboard coverage to unlock Level ${COVERAGE_GATE_LEVEL} (now ${kanaKeyboardCoveragePercent}%)`;
    }
    level = Math.min(level, levelCap);
  }

  // Gate 2: levels above 10 require progress made in Short Strings mode
  if (level > COVERAGE_GATE_LEVEL) {
    const shortAnswered = Math.max(0, progression?.shortModeAnswered ?? 0);
    const shortCovered = Math.max(0, progression?.shortModeCoveredCount ?? 0);
    const shortXP = Math.round((shortAnswered * 8 + shortCovered * 15) * accuracyMultiplier);
    const baseThreshold = LEVEL_THRESHOLDS[COVERAGE_GATE_LEVEL - 1] ?? 35000;
    let allowed = COVERAGE_GATE_LEVEL;
    for (let l = COVERAGE_GATE_LEVEL + 1; l <= LEVEL_THRESHOLDS.length; l++) {
      const needed = (LEVEL_THRESHOLDS[l - 1] ?? Number.POSITIVE_INFINITY) - baseThreshold;
      if (shortXP >= needed) {
        allowed = l;
      } else {
        break;
      }
    }
    if (allowed < level) {
      levelCap = levelCap === null ? allowed : Math.min(levelCap, allowed);
      level = allowed;
      levelCapHint = 'Play Short Strings mode to unlock higher levels';
    }
  }

  // Calculate progress toward the next level
  const currentThreshold = LEVEL_THRESHOLDS[level - 1] ?? 0;
  const nextThreshold = LEVEL_THRESHOLDS[level] ?? currentThreshold + 12000;
  const levelXPNeeded = Math.max(1, nextThreshold - currentThreshold);
  const xpIntoCurrentLevel = Math.max(0, calculatedXP - currentThreshold);
  const progressPercent = Math.min(
    100,
    Math.round((xpIntoCurrentLevel / levelXPNeeded) * 100)
  );

  return {
    level,
    currentXP: calculatedXP,
    nextLevelXP: nextThreshold,
    progressPercent,
    coveragePercent: coverage.percent,
    coverageCount: coverage.count,
    totalCharacters: coverage.total,
    accuracyPercent: accuracy,
    totalCorrect: charsAnswered,
    totalMistakes,
    speedCPM: Math.max(0, Math.round(speedCPM)),
    speedWPM: Math.max(0, Math.round(speedCPM / 5)),
    levelCap,
    levelCapHint,
    kanaKeyboardCoveragePercent,
  };
}

/** Minimum consecutive correct answers required to activate streak visual feedback. */
export const STREAK_THRESHOLD = 20;

export interface StreakInfo {
  streak: number;
  isActive: boolean;
  /** Normalized intensity from 0 (inactive) to 1 (80-100+ streak), scaling incrementally from 20+. */
  intensity: number;
  /** Discrete intensity tier: 0 (<20), 1 (20-34), 2 (35-49), 3 (50-79), 4 (80+). */
  tier: 0 | 1 | 2 | 3 | 4;
}

/**
 * Computes incremental visual intensity metrics for a consecutive correct-answer streak.
 * Visual effects activate at 20+ characters and scale continuously up to 100+.
 */
export function getStreakInfo(streak: number): StreakInfo {
  const safeStreak = Math.max(0, Math.floor(streak));
  if (safeStreak < STREAK_THRESHOLD) {
    return { streak: safeStreak, isActive: false, intensity: 0, tier: 0 };
  }

  const intensity = Math.min(1, Math.round((0.2 + ((safeStreak - STREAK_THRESHOLD) / 80) * 0.8) * 1000) / 1000);
  let tier: 1 | 2 | 3 | 4 = 1;
  if (safeStreak >= TOP_STREAK_TIER_UNLOCK_STREAK) {
    tier = 4;
  } else if (safeStreak >= 50) {
    tier = 3;
  } else if (safeStreak >= 35) {
    tier = 2;
  }

  return {
    streak: safeStreak,
    isActive: true,
    intensity,
    tier,
  };
}

/**
 * Returns a GamificationStats object overridden to a specific level (used in Developer Mode).
 * Preserves Coverage, Accuracy, and Speed metrics while updating level and XP thresholds.
 */
export function applyLevelOverride(
  stats: GamificationStats,
  overrideLevel: number | null
): GamificationStats {
  if (overrideLevel === null || !Number.isFinite(overrideLevel) || overrideLevel < 1) {
    return stats;
  }

  const level = Math.floor(overrideLevel);
  const lastDefinedIndex = LEVEL_THRESHOLDS.length - 1;
  const lastDefinedXP = LEVEL_THRESHOLDS[lastDefinedIndex] ?? 46000;

  const currentThreshold =
    level - 1 <= lastDefinedIndex
      ? (LEVEL_THRESHOLDS[level - 1] ?? 0)
      : lastDefinedXP + (level - 1 - lastDefinedIndex) * 12000;

  const nextThreshold =
    level <= lastDefinedIndex
      ? (LEVEL_THRESHOLDS[level] ?? currentThreshold + 12000)
      : currentThreshold + 12000;

  return {
    ...stats,
    level,
    currentXP: currentThreshold,
    nextLevelXP: nextThreshold,
    progressPercent: 0,
    levelCap: null,
    levelCapHint: null,
  };
}
