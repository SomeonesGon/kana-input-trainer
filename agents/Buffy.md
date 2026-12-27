# Agent Log — Buffy

## 2026-12-26 — Prompt Modes (Single / Short / Long Strings), Uppercase Fullwidth Removal, Warning Symbols

- **Pseudonym:** Buffy
- **Model:** Freebuff coding agent
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (`2b65d02`)

### Goal
1. Remove uppercase fullwidth letters (`Ａ`–`Ｚ`) from the fullwidth romaji category (not reachable with one IME conversion).
2. Add a **Modes** panel under Categories: Single (1 character per answer, default), Short Strings (2–5 characters per answer, unlocks at level 10), Long Strings (6–10 characters per answer, unlocks at level 15). One mode active at a time.
3. String prompts: exclude symbols; mix all enabled regular kana categories; special categories (Katakana, Halfwidth Katakana, Romaji, Fullwidth) form exclusive string pools.
4. Keep Katakana Extras and Romaji off by default everywhere, and add a `⚠` symbol on those categories that shows "Not recommended (very hard)" on hover.

### Changes Made
- `src/constants/kanas.ts` — Removed `Ａ`–`Ｚ` from `ROMAJI_FULLWIDTH_CHARACTERS` (now 68 chars: `ａ`–`ｚ`, `０`–`９`, `！`–`～`); reworked the ASCII/fullwidth intermediate map build with `asciiToFullwidth()` / `isUppercaseAscii()` so uppercase ASCII letters (`A`–`Z`, still in `romajiAscii`) have no fullwidth pair; updated the fullwidth label; added `notRecommended` on the Katakana Extras and Romaji groups, `NOT_RECOMMENDED_CATEGORIES`, `NOT_RECOMMENDED_TOOLTIP`, `PROMPT_MODE_CONFIGS`, `PROMPT_MODE_UNLOCK_LEVELS`, `isPromptModeUnlocked()`; default `promptMode: 'single'`.
- `src/types/kana.ts` — Added `PromptMode`, `KanaCategoryGroupConfig.notRecommended`, `KanaSettings.promptMode`, `KanaAction.correctPrompt`, and optional `char` on the `wrong` action.
- `src/utils/srs.ts` — `migrateLoadedState` now drops characters that no longer exist from the loaded queue (e.g. old `Ａ`–`Ｚ`) and migrates `promptMode` with a `'single'` fallback.
- `src/utils/stringPrompts.ts` (new) — `buildStringPools()` (mixed pool of enabled regular kana without punctuation; exclusive pools for Katakana, Halfwidth Katakana, Romaji letters+digits, Fullwidth letters+digits) and `generateStringPrompt()` (2–5 or 6–10 items, never the same item twice in a row).
- `src/hooks/useKanaState.ts` — Added `correctPrompt` (promotes each character of the completed string in order with the existing scheduler; a lapse resets all characters of the string) and `wrong.char` support.
- `src/components/KanaModeSwitches.tsx` (new) — Modes panel with radio buttons, lock label `🔒 Lv 10` / `🔒 Lv 15`, tooltips for locked modes.
- `src/components/KanaInputTrainer.tsx` — Reads `promptMode`; generates string prompts per completed prompt; falls back to Single when a saved mode is locked at the current level; string input handler consumes characters in order (also handles one input event with several characters, e.g. IME commit); wrong character restarts the string, marks the prompt lapsed, and records a mistake for that character; SRS reschedules all characters on completion; string prompts hide the single-character lookahead preview; input `maxLength` 40 in string modes; past slot gets `is-long` for long completions; persists `promptMode` in autosave/export; renders the Modes panel under Categories.
- `src/components/KanaCategorySwitches.tsx` — Added `⚠` warning symbol (title and aria-label "Not recommended (very hard)") on the Katakana Extras and Romaji group headings and on their four categories.
- `src/components/KanaPrompt.tsx` — Added `isString` prop; skips the single-character small/halfwidth/fullwidth highlights in string mode and applies `.is-string`.
- `src/styles/globals.css` — Styles for the warning symbol, Modes panel, string prompt sizing, string input text, compact past slot, and an Android focused-layout override.
- Default categories were already all `false` for Katakana Extras and Romaji in `DEFAULT_ENABLED_CATEGORIES` (used for all input modes); no other code enables them.

### Verification
- `npx tsc --noEmit` — passed (exit code 0, Node v26.13.1).
- `npm run build` — passed (exit code 0, Node v26.13.1).
- Preview checks on the running dev server (`http://127.0.0.1:3007/`):
  - Categories: 5 of 9 active by default (Katakana, Halfwidth, Romaji, Fullwidth are off); `⚠` shows "Not recommended (very hard)"; Fullwidth shows `(68)`.
  - Modes panel renders under Categories: Single selected; Short Strings disabled with `Lv 10`; Long Strings disabled with `Lv 15`.
  - With the developer level override set to 10 and Short Strings selected: prompt became a 2–5 character string, typed characters were accepted in order, the completed string moved to the past slot, and `Answered` increased by the string length (3 characters: 1 → 4).
  - With only Katakana and Halfwidth enabled: generated prompts were `ｼﾎﾐﾓﾛ`, `ﾔｵｧｽﾞ` (halfwidth only) and `ズパユ` (katakana only), so pools stay exclusive and symbols/punctuation are absent.
  - After the page reloaded at level 1, the saved Short Strings mode fell back to Single.
  - A first test showed that one input event with several characters was rejected; the string handler was fixed to consume each matching character in order.
- Not checked: Long Strings mode was not exercised in the browser (same generator as Short Strings, limited to 6–10 items); Android focused layout and other input modes (12-key, gojuon, romaji-ime, romaji) were not exercised in the browser.
- Browser test left `Answered: 22` in the preview browser's localStorage; the categories and mode were returned to the defaults.

### Remaining / Handoff Notes
- Changes are uncommitted on `feature/katakana-conversion`.

---

## 2026-12-26 — Fix Conversion String Prompts (Katakana, Halfwidth, Fullwidth)

- **Pseudonym:** Buffy
- **Model:** Freebuff coding agent
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (after the Prompt Modes entry above)

### Goal
String prompts from conversion categories were judged character by character, so typing hiragana for the whole string and converting at the end (the normal IME way: F7 Katakana, F8 Halfwidth, F9 Fullwidth) was marked wrong. Short and Long string prompts must accept both:
- converting after every character, and
- typing hiragana/romaji for the whole string and converting once at the end.

### Changes Made
- `src/constants/kanas.ts` — Exported `JIS_KEY_TO_HIRAGANA` for the fullwidth pre-conversion forms.
- `src/utils/stringPrompts.ts` — Added conversion string evaluation:
  - `getStringConversionKind(items)` returns `'katakana' | 'halfwidth' | 'fullwidth'` when all items belong to one conversion category, else `null`.
  - `getItemForms(item, kind)` builds accepted forms per item: the converted character, its intermediate map entries (hiragana/katakana bases/ASCII), and its romaji spellings.
  - `parseAllForms` / `canProgress` (memoized DFS) accept any mix of converted and pre-conversion forms, partial forms, and partial typing.
  - `evaluateConversionStringInput(input, items, kind)` returns `correct` only for the fully converted target; `intermediate` for partial direct typing, pre-conversion strings, mixed per-character conversion, and IME composition prefixes; `wrong` with the failing character index otherwise.
  - Fullwidth strings also accept whole-string romaji and hiragana forms (`buildFullwidthPreludes`, `romajiStringToHiragana`): e.g. `k`, `ka`, `か`, `かn`, `かな`, `のちみち` for `ｋａｎａ`.
- `src/components/KanaInputTrainer.tsx` — String handler now branches to `handleConversionStringInput` for conversion-kind prompts (evaluates the whole input; wrong answer records a mistake for the failing character and restarts the string); extracted shared `completeStringPrompt()`; regular kana and romaji ASCII strings keep the existing per-character path.

### Verification
- `npx tsc --noEmit` — passed (exit code 0, Node v26.13.1).
- `npm run build` — passed (exit code 0, Node v26.13.1).
- Logic test (compiled `constants/kanas.ts`, `utils/stringPrompts.ts`, `utils/srs.ts` to /tmp, then deleted): 32 cases passed, e.g. `カナタ` vs `カ`/`カナ`/`かなた`/`カなた`/`カナた`/`き`/`かき`; `ｶﾞﾅ` vs `がな`/`ガナ`/`ｶ`/`ｶﾞﾅ`; `ｋａｎａ` vs `kana`/`ka`/`かな`/`か`/`かn`/`ｋａ`/`のちみち`/`ｋａｎａ`; `１２` vs `12`/`ぬふ`/`１２`.
- Preview checks on the dev server (`http://127.0.0.1:3007/`) with Short Strings and the developer level override at 10:
  - Halfwidth `ﾂｦｭﾑ`: typed `つ`, `つを`, `つをゅ`, `つをゅむ` (kept as intermediate, no wrong), then converted `ﾂｦｭﾑ` → completed, Answered 27 → 31.
  - Katakana `アケヤ`: `あ`, `あけ`, `あけや` kept, then `アケヤ` → completed, 31 → 34.
  - Halfwidth voiced `ﾎﾞﾄ`: `ぼと` kept, then `ﾎﾞﾄ` → completed, 34 → 36.
  - Fullwidth `８３ｒｋ`: `8`, `83`, `83r`, `83rk` kept, then `８３ｒｋ` → completed, 38 → 42; `１ｚｅｆ` the same, 42 → 46.
- Not checked: Long Strings mode, `12-key` / `gojuon` / `romaji-ime` / `romaji` input modes, and a real Japanese IME (F7/F8/F9 was simulated by setting the input value).
- Preview state was returned to Single mode, Kana Keyboard on, Katakana Extras and Romaji off. Preview browser save has Answered: 46 from testing.

### Remaining / Handoff Notes
- Changes are uncommitted on `feature/katakana-conversion`.

---

## 2026-12-26 — Level Gates, Levels 14-20 Themes, and Secret Themes (Koi Pond, Bad Joke)

- **Pseudonym:** Buffy
- **Model:** Freebuff coding agent
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (after the conversion string fix entry above)

### Goal
1. Lock progression: Level 10 is only reachable with full Kana Keyboard coverage (level capped at 9 before that). Progress above Level 10 must be made in Short Strings mode.
2. Add levels up to 20, each with its own theme.
3. Add a secret Koi Pond theme for players who covered Kana Keyboard + Katakana Extras in Short Strings mode, and a secret Bad Joke theme for players who covered all categories in Long Strings mode.

### Changes Made
- `src/types/kana.ts` — Added `mode` to `correct` / `correctPrompt` actions; added `answeredByMode` and `coveredByMode` to `KanaState`.
- `src/constants/kanas.ts` — `initialState` now starts with zero per-mode counters and empty per-mode covered lists.
- `src/utils/srs.ts` — `migrateLoadedState` loads/sanitizes `answeredByMode` and `coveredByMode` (unknown characters are dropped).
- `src/hooks/useKanaState.ts` — `correct` and `correctPrompt` update the per-mode answered counter and the per-mode covered character list for the active prompt mode.
- `src/utils/gamification.ts` —
  - `LEVEL_THRESHOLDS` extended to 20 levels (L14 82000 ... L20 154000, +12000 per level).
  - Added `getCategoryCharacters`, `calculateKanaKeyboardCoverage` (stage > 0 coverage of the 5 Kana Keyboard categories), `isModeCoverageComplete`, `kana-keyboard`/`katakana-extras`/`all` category ID lists, `ProgressionInfo`.
  - `computeGamificationStats` applies the gates: level capped at 9 until Kana Keyboard coverage is 100%; levels above 10 limited by Short Strings progress (Short XP = `(shortModeAnswered * 8 + shortModeCovered * 15) * accuracyMultiplier`, compared with the threshold gaps above Level 10). Returns `levelCap`, `levelCapHint`, `kanaKeyboardCoveragePercent`.
  - `getUnlockedRewardsForLevel` excludes secret themes.
- `src/hooks/useTheme.ts` — Added themes `titanium` (14), `cobalt` (15), `amethyst` (16), `obsidian` (17), `phoenix` (18), `celestial` (19), `zenith` (20), plus secret themes `koi` (Secret Koi Pond) and `badjoke` (Bad Joke) with `secret` / `requires` fields; added `SecretUnlockId`, `SecretUnlockState`; `isThemeUnlocked` accepts secret unlock flags.
- `src/components/ThemeSelector.tsx` — Accepts `secretUnlocks` and hides locked secret themes; passed through `AppearanceCustomizer`.
- `src/components/KanaInputTrainer.tsx` — Computes Kana Keyboard coverage and per-mode progressed stats, passes `ProgressionInfo` to `computeGamificationStats`, computes `secretUnlocks` (Koi: Kana Keyboard + Katakana Extras covered in Short Strings; Bad Joke: all categories covered in Long Strings), passes them to theme unlock / auto-switch / lock checks and `AppearanceCustomizer`, sends `mode` with `correct` / `correctPrompt`, and added dev level buttons L14, L15, L20.
- `src/components/GamificationBar.tsx` — Shows `levelCapHint` under the XP bar when the level is capped.
- `src/styles/globals.css` — Added `[data-theme]` token blocks for the 7 new level themes and the 2 secret themes.

### Verification
- `npx tsc --noEmit` — passed (exit code 0, Node v26.13.1).
- `npm run build` — passed (exit code 0, Node v26.13.1).
- Logic test (modules compiled to /tmp, then deleted): all pass. Examples: huge XP + no Kana coverage → level 9 with coverage hint; full Kana coverage + no Short Strings progress → level 10 with Short Strings hint; 1050 short answers + 100 short-covered chars → level 11 (1040 → level 10); 12450 short answers + 500 short-covered → level 20 with no hint; Koi complete only when Kana Keyboard + Katakana Extras are covered; Bad Joke complete only with all categories; levels 14–20 each have one theme; secret themes stay locked unless their flag is true.
- Preview checks on the dev server (`http://127.0.0.1:3007/`) with crafted saved states (save key removed afterwards):
  - 177,778 XP with 0% coverage → `LEVEL 9` with hint "Reach 100% Kana Keyboard coverage to unlock Level 10 (now 0%)".
  - Full Kana Keyboard coverage (93/93) and 20000 answers → `LEVEL 10`, hint "Play Short Strings mode to unlock higher levels", Short Strings mode unlocked.
  - Same state with 1100 Short Strings answers and 93 short-covered characters → `LEVEL 11`.
- Not checked in the browser: the new theme visuals (7 level themes, Koi Pond, Bad Joke), the theme selector listing of secret themes, and the Short/Long Strings coverage tracking during real answers (covered by the reducer code and the logic test only). A first hint bug (coverage hint overwritten by the Short Strings hint) was found in the logic test and fixed.

### Remaining / Handoff Notes
- Changes are uncommitted on `feature/katakana-conversion`.

---

## 2026-12-26 — Smaller, Slightly Tinted Small Kana in String Prompts

- **Pseudonym:** Buffy
- **Model:** Freebuff coding agent
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (after the progression entry above)

### Goal
Make small kana and small katakana inside string prompts (short / long string modes) a little smaller and give them a very slight color tint so they are easier to notice.

### Changes Made
- `src/components/KanaPrompt.tsx` — In string mode, the prompt is split into typed character items (halfwidth voiced marks `ﾞ` / `ﾟ` stay with their base character) and each item in `SMALL_KANA_MAP` is rendered inside a `.kana-string-small` span. Single-character prompts are unchanged.
- `src/styles/globals.css` — `.kana-next-question.is-string .kana-string-small`: `font-size: 0.78em`, slight vertical lift, and a light tint (`color-mix(in srgb, var(--text-primary) 74%, var(--small-kana-color) 26%)`, with `var(--small-kana-color)` as fallback).

### Verification
- `npx tsc --noEmit` — passed (exit code 0, Node v26.13.1).
- `npm run build` — passed (exit code 0, Node v26.13.1).
- Preview check (`http://127.0.0.1:3007/`, Short Strings, light theme, crafted save removed afterwards): prompt `みもゅ` rendered `み` and `も` at 26.12px in `rgb(33, 37, 41)` and `ゅ` in `.kana-string-small` at 20.38px with tinted color `color(srgb 0.279294 0.192 0.128157)`.
- Not checked: small kana inside kotakana / halfwidth string prompts (same class logic; small katakana and small halfwidth kana are in `SMALL_KANA_MAP`) and other themes' tint values.

### Remaining / Handoff Notes
- Changes are uncommitted on `feature/katakana-conversion`.

---

## 2026-12-26 — Bigger Strings, Hidden Locked Modes, Unique Theme Fonts and Backgrounds

- **Pseudonym:** Buffy
- **Model:** Freebuff coding agent
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (after the small-kana entry above)

### Changes Made
- `src/styles/globals.css`: string prompt font size raised to `clamp(1.5rem, 5vw, 2.9rem)`, Android focused override to `2.85rem`, string input text to `1.8rem`. Appended 12 new `.bg-particle--<theme>` rules and keyframes (one unique motion per unlockable theme).
- `src/components/KanaModeSwitches.tsx`: modes are filtered by `isPromptModeUnlocked`; locked modes are not rendered; lock emoji and lock badge removed.
- `src/hooks/useTheme.ts`: added 12 fonts (`arctic`, `solar`, `abyss`, `titanium`, `cobalt`, `amethyst`, `obsidian`, `phoenix`, `celestial`, `zenith`, `koi`, `badjoke`) and 12 backgrounds (same ids). Each theme L11–L20 and both secret themes now uses its own default font and background. Added `isAppearanceUnlocked` (secret-aware) for fonts and backgrounds.
- `src/components/ThemeSelector.tsx`: font and background selectors use `isAppearanceUnlocked` and `secretUnlocks` so secret fonts/backgrounds stay hidden until earned.
- `src/components/BackgroundParticles.tsx`: added `BG_AMBIENT` presets + `makeAmbient`, particle class mapping, and shower cases for the 12 new backgrounds.

### Verification
- `npx tsc --noEmit` — passed; `npm run build` — passed (Node v26.13.1).
- Preview at L1: Modes panel showed only "Single"; 0 `.kana-mode-lock`; no 🔒 in page text.
- Preview at L11: Modes showed "Single" and "Short Strings" only; Short Strings prompt `どぱきおに` computed font-size 31.1px.
- Preview at L11 theme `arctic`: `html[data-theme=arctic]`, `data-font=arctic`, body font `'Exo 2', Inter, sans-serif`, particle glyph `❄` with animation `crystal-fall-arctic`.
- Preview at L20: theme list up to `zenith` (secret themes hidden); `zenith` particle glyph and animation `halo-breathe-zenith` present.
- Not checked: the other 10 new themes/fonts in the browser (same code paths), secret font/background gating after earning secrets, long string mode visibility at L15, and visual quality of each animation.

### Remaining / Handoff Notes
- Changes are uncommitted on `feature/katakana-conversion`.

---

## 2026-12-26 — Fix Secret Theme Unlocks (Ignore Characters Not Shown in Strings)

- **Pseudonym:** Buffy
- **Model:** Freebuff coding agent
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (after the bigger strings entry above)

### Cause
`isModeCoverageComplete` required every character of the categories, including punctuation (`ー、。・「」゛゜？…！〜`) and romaji symbols (`!"#$...`, `！＂＃...`). String prompts never include symbols, so neither secret theme could ever unlock.

### Changes Made
- `src/utils/gamification.ts`: added `getStringReachableCharacters(categoryIds, inputMode)` that filters category characters to those that can appear in string pools (via `buildStringPools` with all categories enabled). `isModeCoverageComplete` now takes the input mode and checks only those characters.
- `src/components/KanaInputTrainer.tsx`: `secretUnlocks` passes the active input mode to `isModeCoverageComplete`.

### Verification
- `npx tsc --noEmit` — passed; `npm run build` — passed (Node v26.13.1).
- Bun check before fix: koi missing 12 punctuation characters; bad joke missing 12 punctuation + 64 romaji symbols. After fix: koi needs 243 characters, bad joke needs 341 characters.
- Preview test with Dev Invincible Mode, L20, all categories enabled, answering with wrong input (`x`):
  - Short Strings: after 341/341 short-mode characters covered, the theme selector showed `koi`.
  - Long Strings: after 3354 long-mode answers and 341/341 long-mode characters covered, the theme selector showed `badjoke`; selecting it applied theme `badjoke`, font `badjoke`, particle animation `confetti-bounce-badjoke` (glyph `!`).
- Test save cleared afterwards; `/tmp/kanatest` removed.

### Remaining / Handoff Notes
- Changes are uncommitted on `feature/katakana-conversion`.

---

## 2026-12-26 — Darker Koi Pond Theme and Swimming Koi Fish

- **Pseudonym:** Buffy
- **Model:** Freebuff coding agent
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (after the secret unlock fix entry above)

### Changes Made
- `src/styles/globals.css`: Koi Pond palette darkened (`--bg-page: #04161f`, `--bg-card: #082633`, light text `#e6f7fb`, teal borders). Added `.koi-swimmer` styles: 7 SVG koi fish swim from the left and right edges (`koi-swim-right` / `koi-swim-left`, 18-30s) with a gentle body wiggle.
- `src/components/BackgroundParticles.tsx`: added `koi` particle data and `makeKoiFish()` (7 fish, alternating direction, 5 colour variants: orange/white, white/red, black/white, gold, red/black). Koi background layer now renders the existing ripples plus the SVG koi fish.

### Verification
- `npx tsc --noEmit` — passed; `npm run build` — passed (Node v26.13.1).
- Preview with a crafted Koi save: theme `koi` and font `koi` applied; page background `#04161f`, card `#082633`, text `#e6f7fb`; 7 `.koi-swimmer` elements (SVG present, 154-216px wide, `koi-swim-right`/`koi-swim-left` animations) plus 26 ripple particles. Screenshot confirms fish swimming horizontally across the dark pond.
- Test save cleared afterwards; `/tmp/kanatest` removed.

### Remaining / Handoff Notes
- Changes are uncommitted on `feature/katakana-conversion`.

---

## 2026-12-26 — Line-Art Koi Fish and Dev "Unlock Everything" Button

- **Pseudonym:** Buffy
- **Model:** Freebuff coding agent
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (after the koi theme entry above)

### Changes Made
- `src/components/BackgroundParticles.tsx`: replaced the filled oval koi with a line-art SVG koi (thin rounded strokes, no solid body fill except a faint tint): outlined body, two-lobed tail fin, dorsal fin, pectoral fin, gill line, eye, barbels (whiskers), fin rays, scale arcs and line-drawn colour patches.
- `src/styles/globals.css`: increased `.koi-swimmer` box to `4.8em × 2.2em` for the new 150×68 viewBox.
- `src/components/KanaInputTrainer.tsx`: added `handleDevUnlockEverything()` and an "Unlock Everything" button (`#dev-unlock-everything`) in the Dev Tools panel. It sets all stages to at least 1, charsAnswered to at least 30000, highestStreak to at least 80, per-mode covered lists to all string-reachable characters, Short Strings answered to 20000, enables all categories and clears the dev level override / invincible mode.

### Verification
- `npx tsc --noEmit` — passed; `npm run build` — passed (Node v26.13.1).
- Preview after clicking "Unlock Everything": LEVEL 20, Coverage 100%, all 3 prompt modes visible, theme/font/background lists include all level themes + `koi`, `badjoke`, `glyph`; save has answeredByMode short 20000, coveredByMode short/long 341, highestStreak 80, all categories enabled.
- Screenshot of Koi Pond: 7 SVG koi rendered as line drawings (17 paths each, e.g. stroke `rgb(253, 186, 116)`) swimming left/right; fish visible with tails, fins, whiskers, patches and scale arcs.
- Test save cleared afterwards.

### Remaining / Handoff Notes
- Changes are uncommitted on `feature/katakana-conversion`.

---

## 2026-12-26 — Fix Kana Keyboard Coverage Gate (Stuck at 95%)

- **Pseudonym:** Buffy
- **Model:** Freebuff coding agent
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (after the line-art koi entry above)

### Cause
`calculateKanaKeyboardCoverage` counted all 93 Kana Keyboard characters, including characters that cannot be typed in the active input mode (`？…！〜` in JIS Kana, `・「」゛゜` on 12-key) and symbols never shown in string prompts. Max reachable coverage in JIS Kana single mode was 89/93 = 95%, so the "Reach 100% Kana Keyboard coverage" hint could never clear.

### Changes Made
- `src/utils/gamification.ts`:
  - `calculateKanaKeyboardCoverage(stages, inputMode, enabledCategories, promptMode)` now uses mode-adjusted categories and only counts characters that are available in the input mode, have their category enabled, and (in Short/Long Strings) can appear in string prompts. Returns 100% when nothing is required.
  - `calculateCoverage(..., inputMode)` and `computeGamificationStats(..., inputMode)` also exclude characters unavailable in the active input mode.
- `src/components/KanaInputTrainer.tsx`: passes `state.settings.inputMode`, `state.enabledCategories` and `state.settings.promptMode` into the coverage/gamification computations.

### Verification
- `npx tsc --noEmit` — passed; `npm run build` — passed (Node v26.13.1).
- Bun check: required totals are 89 (JIS Kana single), 88 (12-key single), 85 (50-Sounds single), 81 (Romaji / Romaji IME single), 81 (all string modes); covering exactly the active-mode keyboard characters gives 100% in every mode and prompt mode.
- Preview with a save covering only the 89 typable JIS Kana keyboard characters (no `？…！〜`): Level 10, Coverage 100%, no "Reach 100% Kana Keyboard coverage" hint (only the expected Short Strings hint).
- Test save cleared; `/tmp/kanatest` removed.

### Remaining / Handoff Notes
- Changes are uncommitted on `feature/katakana-conversion`.

---

## 2026-12-26 — Koi Redrawn as Flowing Line-Art (Long Veil Tail)

- **Pseudonym:** Buffy
- **Model:** Freebuff coding agent
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (after the coverage gate fix entry above)

### Changes Made
- `src/components/BackgroundParticles.tsx`: redrew the koi SVG after the reference image (slender flowing line-art fish): smooth closed body silhouette facing right (rounded head, tapering to the tail root), long flowing veil tail made of 6 curved ribbon lines trailing left, sweeping dorsal fin, flowing pectoral fin, small ventral fin, gill curve, tiny eye, two barbels, and 3 flowing accent lines inside the body. ViewBox changed to `232×112`; no solid shapes. Updated the 5 koi palettes to lighter line colours that show on the dark pond (orange, white/red, graphite/white, gold, red); fish size range `1.6–3.0rem`.
- `src/styles/globals.css`: `.koi-swimmer` box changed to `5.8em × 2.8em`; added subtle cyan glow for the line-art SVG.

### Verification
- `npx tsc --noEmit` — passed; `npm run build` — passed (Node v26.13.1).
- Preview with Koi Pond active: 7 fish, 18 paths, box ~150-250px wide; screenshots (animations paused mid-swim for review) show slender line-art koi with long flowing tails and swept fins, similar to the reference.
- Test save cleared; `/tmp/koi-ref.jpg` removed.

### Remaining / Handoff Notes
- Changes are uncommitted on `feature/katakana-conversion`.

---

## 2026-12-26 — Koi Pond Fish Replaced with Animated Fish Symbols

- **Pseudonym:** Buffy
- **Model:** Freebuff coding agent
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (replaces the SVG koi attempts above)

### Changes Made
- `src/components/BackgroundParticles.tsx`: removed the SVG koi fish drawing. Koi background fish are now the glyphs `𓆝 𓆟 𓆞` stacked and cycled (8 fish, swimming left/right from the screen edges as before).
- `src/styles/globals.css`: replaced the koi SVG styles with fish-symbol styles: `.koi-swimmer-symbol` with a stacked-frame setup and `koi-fish-swap` keyframes (`steps(1)`) that swap the 3 glyphs every 0.4s; kept the `koi-swim-left` / `koi-swim-right` edge-to-edge swimming animations.

### Verification
- `npx tsc --noEmit` — passed; `npm run build` — passed (Node v26.13.1).
- Preview with Koi Pond active: 8 fish; each has frames `𓆝𓆟𓆞`; sampled visible frames over time change (`𓆝` → `𓆞`), animation names `koi-swim-right` and `koi-fish-swap`. Screenshot shows the fish symbols swimming across the dark pond.
- Test save cleared.

### Remaining / Handoff Notes
- Changes are uncommitted on `feature/katakana-conversion`.

---

## 2026-12-26 — Fix Fish Symbol Swim Direction

- **Pseudonym:** Buffy
- **Model:** Freebuff coding agent
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (after the fish symbols entry above)

### Cause
The Egyptian fish glyphs `𓆝 𓆟 𓆞` face left by default, but the flip CSS variable was set to `-1` for left-swimming fish, so all fish faced the opposite way of their motion.

### Changes Made
- `src/components/BackgroundParticles.tsx`: `--koi-flip` is now `-1` for right-swimming fish and `1` for left-swimming fish.

### Verification
- `npx tsc --noEmit` — passed; `npm run build` — passed (Node v26.13.1).
- Preview with Koi Pond: right-swimming fish have `matrix(-1, 0, 0, 1, 0, 0)` (flipped to face right), left-swimming fish have no flip; swim animations `koi-swim-right` / `koi-swim-left` unchanged. Test save cleared.

### Remaining / Handoff Notes
- Changes are uncommitted on `feature/katakana-conversion`.

---

## 2026-12-26 — Streak Effect Matches Active Background and Particles

- **Pseudonym:** Buffy
- **Model:** Freebuff coding agent
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (after the fish direction fix entry above)

### Changes Made
- `src/components/BackgroundParticles.tsx`: added `STREAK_STYLES` — one style per background with matching glyphs, colours, aura tint and motion (`rise` / `fall` / `sway`). Streak sparks are rebuilt when the background changes and use the background's glyphs and colours (e.g. hearts `♡ ♥ ❥`, matrix glyphs, koi fish symbols `𓆝 𓆟 𓆞 ○`, snowflakes, confetti, etc.). Spark colour is passed as `--streak-color`, aura tint as `--streak-aura-color`, and the motion sets a `bg-particle--streak-spark-<motion>` class.
- `src/styles/globals.css`: aura uses `--streak-aura-color`; streak sparks use `--streak-color` for colour and glow; added `fall-streak-spark` and `sway-streak-spark` keyframes and motion classes next to the existing rising `float-streak-spark`.

### Verification
- `npx tsc --noEmit` — passed; `npm run build` — passed (Node v26.13.1).
- Preview with Dev streak preview at 100:
  - Matrix: 20 sparks with glyphs `日 ﾊ ﾐ ﾋ`, green colours, class `-fall`, animation `fall-streak-spark`, green aura.
  - Pink: hearts sparks `♡ ♥ ❥`, pink colours, class `-rise`, animation `float-streak-spark`, pink aura.
  - Koi: fish symbols `𓆝 𓆟 𓆞` + `○`, koi colours, class `-sway`, animation `sway-streak-spark`, blue aura.
- Test save cleared.

### Remaining / Handoff Notes
- Changes are uncommitted on `feature/katakana-conversion`.

---

## 2026-12-26 — Background Colours: Keep Original Look on Matching Palette, Adapt Elsewhere

- **Pseudonym:** Buffy
- **Model:** Freebuff coding agent
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (after the palette colours entry above)

### Changes Made
- `src/components/BackgroundParticles.tsx`:
  - Added `BG_ORIGIN_THEME` mapping each background to the theme it was designed for.
  - When the active theme matches that origin theme, particles keep their exact original colours (per-particle `p.color` restored, otherwise the original CSS class colour, glow and shadows are left untouched).
  - On any other palette, particles get the `bg-particle--palette` class and use `--bg-p1..4` from the active theme. Koi fish get the same treatment (`#fdba74` on Koi Pond, palette colour on other themes).
  - Streak spark colours and aura also use original style on the matching theme, palette colours otherwise.
- `src/styles/globals.css`: `--bg-p1..4` now use only palette accents (`--border-focus`, `--small-kana-color`, plus light mixes of those) — removed `--correct-border` (green input box) and `--text-primary` (text colours). Palette recolouring applies only to `.bg-particle--palette` elements.

### Verification
- `npx tsc --noEmit` — passed; `npm run build` — passed (Node v26.13.1).
- Preview checks:
  - Sakura background + Sakura theme: particles `rgb(244, 114, 182)` (original), no palette class or variable.
  - Sakura background + Gold theme: palette class added, colours gold and light-gold mixes (no green, no text colour).
  - Hearts background + Pink theme: original per-particle colours restored (`rgb(249, 168, 212)`, `rgb(219, 39, 119)`).
  - Koi background + Koi theme: fish symbols original `rgb(253, 186, 116)`; with Gold theme they use `rgb(255, 215, 0)` via `--bg-p1`.
- Test save cleared.

### Remaining / Handoff Notes
- Changes are uncommitted on `feature/katakana-conversion`.
