import { Theme, FontId, BackgroundId } from '@/hooks/useTheme';

/**
 * Type definitions for Kana Input Trainer state and actions.
 */

/**
 * Valid keyboard input modes:
 * - 'desktop': Standard physical Japanese JIS Kana keyboard
 * - '12-key': Mobile 12-key flick keyboard (12キー / フリック入力)
 * - 'gojuon': Japanese 50-sounds phonetic grid keyboard (五十音)
 * - 'romaji-ime': QWERTY Japanese IME (auto-converts romaji to kana on mobile & PC)
 * - 'romaji': Pure ASCII romaji input (no Japanese IME required)
 */
export type InputMode = 'kana' | '12-key' | 'gojuon' | 'romaji-ime' | 'romaji';

/**
 * Valid prompt modes:
 * - 'single': one character per answer (default)
 * - 'short': 2-5 character strings per answer (unlocks at level 10)
 * - 'long': 6-10 character strings per answer (unlocks at level 15)
 */
export type PromptMode = 'single' | 'short' | 'long';

/** All valid InputMode values for validation and UI rendering. */
export const INPUT_MODES: readonly InputMode[] = [
  'kana',
  '12-key',
  'gojuon',
  'romaji-ime',
  'romaji',
] as const;

/**
 * Valid category identifiers for grouping characters on a Kana keyboard.
 */
export type KanaCategoryId =
  | 'basic'
  | 'shift'
  | 'dakuten'
  | 'handakuten'
  | 'punctuation'
  | 'katakana'
  | 'halfwidthKatakana'
  | 'romajiAscii'
  | 'romajiFullwidth';

/**
 * Group subdivider identifiers for organizing category switches in the UI.
 */
export type KanaCategoryGroupId = 'kana' | 'katakana' | 'romaji';

/**
 * Configuration schema for a category group subdivider.
 */
export interface KanaCategoryGroupConfig {
  id: KanaCategoryGroupId;
  label: string;
  categoryIds: KanaCategoryId[];
  /** When true, the UI shows a "Not recommended (very hard)" warning symbol */
  notRecommended?: boolean;
}

/**
 * Configuration schema for a kana character category switch.
 */
export interface KanaCategoryConfig {
  /** Unique category identifier */
  id: KanaCategoryId;
  /** Human-readable label displayed next to the toggle switch */
  label: string;
  /** String containing all characters in this category */
  characters: string;
  /** Optional explicit character count when characters contain multi-code-unit sequences (e.g. ｶﾞ) */
  count?: number;
  /** Short example string for tooltip or reference (e.g. 'ち, と...') */
  sample: string;
}

/**
 * User interface configuration settings that persist across sessions.
 */
export interface KanaSettings {
  /** Active color theme */
  theme?: Theme;
  /** Active font style reward ('theme' for auto or specific unlocked font) */
  font?: FontId;
  /** Active background particle effect ('theme' for auto or specific unlocked effect) */
  background?: BackgroundId;
  /** Whether the JIS keyboard layout reference image is visible */
  showKeyboard?: boolean;
  /** Active keyboard input mode ('desktop' JIS or 'mobile' 12-key flick) */
  inputMode?: InputMode;
  /** Whether to automatically switch to a newly unlocked theme on level-up (default: false) */
  autoSwitchTheme?: boolean;
  /** Whether the gamification bar appears above the trainer on narrow portrait screens */
  mobileLevelBarOnTop?: boolean;
  /** Whether to hide gamification visuals (level/XP bar, level-up effects & notifications) while keeping stats */
  disableGamificationEffects?: boolean;
  /** Whether Android should vibrate when a qualifying streak is lost */
  streakBreakVibration?: boolean;
  /** Whether Classic minimalist mode is enabled (disables all effects, themes, and extra UI) */
  classicMode?: boolean;
  /** Active prompt mode: single character, short strings, or long strings (default: 'single') */
  promptMode?: PromptMode;
}

/**
 * Represents the application state for the Spaced Repetition System (SRS).
 * Employs an in-session Leitner spaced repetition interval scheduler with backwards-compatible
 * fallbacks for legacy save states.
 */
export interface KanaState {
  /**
   * Mastery stage per kana character (0 to 5) for in-session Leitner spacing.
   * - 0: Lapse / New (review in 2-3 characters)
   * - 1: Reinforcement (review in 5-7 characters)
   * - 2: Familiar (review in 12-16 characters)
   * - 3: Proficient (review in 25-35 characters)
   * - 4: Mastered (review in 50-70 characters)
   * - 5: Retained (review in 100-140 characters)
   */
  stages: Record<string, number>;

  /**
   * Session step count at which each character is scheduled for review.
   */
  dueSteps: Record<string, number>;

  /**
   * Cumulative count of errors made for each character.
   */
  mistakes: Record<string, number>;

  /**
   * Tracks whether the current active prompt had an error during the active attempt.
   * When true, completing the character resets it to Stage 0 (Lapse) rather than promoting it.
   */
  hasLapsed: boolean;

  /**
   * Spaced repetition ease multiplier per kana character (maintained for backward compatibility).
   */
  ease: Record<string, number>;

  /**
   * Master queue of all kana characters, ordered by SRS scheduling.
   */
  queue: string[];

  /**
   * Relative priority score per kana character (maintained for backward compatibility).
   */
  priority: Record<string, number>;

  /**
   * Total count of prompts answered correctly in the session.
   */
  charsAnswered: number;

  /**
   * Current consecutive correct-answer streak (resets to 0 on any wrong answer).
   */
  streak?: number;

  /** Highest consecutive correct-answer streak achieved; used for permanent rewards. */
  highestStreak?: number;

  /**
   * Category switches dictating which character groups the quiz asks for.
   * Keyed by KanaCategoryId with boolean active states.
   */
  enabledCategories: Record<KanaCategoryId, boolean>;

  /**
   * Auto-saved website settings (theme, hide keyboard).
   */
  settings?: KanaSettings;

  /** Number of correct characters answered per prompt mode (used for progression). */
  answeredByMode?: Record<PromptMode, number>;

  /** Characters covered (answered correctly at least once) per prompt mode. */
  coveredByMode?: Record<PromptMode, string[]>;
}

/**
 * Reducer actions for updating KanaState.
 */
export type KanaAction =
  /** Dispatched when the user types the matching character correctly */
  | { type: 'correct'; mode?: PromptMode }
  /** Dispatched when the user inputs an incorrect character (optional `char` targets a string item) */
  | { type: 'wrong'; ans?: string; char?: string }
  /** Dispatched when the user completes a multi-character string prompt */
  | { type: 'correctPrompt'; chars: string[]; lapsed?: boolean; mode?: PromptMode }
  /** Dispatched when loading state from a saved JSON backup file or localStorage */
  | { type: 'loadState'; state: Partial<KanaState> & { theme?: Theme; showKeyboard?: boolean; inputMode?: InputMode; settings?: KanaSettings } }
  /** Dispatched when toggling a category switch on or off */
  | { type: 'toggleCategory'; category: KanaCategoryId }
  /** Dispatched when toggling an entire category group subdivider on or off */
  | { type: 'toggleCategoryGroup'; categories: KanaCategoryId[] }
  /** Dispatched when replacing all category switch settings */
  | { type: 'setCategories'; categories: Record<KanaCategoryId, boolean> }
  /** Dispatched when updating user preferences (theme, showKeyboard) */
  | { type: 'updateSettings'; settings: Partial<KanaSettings> }
  /** Dispatched when resetting all SRS training progress back to defaults */
  | { type: 'resetProgress' }
  /** Dispatched in developer mode to preview/override the current streak value */
  | { type: 'setStreak'; streak: number };
