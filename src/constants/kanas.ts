import {
  KanaState,
  KanaCategoryId,
  KanaCategoryConfig,
  KanaCategoryGroupConfig,
  InputMode,
  PromptMode,
} from '@/types/kana';

/**
 * Number of upcoming kana characters shown ahead of the current active prompt.
 */
export const LOOKAHEAD = 1;

/**
 * Baseline ease score assigned to each character at the start.
 * Retained for backward-compatible save state exports.
 */
export const DEFAULT_INITIAL_EASE = 2;

/**
 * Baseline Leitner stage assigned to each character at the start (Stage 0).
 */
export const DEFAULT_INITIAL_STAGE = 0;

/**
 * Keystroke interval configuration for each Leitner stage:
 * - Stage 0 (Lapse / New): review immediately within 2 to 3 characters.
 * - Stage 1 (Reinforce): review in 5 to 7 characters.
 * - Stage 2 (Familiar): review in 12 to 16 characters.
 * - Stage 3 (Proficient): review in 25 to 35 characters.
 * - Stage 4 (Mastered): review in 50 to 70 characters.
 * - Stage 5 (Retained): review in 100 to 140 characters.
 */
export const STAGE_INTERVALS: Record<number, { min: number; max: number }> = {
  0: { min: 2, max: 3 },
  1: { min: 5, max: 7 },
  2: { min: 12, max: 16 },
  3: { min: 25, max: 35 },
  4: { min: 50, max: 70 },
  5: { min: 100, max: 140 },
};

// =============================================================================
// Character Sets for Japanese Kana Keyboard (JIS Kana Layout)
// =============================================================================

/**
 * Unmodified single-key basic kana ordered by standard Japanese touch-typing keyboard rows:
 * Home row (ASDF), QWERTY row, Number row, and Bottom row (ZXCV).
 * Total: 45 characters.
 */
export const BASIC_KANA_CHARACTERS =
  'ちとしはきくまのりれけたていすかんなにらせむろぬふあうえおやゆよわほへつさそひこみもねるめ';

/**
 * Characters requiring the Shift modifier key:
 * - Particle を (Shift + 0 / わ)
 * - Small vowels: ぁ ぃ ぅ ぇ ぉ
 * - Small sokuon: っ
 * - Small ya-line: ゃ ゅ ょ
 * - Small wa, ka, ke: ゎ ゕ ゖ
 * Total: 13 characters.
 */
export const SHIFT_MODIFIER_CHARACTERS =
  'をぁぃぅぇぉっゃゅょ';

/**
 * Mapping connecting each small kana character (小文字 / 小書き) to its regular counterpart
 * and a visual comparison label. Used by the UI to highlight small kana so learners do not
 * confuse them with standard full-sized kana.
 */
export const SMALL_KANA_MAP: Record<string, { regular: string; label: string }> = {
  'ぁ': { regular: 'あ', label: 'small ぁ (vs あ)' },
  'ぃ': { regular: 'い', label: 'small ぃ (vs い)' },
  'ぅ': { regular: 'う', label: 'small ぅ (vs う)' },
  'ぇ': { regular: 'え', label: 'small ぇ (vs え)' },
  'ぉ': { regular: 'お', label: 'small ぉ (vs お)' },
  'っ': { regular: 'つ', label: 'small っ (sokuon, vs つ)' },
  'ゃ': { regular: 'や', label: 'small ゃ (vs や)' },
  'ゅ': { regular: 'ゆ', label: 'small ゅ (vs ゆ)' },
  'ょ': { regular: 'よ', label: 'small ょ (vs よ)' },
  'ァ': { regular: 'ア', label: 'small ァ (vs ア)' },
  'ィ': { regular: 'イ', label: 'small ィ (vs イ)' },
  'ゥ': { regular: 'ウ', label: 'small ゥ (vs ウ)' },
  'ェ': { regular: 'エ', label: 'small ェ (vs エ)' },
  'ォ': { regular: 'オ', label: 'small ォ (vs オ)' },
  'ッ': { regular: 'ツ', label: 'small ッ (sokuon, vs ツ)' },
  'ャ': { regular: 'ヤ', label: 'small ャ (vs ヤ)' },
  'ュ': { regular: 'ユ', label: 'small ュ (vs ユ)' },
  'ョ': { regular: 'ヨ', label: 'small ョ (vs ヨ)' },
  'ｧ': { regular: 'ｱ', label: 'small ｧ (vs ｱ)' },
  'ｨ': { regular: 'ｲ', label: 'small ｨ (vs ｲ)' },
  'ｩ': { regular: 'ｳ', label: 'small ｩ (vs ｳ)' },
  'ｪ': { regular: 'ｴ', label: 'small ｪ (vs ｴ)' },
  'ｫ': { regular: 'ｵ', label: 'small ｫ (vs ｵ)' },
  'ｯ': { regular: 'ﾂ', label: 'small ｯ (sokuon, vs ﾂ)' },
  'ｬ': { regular: 'ﾔ', label: 'small ｬ (vs ﾔ)' },
  'ｭ': { regular: 'ﾕ', label: 'small ｭ (vs ﾕ)' },
  'ｮ': { regular: 'ﾖ', label: 'small ｮ (vs ﾖ)' },
};

/**
 * Voiced kana characters (Dakuten) created by typing the base kana followed by the voiced mark ゛:
 * Covers が/ざ/だ/ば rows and voiced vowel ゔ.
 * Total: 21 characters.
 */
export const DAKUTEN_CHARACTERS =
  'がぎぐげござじずぜぞだぢづでどばびぶべぼゔ';

/**
 * Semi-voiced kana characters (Handakuten) created by typing the base kana followed by the semi-voiced mark ゜:
 * Covers the ぱ row (ぱ ぴ ぷ ぺ ぽ).
 * Total: 5 characters.
 */
export const HANDAKUTEN_CHARACTERS =
  'ぱぴぷぺぽ';

/**
 * Japanese punctuation marks and symbol keys directly accessible on a kana keyboard layout:
 * - Chouonpu (prolonged sound mark): ー
 * - Touten (Japanese comma): 、
 * - Kuten (Japanese period / full stop): 。
 * - Nakaguro (Japanese middle dot): ・
 * - Japanese quotation brackets: 「 and 」
 * - Standalone voiced mark (Dakuten): ゛
 * - Standalone semi-voiced mark (Handakuten): ゜
 * Total: 8 characters.
 */
export const PUNCTUATION_AND_SYMBOL_CHARACTERS =
  'ー、。・「」゛゜？…！〜';

/**
 * Mapping of compound two-stroke kana (Dakuten and Handakuten) to their unvoiced base kana.
 * When typing a dakuten/handakuten on a Japanese Kana layout, the user first inputs the base
 * character (e.g. 'か' for 'が', or 'は' for 'ぱ') and then presses the modifier key ('゛' or '゜').
 * This mapping allows the trainer to recognize the first keystroke as an intermediate state
 * rather than prematurely penalizing the user with a 'wrong' SRS penalty.
 */
export const COMPOUND_KANA_BASE_MAP: Record<string, string> = {
  // Dakuten (Voiced kana: base + ゛)
  'が': 'か', 'ぎ': 'き', 'ぐ': 'く', 'げ': 'け', 'ご': 'こ',
  'ざ': 'さ', 'じ': 'し', 'ず': 'す', 'ぜ': 'せ', 'ぞ': 'そ',
  'だ': 'た', 'ぢ': 'ち', 'づ': 'つ', 'で': 'て', 'ど': 'と',
  'ば': 'は', 'び': 'ひ', 'ぶ': 'ふ', 'べ': 'へ', 'ぼ': 'ほ',
  'ゔ': 'う',
  // Handakuten (Semi-voiced kana: base + ゜)
  'ぱ': 'は', 'ぴ': 'ひ', 'ぷ': 'ふ', 'ぺ': 'へ', 'ぽ': 'ほ',
};

/**
 * Metadata for each supported keyboard input mode.
 */
export interface InputModeConfig {
  id: InputMode;
  label: string;
  description: string;
}

export const INPUT_MODE_CONFIGS: InputModeConfig[] = [
  {
    id: 'kana',
    label: 'JIS Kana',
    description: 'Desktop JIS direct kana keyboard (89 chars)',
  },
  {
    id: '12-key',
    label: '12-Key Flick',
    description: 'Mobile 12-key flick keyboard (84 chars)',
  },
  {
    id: 'gojuon',
    label: '50-Sounds',
    description: '50-sounds Japanese grid keyboard (84 chars)',
  },
  {
    id: 'romaji-ime',
    label: 'Romaji IME',
    description: 'Auto-converting QWERTY Japanese IME on mobile & PC (87 chars)',
  },
  {
    id: 'romaji',
    label: 'Pure Romaji',
    description: 'Pure ASCII romaji typing without an IME (87 chars)',
  },
];

/**
 * Characters from the desktop JIS set that are NOT available on the basic
 * mobile 12-key flick screen or 50-sounds main grid (they require switching to a
 * symbol page, or in the case of standalone ゛/゜, only modify a preceding kana).
 */
export const MOBILE_UNAVAILABLE_CHARACTERS = new Set(['・', '「', '」', '゛', '゜']);

/**
 * Standalone ゛ and ゜ marks cannot be typed directly in Romaji or Romaji IME.
 */
export const ROMAJI_UNAVAILABLE_CHARACTERS = new Set(['゛', '゜','・', '「', '」','…','〜', '？','！','ー','、','。']);

export const ROMAJI_IME_UNAVAILABLE_CHARACTERS = new Set(['゛', '゜','・', '「', '」','…','〜', '？','！','ー','、','。']);

export const GOJUON_UNAVAILABLE_CHARACTERS = new Set(['？', '…','〜']);

export const KANA_UNAVAILABLE_CHARACTERS = new Set(['？', '…', '！', '〜']);

/**
 * Valid ASCII romaji sequences for every romaji-typeable kana & punctuation mark.
 * Includes standard Hepburn, Kunrei-shiki, Nihon-shiki, and IME variants.
 */
export const KANA_ROMAJI_MAP: Record<string, string[]> = {
  // Basic vowels
  'あ': ['a'], 'い': ['i', 'yi'], 'う': ['u', 'wu', 'whu'], 'え': ['e'], 'お': ['o'],
  // K-row
  'か': ['ka', 'ca'], 'き': ['ki'], 'く': ['ku', 'cu', 'qu'], 'け': ['ke'], 'こ': ['ko', 'co'],
  // S-row
  'さ': ['sa'], 'し': ['shi', 'si', 'ci'], 'す': ['su'], 'せ': ['se', 'ce'], 'そ': ['so'],
  // T-row
  'た': ['ta'], 'ち': ['chi', 'ti'], 'つ': ['tsu', 'tu'], 'て': ['te'], 'と': ['to'],
  // N-row
  'な': ['na'], 'に': ['ni'], 'ぬ': ['nu'], 'ね': ['ne'], 'の': ['no'],
  // H-row
  'は': ['ha'], 'ひ': ['hi'], 'ふ': ['fu', 'hu'], 'へ': ['he'], 'ほ': ['ho'],
  // M-row
  'ま': ['ma'], 'み': ['mi'], 'む': ['mu'], 'め': ['me'], 'も': ['mo'],
  // Y-row
  'や': ['ya'], 'ゆ': ['yu'], 'よ': ['yo'],
  // R-row
  'ら': ['ra'], 'り': ['ri'], 'る': ['ru'], 'れ': ['re'], 'ろ': ['ro'],
  // W-row & syllabic N
  'わ': ['wa'], 'を': ['wo'], 'ん': ['nn', "n'", 'xn'],
  // Dakuten
  'が': ['ga'], 'ぎ': ['gi'], 'ぐ': ['gu'], 'げ': ['ge'], 'ご': ['go'],
  'ざ': ['za'], 'じ': ['ji', 'zi'], 'ず': ['zu'], 'ぜ': ['ze'], 'ぞ': ['zo'],
  'だ': ['da'], 'ぢ': ['di'], 'づ': ['du'], 'で': ['de'], 'ど': ['do'],
  'ば': ['ba'], 'び': ['bi'], 'ぶ': ['bu'], 'べ': ['be'], 'ぼ': ['bo'],
  'ゔ': ['vu'],
  // Handakuten
  'ぱ': ['pa'], 'ぴ': ['pi'], 'ぷ': ['pu'], 'ぺ': ['pe'], 'ぽ': ['po'],
  // Small kana
  'ぁ': ['la', 'xa'], 'ぃ': ['li', 'xi', 'lyi', 'xyi'], 'ぅ': ['lu', 'xu'],
  'ぇ': ['le', 'xe', 'lye', 'xye'], 'ぉ': ['lo', 'xo'],
  'っ': ['ltu', 'ltsu', 'xtu', 'xtsu'],
  'ゃ': ['lya', 'xya'], 'ゅ': ['lyu', 'xyu'], 'ょ': ['lyo', 'xyo'],
  // Punctuation
  'ー': ['-'],
  '、': [','],
  '。': ['.'],
  '・': ['/'],
  '「': ['['],
  '」': [']'],
};

/**
 * Intermediate characters produced while tapping/cycling the `゛゜小` key on a
 * mobile 12-key flick keyboard before reaching the target character.
 * - Small kana (ぁぃぅぇぉっゃゅょ): base -> small (2 inputs)
 * - Dakuten (が..ぼ): base -> dakuten (2 inputs); づ & ゔ pass through small kana (3 inputs)
 * - Handakuten (ぱ..ぽ): base -> dakuten -> handakuten (3 inputs)
 */
export const MOBILE_INTERMEDIATE_MAP: Record<string, string[]> = {
  // Small kana
  'ぁ': ['あ'], 'ぃ': ['い'], 'ぅ': ['う'], 'ぇ': ['え'], 'ぉ': ['お'],
  'っ': ['つ'], 'ゃ': ['や'], 'ゅ': ['ゆ'], 'ょ': ['よ'],
  // Dakuten
  'が': ['か'], 'ぎ': ['き'], 'ぐ': ['く'], 'げ': ['け'], 'ご': ['こ'],
  'ざ': ['さ'], 'じ': ['し'], 'ず': ['す'], 'ぜ': ['せ'], 'ぞ': ['そ'],
  'だ': ['た'], 'ぢ': ['ち'], 'づ': ['つ', 'っ'], 'で': ['て'], 'ど': ['と'],
  'ば': ['は'], 'び': ['ひ'], 'ぶ': ['ふ'], 'べ': ['へ'], 'ぼ': ['ほ'],
  'ゔ': ['う', 'ぅ'],
  // Handakuten
  'ぱ': ['は', 'ば'], 'ぴ': ['ひ', 'び'], 'ぷ': ['ふ', 'ぶ'], 'ぺ': ['へ', 'べ'], 'ぽ': ['ほ', 'ぼ'],
};

/**
 * Converts a hiragana character (U+3041..U+3094) to its katakana counterpart.
 */
function hiraganaToKatakanaChar(ch: string): string {
  const code = ch.charCodeAt(0);
  if (code >= 0x3041 && code <= 0x3094) {
    return String.fromCharCode(code + 0x60);
  }
  return ch;
}

const KATAKANA_SOURCE_HIRAGANA =
  BASIC_KANA_CHARACTERS +
  SHIFT_MODIFIER_CHARACTERS +
  DAKUTEN_CHARACTERS +
  HANDAKUTEN_CHARACTERS;

/**
 * Katakana conversion characters (81 characters: basic, small, voiced, semi-voiced).
 * Designed for desktop IME conversion (typing hiragana then pressing a conversion key
 * such as F7 / Space / Katakana); disabled by default so phones can keep it off.
 */
export const KATAKANA_CHARACTERS: string = KATAKANA_SOURCE_HIRAGANA.split('')
  .map(hiraganaToKatakanaChar)
  .join('');

export const KATAKANA_CHARACTER_SET: Set<string> = new Set(KATAKANA_CHARACTERS.split(''));

/**
 * Intermediate characters produced while typing a Katakana character prior to
 * pressing the IME Katakana conversion key (e.g. F7 / Katakana / Space):
 * - Direct hiragana equivalent (e.g. 'あ' for 'ア', 'が' for 'ガ')
 * - Any unvoiced/dakuten hiragana base (e.g. 'か' for 'ガ', 'は'/'ば' for 'パ')
 * - Katakana unvoiced base in case the user converts before adding ゛/゜ (e.g. 'カ' for 'ガ')
 */
export const KATAKANA_INTERMEDIATE_MAP: Record<string, string[]> = {};
for (const h of KATAKANA_SOURCE_HIRAGANA) {
  const k = hiraganaToKatakanaChar(h);
  const intermediates = new Set<string>([h]);
  const compoundBase = COMPOUND_KANA_BASE_MAP[h];
  if (compoundBase) {
    intermediates.add(compoundBase);
    intermediates.add(hiraganaToKatakanaChar(compoundBase));
  }
  const mobileIntermediates = MOBILE_INTERMEDIATE_MAP[h];
  if (mobileIntermediates) {
    for (const m of mobileIntermediates) {
      intermediates.add(m);
      intermediates.add(hiraganaToKatakanaChar(m));
    }
  }
  KATAKANA_INTERMEDIATE_MAP[k] = Array.from(intermediates);

  // Mirror romaji mappings so Pure Romaji & Romaji IME also recognize Katakana targets
  const hiraganaRomaji = KANA_ROMAJI_MAP[h];
  if (hiraganaRomaji) {
    KANA_ROMAJI_MAP[k] = hiraganaRomaji;
  }
}

const HIRAGANA_TO_HALFWIDTH_BASE: Record<string, string> = {
  'あ': 'ｱ', 'い': 'ｲ', 'う': 'ｳ', 'え': 'ｴ', 'お': 'ｵ',
  'か': 'ｶ', 'き': 'ｷ', 'く': 'ｸ', 'け': 'ｹ', 'こ': 'ｺ',
  'さ': 'ｻ', 'し': 'ｼ', 'す': 'ｽ', 'せ': 'ｾ', 'そ': 'ｿ',
  'た': 'ﾀ', 'ち': 'ﾁ', 'つ': 'ﾂ', 'て': 'ﾃ', 'と': 'ﾄ',
  'な': 'ﾅ', 'に': 'ﾆ', 'ぬ': 'ﾇ', 'ね': 'ﾈ', 'の': 'ﾉ',
  'は': 'ﾊ', 'ひ': 'ﾋ', 'ふ': 'ﾌ', 'へ': 'ﾍ', 'ほ': 'ﾎ',
  'ま': 'ﾏ', 'み': 'ﾐ', 'む': 'ﾑ', 'め': 'ﾒ', 'も': 'ﾓ',
  'や': 'ﾔ', 'ゆ': 'ﾕ', 'よ': 'ﾖ',
  'ら': 'ﾗ', 'り': 'ﾘ', 'る': 'ﾙ', 'れ': 'ﾚ', 'ろ': 'ﾛ',
  'わ': 'ﾜ', 'を': 'ｦ', 'ん': 'ﾝ',
  'ぁ': 'ｧ', 'ぃ': 'ｨ', 'ぅ': 'ｩ', 'ぇ': 'ｪ', 'ぉ': 'ｫ',
  'っ': 'ｯ', 'ゃ': 'ｬ', 'ゅ': 'ｭ', 'ょ': 'ｮ',
};

function hiraganaToHalfwidthKatakana(h: string): string {
  const direct = HIRAGANA_TO_HALFWIDTH_BASE[h];
  if (direct) return direct;
  const base = COMPOUND_KANA_BASE_MAP[h];
  if (base) {
    const hwBase = HIRAGANA_TO_HALFWIDTH_BASE[base] ?? base;
    const mark = HANDAKUTEN_CHARACTERS.includes(h) ? 'ﾟ' : 'ﾞ';
    return hwBase + mark;
  }
  return h;
}

/**
 * Ordered list of all 81 Halfwidth Katakana characters (multi-code-unit strings for ｶﾞ..ﾊﾟ).
 * Kept as an array so voiced/semi-voiced marks stay bound to their base character.
 */
export const HALFWIDTH_KATAKANA_LIST: string[] =
  KATAKANA_SOURCE_HIRAGANA.split('').map(hiraganaToHalfwidthKatakana);

export const HALFWIDTH_KATAKANA_CHARACTERS: string = HALFWIDTH_KATAKANA_LIST.join('');

export const HALFWIDTH_KATAKANA_SET: Set<string> = new Set(HALFWIDTH_KATAKANA_LIST);

/**
 * Intermediate characters produced while typing a Halfwidth Katakana character prior
 * to pressing the IME conversion key (e.g. F8 / Katakana / Space):
 * includes hiragana intermediates, fullwidth katakana intermediates, and halfwidth unvoiced base.
 */
export const HALFWIDTH_KATAKANA_INTERMEDIATE_MAP: Record<string, string[]> = {};
for (const h of KATAKANA_SOURCE_HIRAGANA) {
  const k = hiraganaToKatakanaChar(h);
  const hw = hiraganaToHalfwidthKatakana(h);
  const intermediates = new Set<string>([k, ...(KATAKANA_INTERMEDIATE_MAP[k] ?? [])]);
  if (hw.length > 1 && hw[0]) {
    intermediates.add(hw[0]);
  }
  HALFWIDTH_KATAKANA_INTERMEDIATE_MAP[hw] = Array.from(intermediates);

  const hiraganaRomaji = KANA_ROMAJI_MAP[h];
  if (hiraganaRomaji) {
    KANA_ROMAJI_MAP[hw] = hiraganaRomaji;
  }
}

/**
 * Standard English-keyboard Romaji characters: lowercase (a-z), uppercase (A-Z),
 * numbers (0-9), and symbols (94 chars).
 */
export const ROMAJI_ASCII_CHARACTERS =
  'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';
export const ROMAJI_ASCII_SET: Set<string> = new Set(ROMAJI_ASCII_CHARACTERS.split(''));

/**
 * Fullwidth Romaji characters (ａ-ｚ, ０-９, ！-～, 68 chars, e.g. ｋ) produced by Japanese IME
 * fullwidth alphanumeric mode or prior to converting back to normal ASCII characters.
 * Uppercase fullwidth letters (Ａ-Ｚ) cannot be produced with a single IME conversion and are excluded.
 */
export const ROMAJI_FULLWIDTH_CHARACTERS =
  'ａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ' +
  '０１２３４５６７８９' +
  '！＂＃＄％＆＇（）＊＋，－．／：；＜＝＞？＠［＼］＾＿｀｛｜｝～';
export const ROMAJI_FULLWIDTH_SET: Set<string> = new Set(ROMAJI_FULLWIDTH_CHARACTERS.split(''));

/**
 * JIS Kana physical key mapping (letters, digits, symbols -> hiragana) plus Romaji-IME
 * vowel/n/punctuation hiragana, representing the intermediate hiragana state produced before
 * pressing F9 to convert to fullwidth romaji (ａ-ｚ, ０-９, ！-～).
 */
export const JIS_KEY_TO_HIRAGANA: Record<string, string> = {
  a: 'ち', b: 'こ', c: 'そ', d: 'し', e: 'い', f: 'は', g: 'き',
  h: 'く', i: 'に', j: 'ま', k: 'の', l: 'り', m: 'も', n: 'み',
  o: 'ら', p: 'せ', q: 'た', r: 'す', s: 'と', t: 'か', u: 'な',
  v: 'ひ', w: 'て', x: 'さ', y: 'ん', z: 'つ',
  '0': 'わ', '1': 'ぬ', '2': 'ふ', '3': 'あ', '4': 'う',
  '5': 'え', '6': 'お', '7': 'や', '8': 'ゆ', '9': 'よ',
  ',': 'ね', '.': 'る', '/': 'め', '-': 'ほ', '=': 'ほ',
  ';': 'れ', ':': 'け', '[': '゛', ']': '゜', '\\': 'ろ',
  '^': 'へ', '@': '゛',
};

const ROMAJI_VOWEL_TO_HIRAGANA: Record<string, string> = {
  a: 'あ', e: 'え', i: 'い', n: 'ん', o: 'お', u: 'う',
  ',': '、', '.': '。', '-': 'ー', '/': '・', '[': '「', ']': '」',
};

/**
 * Intermediate mappings between normal ASCII romaji, pre-F9 hiragana, and fullwidth romaji:
 * - Typing 'ｋ' on an IME before converting back to 'k' is an intermediate for 'k'.
 * - Typing 'k' or its hiragana key ('の') before pressing F9 to convert to 'ｋ' is an intermediate for 'ｋ'.
 */
export const ROMAJI_ASCII_INTERMEDIATE_MAP: Record<string, string[]> = {};
export const ROMAJI_FULLWIDTH_INTERMEDIATE_MAP: Record<string, string[]> = {};

/**
 * Returns the fullwidth counterpart of a printable ASCII character (0x21..0x7E), or undefined.
 */
function asciiToFullwidth(ch: string): string | undefined {
  const code = ch.charCodeAt(0);
  if (code >= 0x21 && code <= 0x7e) {
    return String.fromCharCode(code + 0xfee0);
  }
  return undefined;
}

/** Uppercase ASCII letters have no single-conversion fullwidth counterpart. */
function isUppercaseAscii(ch: string): boolean {
  return ch >= 'A' && ch <= 'Z';
}

for (const ascii of ROMAJI_ASCII_CHARACTERS) {
  KANA_ROMAJI_MAP[ascii] = [ascii];
  const fw = isUppercaseAscii(ascii) ? undefined : asciiToFullwidth(ascii);
  if (!fw) continue;
  ROMAJI_ASCII_INTERMEDIATE_MAP[ascii] = [fw];
  const fwIntermediates = new Set<string>([ascii]);
  const jisHiragana =
    JIS_KEY_TO_HIRAGANA[ascii] ?? JIS_KEY_TO_HIRAGANA[ascii.toLowerCase()];
  if (jisHiragana) fwIntermediates.add(jisHiragana);
  const romajiHiragana =
    ROMAJI_VOWEL_TO_HIRAGANA[ascii] ?? ROMAJI_VOWEL_TO_HIRAGANA[ascii.toLowerCase()];
  if (romajiHiragana) fwIntermediates.add(romajiHiragana);
  ROMAJI_FULLWIDTH_INTERMEDIATE_MAP[fw] = Array.from(fwIntermediates);
  KANA_ROMAJI_MAP[fw] = [ascii];
}

/**
 * Group subdividers organizing category switches in the UI.
 */
export const KANA_CATEGORY_GROUPS: KanaCategoryGroupConfig[] = [
  {
    id: 'kana',
    label: 'Kana Keyboard',
    categoryIds: ['basic', 'dakuten', 'handakuten', 'shift', 'punctuation'],
  },
  {
    id: 'katakana',
    label: 'Katakana Extras',
    categoryIds: ['katakana', 'halfwidthKatakana'],
    notRecommended: true,
  },
  {
    id: 'romaji',
    label: 'Romaji',
    categoryIds: ['romajiAscii', 'romajiFullwidth'],
    notRecommended: true,
  },
];

/**
 * Categories marked as "Not recommended (very hard)" in the UI.
 */
export const NOT_RECOMMENDED_CATEGORIES: KanaCategoryId[] = [
  'katakana',
  'halfwidthKatakana',
  'romajiAscii',
  'romajiFullwidth',
];

export const NOT_RECOMMENDED_TOOLTIP = 'Not recommended (very hard)';

/**
 * Prompt mode configuration.
 * - single: one character per answer (always unlocked)
 * - short: 2-5 character strings (unlocks at level 10)
 * - long: 6-10 character strings (unlocks at level 15)
 */
export interface PromptModeConfig {
  id: PromptMode;
  label: string;
  description: string;
  /** Minimum player level required to select this mode */
  minLevel: number;
  /** Shortest prompt length in characters */
  minChars: number;
  /** Longest prompt length in characters */
  maxChars: number;
}

export const PROMPT_MODE_CONFIGS: PromptModeConfig[] = [
  {
    id: 'single',
    label: 'Single',
    description: 'One character per answer',
    minLevel: 1,
    minChars: 1,
    maxChars: 1,
  },
  {
    id: 'short',
    label: 'Short Strings',
    description: '2-5 characters per answer, no symbols',
    minLevel: 10,
    minChars: 2,
    maxChars: 5,
  },
  {
    id: 'long',
    label: 'Long Strings',
    description: '6-10 characters per answer, no symbols',
    minLevel: 15,
    minChars: 6,
    maxChars: 10,
  },
];

export const PROMPT_MODE_UNLOCK_LEVELS: Record<PromptMode, number> = {
  single: 1,
  short: 10,
  long: 15,
};

export function isPromptModeUnlocked(mode: PromptMode, level: number): boolean {
  return level >= (PROMPT_MODE_UNLOCK_LEVELS[mode] ?? 1);
}

const ROMAJI_EXTRA_CATEGORIES: KanaCategoryConfig[] = [
  {
    id: 'romajiAscii',
    label: 'Romaji (a-z, A-Z, ...)',
    characters: ROMAJI_ASCII_CHARACTERS,
    sample: 'aA1!...',
  },
  {
    id: 'romajiFullwidth',
    label: 'Fullwidth (ａ-ｚ, ０-９, ...)',
    characters: ROMAJI_FULLWIDTH_CHARACTERS,
    sample: 'ａｋ１！...',
  },
];

/**
 * Metadata configuration for each selectable quiz category switch.
 */
export const KANA_CATEGORIES: KanaCategoryConfig[] = [
  {
    id: 'basic',
    label: 'Basic Kana',
    characters: BASIC_KANA_CHARACTERS,
    sample: 'ちとし...',
  },
  {
    id: 'dakuten',
    label: 'Dakuten (゛)',
    characters: DAKUTEN_CHARACTERS,
    sample: 'がぎぐ...',
  },
  {
    id: 'handakuten',
    label: 'Handakuten (゜)',
    characters: HANDAKUTEN_CHARACTERS,
    sample: 'ぱぴぷ...',
  },
  {
    id: 'shift',
    label: 'Small / Shift',
    characters: SHIFT_MODIFIER_CHARACTERS,
    sample: 'ぁっを...',
  },
  {
    id: 'punctuation',
    label: 'Punctuation',
    characters: PUNCTUATION_AND_SYMBOL_CHARACTERS,
    sample: 'ー、。...',
  },
  {
    id: 'katakana',
    label: 'Katakana (カナ)',
    characters: KATAKANA_CHARACTERS,
    sample: 'アイウ...',
  },
  {
    id: 'halfwidthKatakana',
    label: 'Halfwidth (ｶﾅ)',
    characters: HALFWIDTH_KATAKANA_CHARACTERS,
    count: HALFWIDTH_KATAKANA_LIST.length,
    sample: 'ｱｲｳ...',
  },
  ...ROMAJI_EXTRA_CATEGORIES,
];

/**
 * Returns the category metadata adjusted for the active keyboard input mode.
 * - `12-key` & `gojuon`: `を` is in Basic Kana, Small Kana uses `小`, Punctuation is `ー、。`.
 * - `romaji` & `romaji-ime`: Punctuation excludes standalone `゛` and `゜` (`ー、。・「」`).
 * - `desktop`: full JIS Kana category set.
 */
export function getKanaCategoriesForMode(inputMode: InputMode): KanaCategoryConfig[] {
  if (inputMode === '12-key') {
    return [
      {
        id: 'basic',
        label: 'Basic Kana',
        characters: BASIC_KANA_CHARACTERS + 'を',
        sample: 'あいう...',
      },
      {
        id: 'dakuten',
        label: 'Dakuten (゛)',
        characters: DAKUTEN_CHARACTERS,
        sample: 'がぎぐ...',
      },
      {
        id: 'handakuten',
        label: 'Handakuten (゜)',
        characters: HANDAKUTEN_CHARACTERS,
        sample: 'ぱぴぷ...',
      },
      {
        id: 'shift',
        label: 'Small Kana (小)',
        characters: SHIFT_MODIFIER_CHARACTERS.replace('を', ''),
        sample: 'ぁっゃ...',
      },
      {
        id: 'punctuation',
        label: 'Punctuation',
        characters: 'ー、。？…！〜',
        sample: 'ー、。...',
      },
      {
        id: 'katakana',
        label: 'Katakana (カナ)',
        characters: KATAKANA_CHARACTERS,
        sample: 'アイウ...',
      },
      {
        id: 'halfwidthKatakana',
        label: 'Halfwidth (ｶﾅ)',
        characters: HALFWIDTH_KATAKANA_CHARACTERS,
        count: HALFWIDTH_KATAKANA_LIST.length,
        sample: 'ｱｲｳ...',
      },
      ...ROMAJI_EXTRA_CATEGORIES,
    ];
  }

  if (inputMode === 'gojuon') {
    return [
      {
        id: 'basic',
        label: 'Basic Kana',
        characters: BASIC_KANA_CHARACTERS + 'を',
        sample: 'あいう...',
      },
      {
        id: 'dakuten',
        label: 'Dakuten (゛)',
        characters: DAKUTEN_CHARACTERS,
        sample: 'がぎぐ...',
      },
      {
        id: 'handakuten',
        label: 'Handakuten (゜)',
        characters: HANDAKUTEN_CHARACTERS,
        sample: 'ぱぴぷ...',
      },
      {
        id: 'shift',
        label: 'Small Kana (小)',
        characters: SHIFT_MODIFIER_CHARACTERS.replace('を', ''),
        sample: 'ぁっゃ...',
      },
      {
        id: 'punctuation',
        label: 'Punctuation',
        characters: 'ー、。！',
        sample: 'ー、。！',
      },
      {
        id: 'katakana',
        label: 'Katakana (カナ)',
        characters: KATAKANA_CHARACTERS,
        sample: 'アイウ...',
      },
      {
        id: 'halfwidthKatakana',
        label: 'Halfwidth (ｶﾅ)',
        characters: HALFWIDTH_KATAKANA_CHARACTERS,
        count: HALFWIDTH_KATAKANA_LIST.length,
        sample: 'ｱｲｳ...',
      },
      ...ROMAJI_EXTRA_CATEGORIES,
    ];
  }

  if (inputMode === 'romaji-ime') {
    return [
      {
        id: 'basic',
        label: 'Basic Kana',
        characters: BASIC_KANA_CHARACTERS,
        sample: 'ちとし...',
      },
      {
        id: 'dakuten',
        label: 'Dakuten (゛)',
        characters: DAKUTEN_CHARACTERS,
        sample: 'がぎぐ...',
      },
      {
        id: 'handakuten',
        label: 'Handakuten (゜)',
        characters: HANDAKUTEN_CHARACTERS,
        sample: 'ぱぴぷ...',
      },
      {
        id: 'shift',
        label: 'Small / を',
        characters: SHIFT_MODIFIER_CHARACTERS,
        sample: 'ぁっを...',
      },
      {
        id: 'punctuation',
        label: 'Punctuation',
        characters: '',
        sample: 'N/A',
      },
      {
        id: 'katakana',
        label: 'Katakana (カナ)',
        characters: KATAKANA_CHARACTERS,
        sample: 'アイウ...',
      },
      {
        id: 'halfwidthKatakana',
        label: 'Halfwidth (ｶﾅ)',
        characters: HALFWIDTH_KATAKANA_CHARACTERS,
        count: HALFWIDTH_KATAKANA_LIST.length,
        sample: 'ｱｲｳ...',
      },
      ...ROMAJI_EXTRA_CATEGORIES,
    ];
  }

  if (inputMode === 'romaji') {
    return [
      {
        id: 'basic',
        label: 'Basic Kana',
        characters: BASIC_KANA_CHARACTERS,
        sample: 'ちとし...',
      },
      {
        id: 'dakuten',
        label: 'Dakuten (゛)',
        characters: DAKUTEN_CHARACTERS,
        sample: 'がぎぐ...',
      },
      {
        id: 'handakuten',
        label: 'Handakuten (゜)',
        characters: HANDAKUTEN_CHARACTERS,
        sample: 'ぱぴぷ...',
      },
      {
        id: 'shift',
        label: 'Small / を',
        characters: SHIFT_MODIFIER_CHARACTERS,
        sample: 'ぁっを...',
      },
      {
        id: 'punctuation',
        label: 'Punctuation',
        characters: '',
        sample: 'N/A',
      },
      {
        id: 'katakana',
        label: 'Katakana (カナ)',
        characters: KATAKANA_CHARACTERS,
        sample: 'アイウ...',
      },
      {
        id: 'halfwidthKatakana',
        label: 'Halfwidth (ｶﾅ)',
        characters: HALFWIDTH_KATAKANA_CHARACTERS,
        count: HALFWIDTH_KATAKANA_LIST.length,
        sample: 'ｱｲｳ...',
      },
      ...ROMAJI_EXTRA_CATEGORIES,
    ];
  }

  // 'kana' (JIS Kana desktop layout)
  return [
    {
      id: 'basic',
      label: 'Basic Kana',
      characters: BASIC_KANA_CHARACTERS,
      sample: 'ちとし...',
    },
    {
      id: 'dakuten',
      label: 'Dakuten (゛)',
      characters: DAKUTEN_CHARACTERS,
      sample: 'がぎぐ...',
    },
    {
      id: 'handakuten',
      label: 'Handakuten (゜)',
      characters: HANDAKUTEN_CHARACTERS,
      sample: 'ぱぴぷ...',
    },
    {
      id: 'shift',
      label: 'Small / Shift',
      characters: SHIFT_MODIFIER_CHARACTERS,
      sample: 'ぁっを...',
    },
    {
      id: 'punctuation',
      label: 'Punctuation',
      characters: 'ー、。・「」゛゜',
      sample: 'ー、。...',
    },
    {
      id: 'katakana',
      label: 'Katakana (カナ)',
      characters: KATAKANA_CHARACTERS,
      sample: 'アイウ...',
    },
    {
      id: 'halfwidthKatakana',
      label: 'Halfwidth (ｶﾅ)',
      characters: HALFWIDTH_KATAKANA_CHARACTERS,
      count: HALFWIDTH_KATAKANA_LIST.length,
      sample: 'ｱｲｳ...',
    },
    ...ROMAJI_EXTRA_CATEGORIES,
  ];
}
/**
 * Default category switch states: Hiragana & punctuation enabled by default;
 * Katakana Extras and Romaji categories turned off by default (including on phones/12-key),
 * and can be freely re-enabled individually or as a whole group.
 */
export const DEFAULT_ENABLED_CATEGORIES: Record<KanaCategoryId, boolean> = {
  basic: true,
  dakuten: true,
  handakuten: true,
  shift: true,
  punctuation: true,
  katakana: false,
  halfwidthKatakana: false,
  romajiAscii: false,
  romajiFullwidth: false,
};

/**
 * Fast lookup map from any individual character to its respective KanaCategoryId,
 * plus its 0-based index within that category so optional categories never start
 * with artificially inflated dueSteps.
 */
export const CHARACTER_CATEGORY_MAP: Record<string, KanaCategoryId> = {};
export const CATEGORY_LOCAL_INDEX: Record<string, number> = {};
for (const category of KANA_CATEGORIES) {
  let localIdx = 0;
  if (category.id === 'halfwidthKatakana') {
    for (const char of HALFWIDTH_KATAKANA_LIST) {
      CHARACTER_CATEGORY_MAP[char] = 'halfwidthKatakana';
      CATEGORY_LOCAL_INDEX[char] = localIdx++;
    }
  } else {
    for (const char of category.characters) {
      CHARACTER_CATEGORY_MAP[char] = category.id;
      CATEGORY_LOCAL_INDEX[char] = localIdx++;
    }
  }
}

/**
 * Complete ordered string of all characters that can be input on a Kana keyboard layout.
 * Includes basic kana, shift-modified kana, voiced (dakuten), semi-voiced (handakuten),
 * punctuation/symbols, fullwidth katakana, and halfwidth katakana.
 */
export const ALL_KANA_INPUT_CHARACTERS_IN_ORDER =
  BASIC_KANA_CHARACTERS +
  SHIFT_MODIFIER_CHARACTERS +
  DAKUTEN_CHARACTERS +
  HANDAKUTEN_CHARACTERS +
  PUNCTUATION_AND_SYMBOL_CHARACTERS +
  KATAKANA_CHARACTERS +
  HALFWIDTH_KATAKANA_CHARACTERS +
  ROMAJI_ASCII_CHARACTERS +
  ROMAJI_FULLWIDTH_CHARACTERS;

/**
 * Backward-compatibility alias for ALL_KANA_INPUT_CHARACTERS_IN_ORDER.
 */
export const ALL_KANAS_IN_ORDER = ALL_KANA_INPUT_CHARACTERS_IN_ORDER;

/**
 * Array of all input characters (preserving multi-code-unit halfwidth katakana like ｶﾞ, ﾊﾟ).
 */
export const allInputCharactersArray: string[] = [
  ...BASIC_KANA_CHARACTERS.split(''),
  ...SHIFT_MODIFIER_CHARACTERS.split(''),
  ...DAKUTEN_CHARACTERS.split(''),
  ...HANDAKUTEN_CHARACTERS.split(''),
  ...PUNCTUATION_AND_SYMBOL_CHARACTERS.split(''),
  ...KATAKANA_CHARACTERS.split(''),
  ...HALFWIDTH_KATAKANA_LIST,
  ...ROMAJI_ASCII_CHARACTERS.split(''),
  ...ROMAJI_FULLWIDTH_CHARACTERS.split(''),
];

/**
 * Backward-compatibility alias for allInputCharactersArray.
 */
export const kanasArray: string[] = allInputCharactersArray;

/**
 * Initial Leitner stages (0 for all characters).
 */
export const initialStages: Record<string, number> = allInputCharactersArray.reduce(
  (acc, key) => ({ ...acc, [key]: DEFAULT_INITIAL_STAGE }),
  {}
);

/**
 * Initial due steps staggered per-category (0, 1, 2, ...) so items are introduced
 * progressively within any enabled category without looping early characters.
 */
export const initialDueSteps: Record<string, number> = allInputCharactersArray.reduce(
  (acc, key) => ({ ...acc, [key]: CATEGORY_LOCAL_INDEX[key] ?? 0 }),
  {}
);

/**
 * Initial mistake counters (0 for all characters).
 */
export const initialMistakes: Record<string, number> = allInputCharactersArray.reduce(
  (acc, key) => ({ ...acc, [key]: 0 }),
  {}
);

/**
 * Initial priority map where each character's initial priority is staggered
 * based on its initial index (index * 5), creating a gentle staggered introduction.
 */
export const initialPriority: Record<string, number> = allInputCharactersArray.reduce(
  (acc, key, i) => ({ ...acc, [key]: i * 5 }),
  {}
);

/**
 * Default initial state for the SRS trainer populated with all kana keyboard input characters.
 */
export const initialState: KanaState = {
  stages: initialStages,
  dueSteps: initialDueSteps,
  mistakes: initialMistakes,
  hasLapsed: false,
  ease: allInputCharactersArray.reduce((acc, key) => ({ ...acc, [key]: DEFAULT_INITIAL_EASE }), {}),
  queue: allInputCharactersArray,
  priority: initialPriority,
  charsAnswered: 0,
  streak: 0,
  highestStreak: 0,
  enabledCategories: DEFAULT_ENABLED_CATEGORIES,
  answeredByMode: { single: 0, short: 0, long: 0 },
  coveredByMode: { single: [], short: [], long: [] },
  settings: {
    theme: 'light',
    showKeyboard: true,
    inputMode: 'kana',
    autoSwitchTheme: false,
    mobileLevelBarOnTop: false,
    disableGamificationEffects: false,
    streakBreakVibration: true,
    classicMode: false,
    promptMode: 'single',
  },
};
