import {
  HALFWIDTH_KATAKANA_INTERMEDIATE_MAP,
  HALFWIDTH_KATAKANA_LIST,
  HALFWIDTH_KATAKANA_SET,
  JIS_KEY_TO_HIRAGANA,
  KANA_ROMAJI_MAP,
  KATAKANA_CHARACTER_SET,
  KATAKANA_CHARACTERS,
  KATAKANA_INTERMEDIATE_MAP,
  PROMPT_MODE_CONFIGS,
  ROMAJI_ASCII_CHARACTERS,
  ROMAJI_FULLWIDTH_CHARACTERS,
  ROMAJI_FULLWIDTH_INTERMEDIATE_MAP,
  ROMAJI_FULLWIDTH_SET,
  getKanaCategoriesForMode,
} from '@/constants/kanas';
import { isCharacterEnabled } from '@/utils/srs';
import { InputMode, KanaCategoryId, PromptMode } from '@/types/kana';

/**
 * Regular kana categories that can mix together inside one string prompt.
 * Punctuation is excluded because string prompts never include symbols.
 */
const MIXED_KANA_CATEGORIES: KanaCategoryId[] = ['basic', 'dakuten', 'handakuten', 'shift'];

/** Letters and digits only, so string prompts never include symbols. */
const ALNUM_ASCII = /^[A-Za-z0-9]$/;
const ALNUM_FULLWIDTH = /^[ａ-ｚＡ-Ｚ０-９]$/;

/**
 * Builds the character pools used to build string prompts.
 *
 * Rules:
 * - Regular kana (basic, dakuten, handakuten, small/shift) mix in one pool, without symbols.
 * - Special categories (Katakana, Halfwidth Katakana, Romaji, Fullwidth) each form their own
 *   exclusive pool so a string never mixes types (conversion would be too tedious).
 * - Only enabled categories are included.
 * - Each pool item is one typed character (halfwidth katakana items can be 2 code units).
 */
export function buildStringPools(
  enabledCategories: Record<KanaCategoryId, boolean>,
  inputMode: InputMode = 'kana'
): string[][] {
  const pools: string[][] = [];
  const modeCategories = getKanaCategoriesForMode(inputMode);

  // 1. Mixed regular kana pool (no punctuation / symbols)
  const mixed: string[] = [];
  for (const id of MIXED_KANA_CATEGORIES) {
    if (!enabledCategories[id]) continue;
    const category = modeCategories.find((c) => c.id === id);
    if (!category) continue;
    for (const ch of category.characters) {
      if (isCharacterEnabled(ch, enabledCategories, inputMode)) {
        mixed.push(ch);
      }
    }
  }
  if (mixed.length > 0) pools.push(mixed);

  // 2. Katakana only
  if (enabledCategories.katakana) {
    const chars = KATAKANA_CHARACTERS.split('');
    if (chars.length > 0) pools.push(chars);
  }

  // 3. Halfwidth Katakana only (items preserve 2-code-unit forms like ｶﾞ)
  if (enabledCategories.halfwidthKatakana) {
    const chars = [...HALFWIDTH_KATAKANA_LIST];
    if (chars.length > 0) pools.push(chars);
  }

  // 4. Romaji only (letters and digits, no symbols)
  if (enabledCategories.romajiAscii) {
    const chars = ROMAJI_ASCII_CHARACTERS.split('').filter((ch) => ALNUM_ASCII.test(ch));
    if (chars.length > 0) pools.push(chars);
  }

  // 5. Fullwidth Romaji only (letters and digits, no symbols)
  if (enabledCategories.romajiFullwidth) {
    const chars = ROMAJI_FULLWIDTH_CHARACTERS.split('').filter((ch) => ALNUM_FULLWIDTH.test(ch));
    if (chars.length > 0) pools.push(chars);
  }

  return pools;
}

/**
 * Returns the prompt length range (in characters) for a prompt mode.
 */
export function getPromptLengthRange(mode: PromptMode): { min: number; max: number } {
  const config = PROMPT_MODE_CONFIGS.find((m) => m.id === mode) ?? PROMPT_MODE_CONFIGS[0];
  return { min: config?.minChars ?? 1, max: config?.maxChars ?? 1 };
}

/**
 * Generates a random string prompt for the short / long string modes.
 * Returns an array of typed character items (empty for single mode or when no pool exists).
 */
export function generateStringPrompt(
  enabledCategories: Record<KanaCategoryId, boolean>,
  inputMode: InputMode,
  mode: PromptMode,
  random: () => number = Math.random
): string[] {
  const { min, max } = getPromptLengthRange(mode);
  if (mode === 'single' || max <= 1) return [];

  const pools = buildStringPools(enabledCategories, inputMode).filter((p) => p.length > 0);
  if (pools.length === 0) return [];

  const poolIndex = Math.min(pools.length - 1, Math.floor(random() * pools.length));
  const pool = pools[poolIndex];
  if (!pool || pool.length === 0) return [];

  const length = min + Math.floor(random() * (max - min + 1));
  const items: string[] = [];

  if (pool.length === 1) {
    const only = pool[0] as string;
    while (items.length < length) items.push(only);
    return items;
  }

  let guard = 0;
  while (items.length < length && guard < 500) {
    guard += 1;
    const item = pool[Math.floor(random() * pool.length)];
    if (!item) continue;
    // Avoid the same character twice in a row so prompts stay varied
    if (items[items.length - 1] === item) continue;
    items.push(item);
  }

  return items;
}

// =============================================================================
// String prompt evaluation for conversion categories
// (Katakana, Halfwidth Katakana, Fullwidth Romaji)
// =============================================================================

/** Categories whose string prompts need an IME conversion step. */
export type StringConversionKind = 'katakana' | 'halfwidth' | 'fullwidth';

export interface StringEvaluation {
  status: 'correct' | 'intermediate' | 'wrong';
  /** Index of the character that failed (only for 'wrong'; -1 otherwise). */
  wrongIndex: number;
}

/**
 * Returns the conversion kind when every character of the string belongs to one
 * conversion category, otherwise null (regular kana / romaji strings use the
 * normal per-character evaluation).
 */
export function getStringConversionKind(items: string[]): StringConversionKind | null {
  if (items.length === 0) return null;
  if (items.every((item) => KATAKANA_CHARACTER_SET.has(item))) return 'katakana';
  if (items.every((item) => HALFWIDTH_KATAKANA_SET.has(item))) return 'halfwidth';
  if (items.every((item) => ROMAJI_FULLWIDTH_SET.has(item))) return 'fullwidth';
  return null;
}

/** Inverse romaji map (romaji spelling -> hiragana), longest spellings first. */
const ROMAJI_TO_KANA: Array<[string, string]> = (() => {
  const pairs: Array<[string, string]> = [];
  for (const [kana, romajis] of Object.entries(KANA_ROMAJI_MAP)) {
    // Only hiragana keys (U+3041..U+3096)
    if (kana.length !== 1) continue;
    const code = kana.charCodeAt(0);
    if (code < 0x3041 || code > 0x3096) continue;
    for (const romaji of romajis) {
      if (/^[a-z']+$/.test(romaji)) pairs.push([romaji, kana]);
    }
  }
  pairs.sort((a, b) => b[0].length - a[0].length);
  return pairs;
})();

/**
 * Converts a romaji string to hiragana the way an IME composition does:
 * complete syllables become hiragana, an incomplete tail stays as ASCII.
 * e.g. 'kana' -> 'かな', 'kan' -> 'かn', 'ka' -> 'か', 'k' -> 'k'.
 */
function romajiStringToHiragana(ascii: string): string {
  const lower = ascii.toLowerCase();
  let out = '';
  let index = 0;
  while (index < lower.length) {
    let matched = false;
    for (const [romaji, kana] of ROMAJI_TO_KANA) {
      if (lower.startsWith(romaji, index)) {
        out += kana;
        index += romaji.length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      out += lower[index];
      index += 1;
    }
  }
  return out;
}

/**
 * Forms accepted for one character of a string prompt before (or instead of)
 * its converted form: the converted character itself, its hiragana/katakana/ASCII
 * intermediates, and its romaji spellings.
 */
function getItemForms(item: string, kind: StringConversionKind): string[] {
  const forms = new Set<string>([item]);
  const intermediates =
    kind === 'katakana'
      ? KATAKANA_INTERMEDIATE_MAP[item]
      : kind === 'halfwidth'
        ? HALFWIDTH_KATAKANA_INTERMEDIATE_MAP[item]
        : ROMAJI_FULLWIDTH_INTERMEDIATE_MAP[item];
  for (const form of intermediates ?? []) {
    if (form) forms.add(form);
  }
  for (const romaji of KANA_ROMAJI_MAP[item] ?? []) {
    if (romaji) forms.add(romaji);
  }
  return Array.from(forms);
}

/**
 * Whole-string pre-conversion forms for fullwidth romaji prompts.
 * A fullwidth string is produced by typing romaji/hiragana for the whole string and
 * pressing F9 once at the end (or by typing fullwidth characters directly).
 */
function buildFullwidthPreludes(items: string[]): string[] {
  const asciiParts = items.map((item) => KANA_ROMAJI_MAP[item]?.[0] ?? '');
  if (asciiParts.some((part) => !part)) return [];
  const set = new Set<string>();
  const ascii = asciiParts.join('');
  set.add(ascii);
  const jisHiragana = asciiParts
    .map((a) => JIS_KEY_TO_HIRAGANA[a] ?? JIS_KEY_TO_HIRAGANA[a.toLowerCase()] ?? '')
    .join('');
  if (jisHiragana) set.add(jisHiragana);
  const hiragana = romajiStringToHiragana(ascii);
  if (hiragana) set.add(hiragana);
  // IME composition forms while typing the romaji (e.g. 'k', 'ka', 'かn', 'かな')
  for (let k = 1; k <= ascii.length; k++) {
    const partial = romajiStringToHiragana(ascii.slice(0, k));
    if (partial) set.add(partial);
  }
  return Array.from(set).filter((form) => form.length > 0);
}

/** True when the input matches a concatenation of allowed forms for all items. */
function parseAllForms(
  input: string,
  items: string[],
  formsByItem: string[][]
): boolean {
  const memo = new Map<string, boolean>();
  const dfs = (itemIndex: number, pos: number): boolean => {
    if (itemIndex === items.length) return pos === input.length;
    const key = `${itemIndex}:${pos}`;
    const cached = memo.get(key);
    if (cached !== undefined) return cached;
    let ok = false;
    for (const form of formsByItem[itemIndex] ?? []) {
      if (form && input.startsWith(form, pos) && dfs(itemIndex + 1, pos + form.length)) {
        ok = true;
        break;
      }
    }
    memo.set(key, ok);
    return ok;
  };
  return dfs(0, 0);
}

/**
 * Checks whether the input is a valid partial state: either it fully matches
 * some forms so far, or it ends in the middle of the next allowed form.
 */
function canProgress(input: string, items: string[], formsByItem: string[][]): {
  progress: boolean;
  deepestItem: number;
} {
  let deepestItem = 0;
  let progress = false;
  const visited = new Set<string>();
  const dfs = (itemIndex: number, pos: number): boolean => {
    if (itemIndex > deepestItem) deepestItem = itemIndex;
    if (pos === input.length) {
      progress = true;
      return true;
    }
    if (itemIndex === items.length) return false;
    const key = `${itemIndex}:${pos}`;
    if (visited.has(key)) return false;
    visited.add(key);
    const remainder = input.slice(pos);
    for (const form of formsByItem[itemIndex] ?? []) {
      if (!form) continue;
      if (input.startsWith(form, pos)) {
        if (dfs(itemIndex + 1, pos + form.length)) return true;
      } else if (form.startsWith(remainder)) {
        // Input ends inside this form (still typing it)
        progress = true;
        return true;
      }
    }
    return false;
  };
  dfs(0, 0);
  return { progress, deepestItem };
}

/**
 * Evaluates the full input against a conversion-category string prompt.
 *
 * Accepts both ways real IME users type these strings:
 * - Convert after every character (e.g. 'カな' -> 'カナ').
 * - Type the hiragana/romaji for the whole string, then convert once at the end
 *   (e.g. 'かな' -> F7 -> 'カナ', 'かな' -> F9 -> 'ｋａｎａ').
 */
export function evaluateConversionStringInput(
  inputValue: string,
  items: string[],
  kind: StringConversionKind
): StringEvaluation {
  const target = items.join('');

  // Fully converted target
  if (inputValue === target) return { status: 'correct', wrongIndex: -1 };

  // Partial direct typing (e.g. fullwidth or katakana characters typed one by one)
  if (target.startsWith(inputValue)) return { status: 'intermediate', wrongIndex: -1 };

  // Fullwidth romaji: pre-conversion romaji / hiragana forms for the whole string
  if (kind === 'fullwidth') {
    for (const prelude of buildFullwidthPreludes(items)) {
      if (prelude === inputValue || prelude.startsWith(inputValue)) {
        return { status: 'intermediate', wrongIndex: -1 };
      }
    }
  }

  const formsByItem = items.map((item) => getItemForms(item, kind));

  // Whole string in pre-conversion or mixed forms (e.g. 'かな' for 'カナ', 'カな' for 'カナ')
  if (parseAllForms(inputValue, items, formsByItem)) {
    return { status: 'intermediate', wrongIndex: -1 };
  }

  const { progress, deepestItem } = canProgress(inputValue, items, formsByItem);
  if (progress) return { status: 'intermediate', wrongIndex: -1 };

  const wrongIndex = Math.min(Math.max(deepestItem, 0), items.length - 1);
  return { status: 'wrong', wrongIndex };
}
