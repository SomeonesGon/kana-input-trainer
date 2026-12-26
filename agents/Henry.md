# Agent Log — Henry

## 2026-12-26 — Add Uppercase Letters (`A`–`Z`, `Ａ`–`Ｚ`) to Romaji Categories

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (`2bace9f`)

### Goal
Include uppercase ASCII (`A`–`Z`) and fullwidth uppercase (`Ａ`–`Ｚ`) in `romajiAscii` and `romajiFullwidth`, with case-sensitive evaluation so uppercase and lowercase targets are tested distinctly.

### Planned Steps
- [x] Add `A`–`Z` and `Ａ`–`Ｚ` to `ROMAJI_ASCII_CHARACTERS` and `ROMAJI_FULLWIDTH_CHARACTERS` in `src/constants/kanas.ts`, and update category labels (`a-z, A-Z, ...` / `ａ-ｚ, Ａ-Ｚ, ...`).
- [x] Update `evaluateKanaInput` in `src/utils/srs.ts` to preserve exact case when evaluating `ROMAJI_ASCII_SET` and `ROMAJI_FULLWIDTH_SET` targets in `romaji` and `romaji-ime` modes.
- [x] Verify with `npx tsc --noEmit` and `npm run build`, update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/constants/kanas.ts` — Added `A`–`Z` and `Ａ`–`Ｚ` to `ROMAJI_ASCII_CHARACTERS` and `ROMAJI_FULLWIDTH_CHARACTERS` (94 characters each), mapped lowercase hiragana intermediates for uppercase fullwidth (`Ａ`–`Ｚ`), and updated category labels.
- `src/utils/srs.ts` — Preserved exact case in `evaluateKanaInput` for `ROMAJI_ASCII_SET` and `ROMAJI_FULLWIDTH_SET` targets in `romaji` and `romaji-ime` modes, and raised the `migrateLoadedState` local-index threshold to `95`.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).
- `npm run build` — passed (exit code `0`, Node `v26.13.1`).

---

## 2026-12-26 — Highlight Fullwidth Romaji (`全角`) in Prompt and Preview

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (`4b94805`)

### Goal
Make fullwidth romaji characters (`ROMAJI_FULLWIDTH_SET`: `ａ`–`ｚ`, `０`–`９`, `！`–`～`) clearly distinguishable from normal ASCII romaji both as the current active prompt (`.is-fullwidth`) and as the next-character preview (`.is-fullwidth-preview`).

### Planned Steps
- [x] Update `src/components/KanaPrompt.tsx` to detect `isFullwidthRomaji` and `isLookaheadFullwidthRomaji` via `ROMAJI_FULLWIDTH_SET` and apply `.is-fullwidth` / `.is-fullwidth-preview`.
- [x] Style `.kana-next-question.is-fullwidth` and `.kana-questions-after.is-fullwidth-preview` (with `全角` corner pill) in `src/styles/globals.css`.
- [x] Verify with `npx tsc --noEmit` and `npm run build`, update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/components/KanaPrompt.tsx` — Imported `ROMAJI_FULLWIDTH_SET`, detected `isFullwidthRomaji` and `isLookaheadFullwidthRomaji`, and applied `.is-fullwidth` / `.is-fullwidth-preview` classes + `title` tooltips.
- `src/styles/globals.css` — Added double-bordered frame (`var(--correct-border)`) and `全角` corner pill for `.kana-next-question.is-fullwidth` and `.kana-questions-after.is-fullwidth-preview`.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).
- `npm run build` — passed (exit code `0`, Node `v26.13.1`).

---

## 2026-12-26 — Fix SRS Loop on `a, b, c` in Optional Categories

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (`f7604e0`)

### Goal
Fix the bug where enabling an optional category later in `allInputCharactersArray` (such as `romajiAscii` `a, b, c...` at indices `251+`) caused `a, b, c` to loop indefinitely because their `newDueStep` (`charsAnswered + 3`) remained lower than `d..z`'s global-index `initialDueSteps` (`254+`).

### Planned Steps
- [x] Add per-category `CATEGORY_LOCAL_INDEX` in `src/constants/kanas.ts` and initialize `initialDueSteps` using local category indices (`0, 1, 2, ...`) instead of global array indices.
- [x] Update `migrateLoadedState` in `src/utils/srs.ts` to assign `charsAnswered + CATEGORY_LOCAL_INDEX[char]` for new characters and normalize stale high `dueSteps` on unseen (`stage === 0`) characters in existing saves.
- [x] Verify with `npx tsc --noEmit` and `npm run build`, update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/constants/kanas.ts` — Added `CATEGORY_LOCAL_INDEX` (0-based per category) and updated `initialDueSteps` to use `CATEGORY_LOCAL_INDEX[key]` instead of global `allInputCharactersArray` indices.
- `src/utils/srs.ts` — Updated `migrateLoadedState` to use `CATEGORY_LOCAL_INDEX[char]` for missing characters and reset stale high `dueSteps` (`> charsAnswered + 85`) on unseen (`stage === 0`) characters in existing saves.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).
- `npm run build` — passed (exit code `0`, Node `v26.13.1`).

---

## 2026-12-26 — Add Numbers & Symbols to Romaji and Fullwidth Romaji Categories

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (`e2aec7f`)

### Goal
Include numbers (`0`–`9` / `０`–`９`) and standard keyboard symbols (`!`–`~` / `！`–`～`) in the `romajiAscii` and `romajiFullwidth` categories, including their JIS Kana hiragana intermediates before `F9` conversion.

### Planned Steps
- [x] Extend `ROMAJI_ASCII_CHARACTERS` and `ROMAJI_FULLWIDTH_CHARACTERS` in `src/constants/kanas.ts` with `0`–`9` (`０`–`９`) and standard ASCII symbols (`！`–`～`), plus JIS number/symbol hiragana intermediates.
- [x] Update `evaluateKanaInput` in `src/utils/srs.ts` so `romaji-ime` matches trailing printable ASCII (`[\x21-\x7e]+$`) for numbers and symbols.
- [x] Verify with `npx tsc --noEmit` and `npm run build`, update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/constants/kanas.ts` — Expanded `ROMAJI_ASCII_CHARACTERS` and `ROMAJI_FULLWIDTH_CHARACTERS` from 26 letters to 68 characters (`a`–`z`, `0`–`9`, and 32 standard symbols / `ａ`–`ｚ`, `０`–`９`, `！`–`～`), added JIS Kana number/symbol hiragana keys and romaji punctuation hiragana to `ROMAJI_FULLWIDTH_INTERMEDIATE_MAP`, and updated category labels (`Romaji (a-z, 0-9, ...)` and `Fullwidth (ａ-ｚ, ０-９, ...)`).
- `src/utils/srs.ts` — Updated `asciiMatch` in `evaluateKanaInput` for `romaji-ime` to `/[\x21-\x7e]+$/` so numbers and symbols are recognized as intermediates before `F9` conversion.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).
- `npm run build` — passed (exit code `0`, Node `v26.13.1`).

---

## 2026-12-26 — Add Hiragana Intermediate States for Fullwidth Romaji (F9 Conversion)

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (`84915a3`)

### Goal
Ensure fullwidth romaji targets (`ａ`–`ｚ`) recognize their pre-conversion hiragana states (JIS Kana keystrokes and romaji-IME vowel/n hiragana) as valid `'intermediate'` inputs before `F9` is pressed.

### Planned Steps
- [x] Add JIS Kana and vowel/n hiragana intermediates to `ROMAJI_FULLWIDTH_INTERMEDIATE_MAP` in `src/constants/kanas.ts`.
- [x] Verify with `npx tsc --noEmit` and `npm run build`, update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/constants/kanas.ts` — Added `JIS_KEY_TO_HIRAGANA` (`a`–`z` → `ち`–`つ`) and `ROMAJI_VOWEL_TO_HIRAGANA` (`a, e, i, n, o, u` → `あ, え, い, ん, お, う`) to `ROMAJI_FULLWIDTH_INTERMEDIATE_MAP` so pre-`F9` hiragana inputs are treated as `'intermediate'` instead of wrong.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).
- `npm run build` — passed (exit code `0`, Node `v26.13.1`).

---

## 2026-12-26 — Group Category Subdividers, Katakana Extras, & Romaji Categories

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (`a7fad7f`)

### Goal
1. Separate the category switches into 3 subdividers with whole-group enable/disable switches:
   - **Kana Keyboard** (`basic`, `dakuten`, `handakuten`, `shift`, `punctuation`)
   - **Katakana Extras** (`katakana`, `halfwidthKatakana`)
   - **Romaji** (`romajiAscii` for `a`–`z`, `romajiFullwidth` for `ａ`–`ｚ` fullwidth conversion characters like `ｋ`)
2. Keep Katakana Extras and Romaji categories off by default (including on phones / 12-key input) while allowing users to enable or disable individual categories or entire groups freely (preserving at least 1 active category).

### Planned Steps
- [x] Extend `KanaCategoryId`, `KanaCategoryGroupId`, `KanaCategoryGroupConfig`, and `KanaAction` (`toggleCategoryGroup`) in `src/types/kana.ts`.
- [x] Add `ROMAJI_ASCII_*`, `ROMAJI_FULLWIDTH_*`, `KANA_CATEGORY_GROUPS`, `KANA_ROMAJI_MAP` entries, and `DEFAULT_ENABLED_CATEGORIES` updates in `src/constants/kanas.ts`.
- [x] Update `evaluateKanaInput` in `src/utils/srs.ts` to support `romajiAscii` and `romajiFullwidth` (including IME intermediates like `k` <-> `ｋ`).
- [x] Update `calculateCoverage` / `computeGamificationStats` in `src/utils/gamification.ts` and `useKanaState.ts` (`toggleCategoryGroup`).
- [x] Update `src/components/KanaCategorySwitches.tsx`, `src/components/KanaInputTrainer.tsx`, and `src/styles/globals.css` with the 3 subdividers and group toggles.
- [x] Verify with `npx tsc --noEmit` and `npm run build`, update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/types/kana.ts` — Added `'romajiAscii'` and `'romajiFullwidth'` to `KanaCategoryId`, `KanaCategoryGroupId`, `KanaCategoryGroupConfig`, and `{ type: 'toggleCategoryGroup'; categories: KanaCategoryId[] }` to `KanaAction`.
- `src/constants/kanas.ts` — Added `ROMAJI_ASCII_CHARACTERS` (`a`–`z`), `ROMAJI_FULLWIDTH_CHARACTERS` (`ａ`–`ｚ`), `ROMAJI_ASCII_INTERMEDIATE_MAP`, `ROMAJI_FULLWIDTH_INTERMEDIATE_MAP`, `KANA_CATEGORY_GROUPS`, `ROMAJI_EXTRA_CATEGORIES`, `DEFAULT_ENABLED_CATEGORIES` (`romajiAscii: false`, `romajiFullwidth: false`), and included both in `ALL_KANA_INPUT_CHARACTERS_IN_ORDER` and `allInputCharactersArray`.
- `src/utils/srs.ts` — Added `ROMAJI_FULLWIDTH_SET` and `ROMAJI_ASCII_SET` intermediate conversion handling in `evaluateKanaInput`.
- `src/utils/gamification.ts` — Scoped `calculateCoverage` and `computeGamificationStats` to exclude `romajiAscii` and `romajiFullwidth` unless enabled.
- `src/hooks/useKanaState.ts` — Added `toggleCategoryGroup` reducer action (guarding against leaving 0 active categories).
- `src/components/KanaCategorySwitches.tsx`, `src/components/KanaInputTrainer.tsx`, & `src/styles/globals.css` — Grouped switches into **Kana Keyboard**, **Katakana Extras**, and **Romaji** subdividers with whole-group toggle switches and responsive mobile grid alignment.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).
- `npm run build` — passed (exit code `0`, Node `v26.13.1`).

---

## 2026-12-26 — Highlight Halfwidth Katakana & Small Kana Preview in KanaPrompt

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (`3d9fc5e`, continuing from Kestrel's `HANDOFF`)

### Goal
1. Make halfwidth katakana characters (`HALFWIDTH_KATAKANA_SET`) clearly recognizable both as the current active prompt (`.is-halfwidth`) and as the next-character preview (`.is-halfwidth-preview`), including 2-code-unit combinations (`ｶﾞ`, `ﾊﾟ`, `ｳﾞ`).
2. Make small kana (`SMALL_KANA_MAP`) much more noticeable in the next-character preview (`.is-small-preview`).

### Planned Steps
- [x] Update `src/components/KanaPrompt.tsx` to detect `isHalfwidth`, `isLookaheadHalfwidth`, and `isLookaheadSmall` using `HALFWIDTH_KATAKANA_SET` and `SMALL_KANA_MAP`, applying `.is-halfwidth` and `.is-halfwidth-preview` classes.
- [x] Style `.kana-next-question.is-halfwidth`, `.kana-questions-after.is-halfwidth-preview`, and enhanced `.kana-questions-after.is-small-preview` in `src/styles/globals.css` (without altering `.kana-prompt` height or causing layout shifts, and adjusting mobile / Android-focused rules cleanly).
- [x] Verify with `npx tsc --noEmit` and `npm run build` (Node 20+), update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/components/KanaPrompt.tsx` — Imported `HALFWIDTH_KATAKANA_SET`, detected `isHalfwidth`, `isLookaheadHalfwidth`, and 2-code-unit-safe `isLookaheadSmall`, and applied `.is-halfwidth` / `.is-halfwidth-preview` classes + descriptive `title` attributes.
- `src/styles/globals.css` — Added distinct solid accent-bordered frame + `半角` corner pill for `.kana-next-question.is-halfwidth` and `.kana-questions-after.is-halfwidth-preview`, combined `.is-small-kana.is-halfwidth` / `.is-small-preview.is-halfwidth-preview` (`半小`) styling, and upgraded `.kana-questions-after.is-small-preview` with a dashed amber box, `小` pill, higher opacity, and clearer mobile/Android sizing.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).
- `npm run build` — passed (exit code `0`, Node `v26.13.1`).

---

## 2026-12-01 — Hide Reference Content During Android Typing

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`e8d25ff`)

### Goal
Remove the keyboard layout image and first-time usage guide from the screen while the user is typing on Android.

### Changes Made
- `src/components/KanaInputTrainer.tsx` — Report Android play-mode activation on input focus and deactivate it when native IME insets report the keyboard hidden.
- `src/pages/index.tsx` — Hide the keyboard reference image and usage guide during Android play mode; restore their normal visibility after keyboard dismissal.

### Verification
- `DEVELOPER_MODE=false npm run android:sync` — production build and Capacitor sync passed.
- `git diff --check` — passed.

---

## 2026-12-01 — Enlarge Android Keyboard Play Area

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`75126df`)

### Goal
Make the active and preview kana substantially larger and increase input height in the Android keyboard-focused layout, while smoothing viewport movement as the keyboard opens.

### Changes Made
- `src/styles/globals.css` — In focused Android portrait mode, increase the active kana to 7rem, preview kana to 4.25rem, prompt height to 8rem, and input height to 108px. Add a short easing transition to the fixed play-area insets.

### Verification
- `DEVELOPER_MODE=false npm run android:sync` — production build and Capacitor sync passed.
- Browser checks at 390×844, 390×420, 360×360, and 320×320 showed the centered prompt/input group remained fully within the play area; the input was 108px tall and the active kana rendered at 112px.
- `git diff --check` — passed.
- Physical keyboard animation remains unverified without a local Android device.

---

## 2026-12-01 — Restore Android Layout After Keyboard Dismissal

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`563e8de`)

### Goal
Prevent the focused Android play-area layout from shifting while the keyboard and immersive system bars are being dismissed.

### Changes Made
- `android/app/src/main/java/com/someonesgon/kanainputtrainer/MainActivity.java` — Dispatch actual IME visibility changes from native window insets to the web app.
- `src/components/KanaInputTrainer.tsx` — Keep Android play mode active until the native keyboard-hidden event arrives, then restore the saved scroll position after the dismissal transition.

### Verification
- `DEVELOPER_MODE=false npm run android:sync` — production build and Capacitor sync passed.
- `git diff --check` — passed.
- Physical keyboard dismissal remains unverified without a local Android device.

---

## 2026-12-01 — Center Android Play Area Above Keyboard

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`c98ee64`)

### Goal
Use the available Android screen space for the kana prompt and input while the keyboard is open, avoiding the large unused area and secondary panels.

### Changes Made
- `src/components/KanaInputTrainer.tsx` — Collapse controls and categories immediately on input focus; enter a dedicated Android-focused state and return the view to the top.
- `src/styles/globals.css` — On portrait Android focus, hide the header, level bar, and category panel and center the prompt/input group in a padded, viewport-fixed play area above the keyboard.

### Verification
- `DEVELOPER_MODE=false npm run android:sync` — production build and Capacitor sync passed.
- Simulated focused keyboard-sized viewports from 320×320 through 390×420 centered the prompt/input group at viewport center and hid secondary panels.
- `git diff --check` — passed.
- Physical Android keyboard positioning remains unverified without a local device.

---

## 2026-12-01 — Write v0.1.2 Changelog

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`9b4072f`)

### Goal
Document the changes between v0.1.1 and v0.1.2 for the upcoming release.

### Changes Made
- `CHANGELOG.md` — Add v0.1.2 release notes covering Android portrait and keyboard layout improvements and hidden locked font/background rewards.

### Verification
- Reviewed commits between `v0.1.1` and `HEAD` to scope the notes.
- Documentation-only change; no build or tests required.

---

## 2026-12-01 — Hide Locked Font and Background Rewards

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`ab7bd7c`)

### Goal
Keep locked font and background-effect rewards hidden from their selectors, matching locked theme behavior.

### Changes Made
- `src/hooks/useTheme.ts` — Add a shared level/streak reward-unlock check and use it for themes.
- `src/components/ThemeSelector.tsx` — Filter locked font and background options out; keep the theme-default automatic option available.

### Verification
- `DEVELOPER_MODE=false npm run android:sync` — production build and Capacitor sync passed.
- `git diff --check` — passed.

---

## 2026-12-01 — Center Android Input With the Keyboard Open

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`acdb477`)

### Goal
Keep the prompt and typing input centered in the visible area when Android's on-screen keyboard resizes the app.

### Changes Made
- `src/components/KanaInputTrainer.tsx` — On portrait phone input focus, collapse the header and categories and track input focus; preserve existing desktop focus behavior.
- `src/styles/globals.css` — Expand the focused prompt/input stage to fill the keyboard-resized viewport while centering its contents vertically, including when the level bar is configured above the input.

### Verification
- `DEVELOPER_MODE=false npm run android:sync` — production export and Capacitor sync passed.
- Simulated keyboard viewport resizing at 390×420, 360×360, and 320×320 kept the prompt/input group within 7–9px of viewport center, with no page scroll and the header/categories collapsed.
- With the level bar above the input, the prompt/input group remained within 9px of center at 390×420.
- `git diff --check` — passed.
- Physical Android keyboard behavior remains unverified without a local Android device.

---

## 2026-12-01 — Narrow Android Input and Enlarge Kana Prompt

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`43f79fe`)

### Goal
Make the typing card narrower on portrait Android screens and increase the prompt and preview kana size.

### Changes Made
- `src/styles/globals.css` — Limit the mobile input card to 80vw/280px, increase the active prompt to 5.5rem on taller portrait screens and 5rem on shorter screens, and enlarge surrounding/preview kana.

### Verification
- `DEVELOPER_MODE=false npm run android:sync` — production export and Capacitor sync passed.
- Browser viewport checks at 320×568, 360×640, and 390×844 confirmed input widths of 250px, 268px, and 280px, larger prompt and preview kana, and no horizontal overflow.
- `git diff --check` — passed.

---

## 2026-12-01 — Improve Android Keyboard and Portrait Layout

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`1f50aab`)

### Goal
Reduce the Android keyboard layout issue and make the kana prompt/input more prominent on portrait phones.

### Changes Made
- `android/app/src/main/java/com/someonesgon/kanainputtrainer/MainActivity.java` — Show system bars while the IME is visible, then restore immersive mode after it closes.
- `src/pages/index.tsx` — Opt into content resizing when the on-screen keyboard opens.
- `src/styles/globals.css` — Constrain portrait level/category panels and enlarge the prompt/input.

### Verification
- `DEVELOPER_MODE=false npm run android:sync` — production export and Capacitor sync passed.
- Browser viewport checks at 320×568, 360×640, and 390×844 confirmed 280px level/category panels and larger prompt/input sizing.
- `git diff --check` — passed.
- Native keyboard behavior could not be verified on a device because no Android SDK/device is configured locally.

---

## 2026-12-01 — Add Streak Vibration Setting

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`286c839`)

### Goal
Allow users to disable Android vibration when a typing streak is lost.

### Changes Made
- `src/components/SettingsModal.tsx` — Add a “Vibrate when a streak is lost” setting.
- `src/components/KanaInputTrainer.tsx` — Gate Android haptics on the preference.
- `src/types/kana.ts`, `src/constants/kanas.ts`, `src/utils/srs.ts` — Persist the setting, enabled by default for existing users.

### Verification
- `DEVELOPER_MODE=false npm run android:sync` — production export and Capacitor sync passed.
- `git diff --check` — passed.

---

## 2026-12-01 — Add Android Streak-Break Vibration

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`f0021cc`)

### Goal
Provide a short vibration on Android when an eligible typing streak is lost.

### Changes Made
- `src/components/KanaInputTrainer.tsx` — Use the Android WebView vibration API for the existing streak-break effect when the platform is Android and the API is available.
- `android/app/src/main/AndroidManifest.xml` — Declare the normal Android `VIBRATE` permission.

### Verification
- `DEVELOPER_MODE=false npm run android:sync` — production web export and Capacitor sync passed.
- `git diff --check` — passed.

---

## 2026-12-01 — Make Mobile Trainer Controls Tap-Collapsible

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`9e62953`)

### Goal
Remove the visible header collapse button, put the compact level bar below the input on narrow portrait screens by default, add a saved preference to move it above, and let categories collapse on typing or by tapping their heading.

### Changes Made
- `src/components/KanaInputTrainer.tsx` — Make the header area and status summary toggle controls; collapse the header and categories when non-empty input starts; wire the saved mobile level-bar preference.
- `src/components/KanaCategorySwitches.tsx` — Make the category heading an accessible click/keyboard toggle and retain its active-count summary while collapsed.
- `src/components/SettingsModal.tsx`, `src/types/kana.ts`, `src/constants/kanas.ts`, `src/utils/srs.ts` — Add and persist the mobile level-bar placement preference with a default below-input placement.
- `src/styles/globals.css` — Stack the mobile portrait trainer with a compact level bar below the input, with an alternate top position from the setting.

### Verification
- `DEVELOPER_MODE=false npm run android:sync` — passed; production export and Capacitor sync succeeded.
- `git diff --check` — passed.
- Browser checks at 320×568 and 360×640 — compact bar placement and setting-driven top placement verified; no horizontal overflow.
- Browser interaction checks — header toggles from the top area without a visible button; typing auto-collapses header and categories; category heading toggles the list on desktop and mobile; setting persists through reload.

---

## 2026-12-01 — Auto-Collapse Trainer Header While Typing

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`c86796c`)

### Goal
Collapse the title and settings controls when typing starts, retaining Autosaved and Answered status with a control to expand the header.

### Changes Made
- `src/components/KanaInputTrainer.tsx` — Collapse on non-empty input and add an accessible Expand/Collapse button; preserve Autosaved and Answered in both states.
- `src/styles/globals.css` — Keep collapsed status controls compact on mobile.

### Verification
- `DEVELOPER_MODE=false npm run build` — passed.
- `git diff --check` — passed.
- Browser interaction checks — typing collapses controls, Expand restores them, and 320px viewport has no horizontal overflow.

---

## 2026-12-01 — Improve Android Fullscreen and Responsive Trainer Layout

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`88ceff2`)

### Goal
Name the release APK after the repository, make the Android app immersive fullscreen, and keep the level/progress bar visible on smaller phones while keeping the responsive layout consistent on the website.

### Planned Steps
- [x] Rename the release APK asset.
- [x] Use immersive Android system-bar handling and safe viewport insets.
- [x] Show the level bar on mobile and compact the responsive layout without horizontal overflow.
- [x] Validate web and Android export/build checks.

### Changes Made
- `.github/workflows/android-release.yml` — Rename the generated APK and publish it as `kana-input-trainer.apk`.
- `android/app/src/main/java/com/someonesgon/kanainputtrainer/MainActivity.java`, `android/app/src/main/AndroidManifest.xml` — Hide Android system bars with swipe-to-reveal immersive behavior and resize content around the on-screen keyboard.
- `src/pages/index.tsx`, `src/styles/globals.css`, `src/components/KanaInputTrainer.tsx` — Add viewport/safe-area support, show the gamification bar in the responsive stacked layout, and compact the header/prompt/category controls on narrow screens.
- `README.md` — Document the APK release asset filename.

### Remaining / Handoff Notes
- App launcher label already reads “Kana Input Trainer”; requested filename is applied to the downloadable APK asset.

### Verification
- `DEVELOPER_MODE=false npm run build` — passed.
- `DEVELOPER_MODE=false npm run android:sync` — passed; generated Android web assets and synced Capacitor plugins.
- `npm audit` — zero vulnerabilities (checked before the final CSS-only adjustment).
- `git diff --check` — passed.
- Production layout checks at 390×844, 360×640, and 320×568 — level bar visible at each size; trainer content ends within each viewport; no horizontal overflow.
- Native Gradle APK build was not run because the Android SDK is not configured locally.

---

## 2026-12-01 — Align AndroidX Core With Installed API

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`8fcd2c4`)

### Goal
Fix the latest APK build failure and replace direct use of the deprecated SDK Manager CLI for package installation.

### Planned Steps
- [x] Use a current Android CLI SDK install command for API 36 packages.
- [x] Pin AndroidX Core to the newest verified release compatible with compile SDK 36.
- [x] Validate configuration and rerun available checks.

### Changes Made
- `.github/workflows/android-release.yml` — Use `android sdk install` rather than the deprecated direct `sdkmanager` command for package installation.
- `android/variables.gradle` — Use AndroidX Core 1.18.0, whose published AAR metadata supports compile SDK 36; retain API 36 rather than requiring an unavailable API 37 platform.

### Remaining / Handoff Notes
- Commit the verified fix on `develop`; the user will push it and publish the next release. Latest run `46751748504` reached signing and Gradle but failed because AndroidX Core 1.19.1 requires compile SDK 37. The deprecation warning is emitted by `android-actions/setup-android` itself while it accepts SDK licenses; it is not the build failure. Package installation now uses Android CLI, but the setup action's internal license acceptance still emits the warning.

### Verification
- Run `46751748504` failed at `:app:checkReleaseAarMetadata`; its exact error says AndroidX Core/Core-KTX 1.19.1 requires compile SDK 37.
- Verified the published AAR metadata for Core/Core-KTX 1.18.0 requires compile SDK 36; Activity 1.13.0 also depends on Core-KTX 1.18.0.
- Android CLI package install syntax checked against official Android CLI docs; API 36 packages are available.
- `npm audit` reports zero vulnerabilities; `npm run android:sync`, `npm run build`, workflow YAML parsing, and `git diff --check` passed.
- Gradle APK build still needs a GitHub Actions run; local Android SDK is unavailable.

---

## 2026-12-01 — Fix Capacitor Node Runtime in Release Workflow

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`56fbff6`)

### Goal
Fix the latest Android release workflow failure and ensure the CI Node runtime meets the installed Capacitor CLI engine requirement.

### Planned Steps
- [x] Update CI Node runtime to a supported version for Capacitor CLI 9.
- [x] Update GitHub Actions to current upstream major releases.
- [x] Remediate all npm audit findings without changing direct dependency versions.
- [x] Validate YAML, runtime requirements, and project checks.
- [x] Review security-review findings and address related actionable workflow risks.

### Changes Made
- `.github/workflows/android-release.yml` — Use Node 24 as required by Capacitor CLI 9; update checkout/setup-node/setup-java/release-upload actions to current major releases and Android SDK setup to v4.0.4.
- `package-lock.json` — Update vulnerable transitive development dependencies (`cross-spawn`, `tar`) to non-vulnerable compatible versions.
- `README.md` — Document that Android Capacitor commands require Node 24 or newer.

### Remaining / Handoff Notes
- Latest run failed at `npx cap sync android` because CI used Node 22. Android SDK and package setup had already passed in that run.

### Verification
- Latest workflow run `46750770527` passed SDK installation and web export, then failed at Capacitor sync because CI used Node 22.
- Security review found no issues in the release workflow/signing configuration.
- `npm audit` — zero vulnerabilities after remediation; `npm ci` passed. The compatible lockfile fixes use `cross-spawn@7.1.2` and safe `tar@7.5.21`.
- `npm run android:sync` and `npm run build` passed.
- Workflow YAML, SDK packages, and current upstream action versions validated; `git diff --check` passed.
- Full Gradle APK build cannot be run here because Android SDK is not installed.

---

## 2026-12-01 — Fix Android Release SDK Setup on Develop

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`d7f0029`)

### Goal
Apply the Android release SDK fixes directly to `develop` after the release build failed in SDK setup.

### Planned Steps
- [x] Set compile and target SDK to an available stable Android API.
- [x] Pass SDK package names as separate quoted `sdkmanager` arguments.
- [x] Validate workflow/configuration and report remaining build risks.

### Changes Made
- `.github/workflows/android-release.yml` — Install API 36 and Build Tools 36.0.0 as separate `sdkmanager` arguments.
- `android/variables.gradle` — Set compile and target SDK to API 36.

### Remaining / Handoff Notes
- This change is in the `develop` worktree but has not been committed or pushed. A new release must include these changes; the previous failed tag runs the old workflow.

### Verification
- `sdkmanager --install` arguments checked against the official Android SDK repository; both API 36 packages are available.
- Workflow YAML parses with `js-yaml`; `git diff --check` passes.
- The Android SDK is not installed locally, so the complete Gradle build is not verified.

---

## 2026-12-01 — Generate Android Signing Setup

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/android-offline-releases` (`e64cfad`)

### Goal
Provide a safe helper that creates the release signing keystore and all four GitHub Actions secrets, with optional direct configuration through GitHub CLI.

### Planned Steps
- [x] Add a script that generates signing material without printing passwords and optionally configures repository Actions secrets.
- [x] Document prerequisites and usage.
- [x] Validate script syntax and safe failure behavior.

### Changes Made
- `scripts/setup-android-signing.sh` — Generate a protected JKS keystore and four secret value files with random passwords; optionally set GitHub Actions secrets after explicit confirmation via `gh`.
- `README.md` — Document script usage, optional GitHub CLI upload, and secure backup.

### Remaining / Handoff Notes
- Run the script on a machine with Java's `keytool` and OpenSSL installed. Use `--upload` only after authenticating GitHub CLI and checking the displayed repository.

### Verification
- `bash -n scripts/setup-android-signing.sh` — passed.
- `bash scripts/setup-android-signing.sh --help` — passed.
- Invalid option rejected; missing `keytool` fails before creating the output directory.
- `git diff --check` — passed.
- Full keystore generation/upload not run because this environment has no `keytool`.

---

## 2026-12-01 — Package an Offline Android Release

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `IN PROGRESS`
- **Branch / Base Commit:** `feature/android-offline-releases` (`e64cfad`)

### Goal
Bundle the trainer as an offline-capable Android app and attach a signed universal APK to GitHub Releases without disrupting Vercel deployments.

### Planned Steps
- [x] Configure a static Next.js export and Capacitor Android wrapper.
- [x] Add release-build signing configuration using GitHub Actions secrets and document secure keystore setup.
- [x] Add a release workflow to build and attach the universal APK.
- [x] Verify web and Android exports plus workflow/configuration.

### Changes Made
- `next.config.js`, `package.json`, `src/pages/_app.tsx` — Enable static export, disable Next image optimization for bundled assets, add Capacitor scripts, and exclude Vercel Analytics from the native bundle.
- `capacitor.config.json`, `android/` — Add Capacitor Android project and release signing/version configuration; ignore generated web assets and local keystores.
- `.github/workflows/android-release.yml` — Build and attach a signed universal APK when a GitHub Release is published.
- `README.md` — Document offline Android behavior, local build, release, and secure signing-key setup.

### Remaining / Handoff Notes
- A release keystore must be generated locally and configured as repository Actions secrets before signed APK release jobs can succeed. The local environment does not have Java/Android SDK installed, so a native Gradle APK build cannot run here.

### Verification
- `npm run android:sync` passed: generated the static export and synced web assets into the Android project.
- `npm run build` passed with the regular Next.js/Vercel configuration.
- GitHub Actions workflow YAML parsed successfully with `js-yaml`; `git diff --check` passed.
- Native Gradle APK build was not run because Java and the Android SDK are not installed in this environment.

---

## 2026-12-01 — Scale Glyph Signal Density With Screen Area

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/glyph-snake-led` (`29c6063`)

### Goal
Increase the number of ambient snake-like LED paths according to the available rendered canvas area, while keeping smaller displays less crowded.

### Planned Steps
- [x] Derive a bounded path count from viewport area and use it for initial layout and resize.
- [x] Keep one independent movement timer per path as the path count changes.
- [x] Verify the production build and diff, then record results.

### Changes Made
- `src/components/BackgroundParticles.tsx` — Scale ambient snake count with rendered area (one path per 70,000 px², bounded from 4 to 32) and synchronize each path's independent movement timer on resize.

### Remaining / Handoff Notes
- None.

### Verification
- `npm run build` — passed.
- `git diff --check` — passed.
- Restored the build-generated `next-env.d.ts` change.

---

## 2026-12-01 — Move Glyph Signal Routes Like Snakes

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/glyph-snake-led` (`29c6063`)

### Goal
Make each Glyph Signal line progress across the dot matrix one adjacent LED at a time, adding a new head point while the tail follows and links update.

### Planned Steps
- [x] Advance routes by adding a head node and dropping the tail, preserving grid adjacency and varied directions.
- [x] Animate only newly added nodes and links while settled snake segments stay softly lit.
- [x] Verify the production build and diff, then record results.

### Changes Made
- `src/components/BackgroundParticles.tsx` — Each route now advances independently like a snake: it adds one adjacent head dot, removes its tail dot, keeps the route a fixed length, and favors continuing its heading while preserving weighted random turns. Existing segment/node keys persist so only added dots and links ignite.
- `src/styles/globals.css` — Ambient node and segment animations now run once and remain softly lit, letting the active path travel without periodic flashing.

### Remaining / Handoff Notes
- None.

### Verification
- `npm run build` — passed.
- `git diff --check` — passed.
- Restored the build-generated `next-env.d.ts` change.

---

## 2026-12-01 — Evolve Glyph Signal Paths One LED at a Time

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/glyph-signal-background` (`273b101`)

### Goal
Replace whole-formation translation with a semi-random walk where one LED node moves one neighboring grid cell at a time and its connecting segments adapt.

### Planned Steps
- [x] Keep routes grid-aligned and connected while moving only one node per update.
- [x] Stagger node/link relighting without resetting the full ambient layer.
- [x] Verify the production build and diff, then record results.

### Changes Made
- `src/components/BackgroundParticles.tsx` — Replaced travel vectors with randomized single-node moves to adjacent unoccupied cells, validating both neighboring links before moving a node and updating only the affected segment(s).
- `src/styles/globals.css` — Removed whole-formation travel animation.

### Remaining / Handoff Notes
- None.

### Verification
- `npm run build` — passed.
- `git diff --check` — passed.
- Restored the build-generated `next-env.d.ts` change.

---

## 2026-12-01 — Animate Glyph Signal Paths Across the Canvas

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/glyph-signal-background` (`273b101`)

### Goal
Prevent ambient LED formations from remaining fixed in place by moving each path across the canvas and recycling it only while offscreen.

### Planned Steps
- [x] Create compact grid-aligned paths with independent randomized travel directions and staggered cycles.
- [x] Verify the production build and diff, then record results.

### Changes Made
- `src/components/BackgroundParticles.tsx` — Generate compact local LED paths, place each at a grid-aligned entry point, and assign an independent randomized path across and beyond the viewport with a staggered animation phase.
- `src/styles/globals.css` — Animate each ambient path across the canvas, fading only as it enters/exits so the cycle resets while offscreen.

### Remaining / Handoff Notes
- None.

### Verification
- `npm run build` — passed.
- `git diff --check` — passed.
- Restored the build-generated `next-env.d.ts` change.

---

## 2026-12-01 — Keep Glyph Signal Formations Persistent

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/glyph-signal-background` (`273b101`)

### Goal
Stop the Glyph Signal ambient effect from periodically replacing all active paths and visibly resetting.

### Planned Steps
- [x] Keep existing paths animating continuously and regenerate only when the rendered canvas changes size.
- [x] Verify the production build and diff, then record results.

### Changes Made
- `src/components/BackgroundParticles.tsx` — Removed the periodic whole-layer regeneration timer. Existing paths continue looping; regeneration is limited to actual canvas size changes, with the initial `ResizeObserver` notification ignored when dimensions are unchanged.

### Remaining / Handoff Notes
- None.

### Verification
- `npm run build` — passed.
- `git diff --check` — passed.
- Restored the build-generated `next-env.d.ts` change.

---

## 2026-12-01 — Use the Rendered Canvas for Glyph Signal Layout

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/glyph-signal-background` (`273b101`)

### Goal
Fix Glyph Signal paths appearing clustered in the top-left by deriving grid coordinates from the actual rendered background canvas size on each screen.

### Planned Steps
- [x] Measure the canvas element for initial path generation and responsive updates.
- [x] Verify the production build and diff, then record results.

### Changes Made
- `src/components/BackgroundParticles.tsx` — Generate paths using the rendered background canvas bounds instead of assuming `window.innerWidth` and `window.innerHeight`; observe the canvas size and regenerate paths when it changes.

### Remaining / Handoff Notes
- None.

### Verification
- `npm run build` — passed.
- `git diff --check` — passed.
- Restored the build-generated `next-env.d.ts` change.

---

## 2026-12-01 — Align Glyph Signal LEDs to the Dot Matrix

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/glyph-signal-background` (`273b101`)

### Goal
Ensure Glyph Signal LED paths align exactly with the background dot matrix, only connect adjacent dots, and make diagonal steps half as likely as cardinal steps.

### Planned Steps
- [x] Generate paths using adjacent cells on the 13px dot-grid with weighted cardinal and diagonal steps.
- [x] Render ambient and celebration paths at viewport-aligned pixel positions and refresh them on resize.
- [x] Verify the production build and diff, then record results.

### Changes Made
- `src/components/BackgroundParticles.tsx` — Generate non-repeating paths between adjacent grid cells, position links and nodes in aligned viewport pixels, weight each cardinal direction 2:1 over each diagonal direction, and regenerate on resize.
- `src/styles/globals.css` — Use a 13px dot-grid size and full-viewport signal overlays.

### Remaining / Handoff Notes
- None.

### Verification
- `npm run build` — passed.
- `git diff --check` — passed.
- Restored the build-generated `next-env.d.ts` change.

---

## 2026-12-01 — Randomize Multi-Node Glyph Signal Formations

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/glyph-signal-background` (`273b101`)

### Goal
Replace static-looking independent LED bars with randomized multi-node routes that light each dot in sequence before drawing the connecting segments.

### Planned Steps
- [x] Generate varied 3-6 node paths with horizontal, vertical, diagonal, and orthogonal routes.
- [x] Animate nodes before connectors and reroll ambient formations at random positions periodically.
- [x] Use the same multi-node formation model in the level-up celebration and verify the build.

### Changes Made
- `src/components/BackgroundParticles.tsx` — Generate randomized multi-node LED paths, reroll ambient positions/formations at irregular intervals, and reuse path data for level-up effects.
- `src/styles/globals.css` — Sequence node ignition before connector animation and retain a static path for reduced-motion preferences.

### Remaining / Handoff Notes
- None.

### Verification
- `npm run build` — passed.
- `git diff --check` — passed.

---

## 2026-12-01 — Add Vertical and Diagonal Glyph Signal Traces

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/glyph-signal-background` (`273b101`)

### Goal
Improve the Glyph Signal ambient and celebration effects with connected-looking LED traces in horizontal, vertical, and 45-degree directions.

### Planned Steps
- [x] Vary ambient and level-up signal trace angles between horizontal, vertical, and diagonal.
- [x] Add LED-style endpoints and preserve the subdued dot-matrix layer.
- [x] Run the production build and check the final diff.

### Changes Made
- `src/components/BackgroundParticles.tsx` — Varied ambient traces and celebration links across 0°, 45°, 90°, and −45°; added bright endpoints to ambient and level-up signals.
- `src/styles/globals.css` — Rotated LED pulses while preserving the original dot-matrix texture and restrained signal colors.

### Remaining / Handoff Notes
- None.

### Verification
- `npm run build` — passed.
- `git diff --check` — passed.

---

## 2026-12-01 — Restore Glyph Signal Dot-Matrix Texture

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/glyph-signal-background` (`273b101`)

### Goal
Restore the subtle dot-matrix background texture the owner liked while preserving the dedicated Glyph Signal trace effect.

### Planned Steps
- [x] Layer the dot-matrix texture into Glyph Signal's atmospheric overlay alongside the signal scan line and vignette.
- [x] Run the production build and check the final diff.

### Changes Made
- `src/styles/globals.css` — Restored the subtle 13px monochrome dot-matrix texture as a distinct overlay layer while retaining the scan line and vignette.

### Remaining / Handoff Notes
- None.

### Verification
- `npm run build` — passed.
- `git diff --check` — passed.

---

## 2026-12-01 — Make Glyph Signal Background Effect Distinctive

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`273b101`)

### Goal
Replace Glyph Signal's reused star background effect with a dedicated, minimalist signal-inspired ambient effect that fits its monochrome and red-accent theme.

### Planned Steps
- [x] Add a streak-gated Glyph Signal background option and make it the theme's default.
- [x] Implement a unique ambient signal visual and matching level-up celebration treatment.
- [x] Build and inspect the resulting diff, then complete this entry.

### Changes Made
- `src/hooks/useTheme.ts` — Made Glyph Signal's auto-selected background a dedicated streak-gated reward.
- `src/components/ThemeSelector.tsx` and `src/components/KanaInputTrainer.tsx` — Added streak-aware background selection and re-lock handling.
- `src/components/BackgroundParticles.tsx` and `src/styles/globals.css` — Added ambient LED signal traces and a matching restrained signal-sweep level-up shower.
- `src/utils/gamification.ts` — Prevented the streak-only background from appearing as a level-up reward.

### Remaining / Handoff Notes
- None.

### Verification
- `npm run build` — passed.
- `git diff --check` — passed.

---

## 2026-12-01 — Document Cleanup of Unneeded Branches

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`e2b2010`)

### Goal
Add a Git workflow rule to remove branches once they are no longer needed, such as when the owner discards them or their changes are merged with no foreseeable follow-up work.

### Planned Steps
- [x] Add a branch cleanup section to `agents/README.md`.
- [x] Review the documentation diff and mark this entry completed.

### Changes Made
- `agents/README.md` — Added branch cleanup guidance covering explicitly discarded branches, merged branches without foreseeable follow-up, and safeguards for active or unmerged work.

### Remaining / Handoff Notes
- None.

### Verification
- `git diff --check` — pass.

---

## 2026-12-01 — Theme Unlock Rewards and Nothing-Inspired Theme

- **Pseudonym:** Henry
- **Model:** Copilot SDK assistant
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`8e6fad9`)

### Goal
Preserve and commit the pending theme progression changes: hide locked themes, add level rewards, and unlock a Nothing-inspired theme at the highest streak tier. The user explicitly requested committing on `develop`, overriding the usual feature-branch workflow for this task.

### Planned Steps
- [x] Review Henry's agent instructions, current branch, and pending worktree changes.
- [x] Verify the existing implementation with a production build and inspect the resulting diff.
- [x] Commit the theme changes and this log entry on `develop` with the required co-author trailers.

### Changes Made
- The theme changes were already present in the worktree at the start of this follow-up; see the commit diff for the implementation details.
- `agents/Henry.md` — Added this in-progress task entry to document the work and verification.

### Remaining / Handoff Notes
- None.

### Verification
- `npm run build` — passed.
- `npm run lint` — unavailable: the configured `next lint` command treats `lint` as a directory.
- `npx eslint <modified TypeScript files>` — unavailable: ESLint 9 has no `eslint.config.*` in this repository.
- `git diff --check` — passed.

---

## 2026-11-27 — Support Pure Romaji, QWERTY Japanese IME, and 50-Sounds Keyboards

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/keyboard-input-modes` (`bff54d4`)

### Goal
Add full input evaluation, character/category filtering, and mode selection for:
1. **Pure Romaji** (`romaji`) — ASCII typing without an IME, recognizing all standard Hepburn/Kunrei/IME variants and multi-letter prefixes as valid intermediate states.
2. **QWERTY Japanese IME** (`romaji-ime`) — mobile and PC romaji keyboards that auto-convert valid romaji sequences into kana, accepting both intermediate ASCII prefixes (even with trailing IME preedit characters) and the converted kana.
3. **50-Sounds Japanese Keyboard** (`gojuon` / 五十音) — 50-key phonetic grid supporting `を` in Basic Kana, `ー、。` punctuation, and both `゛゜小` cycling and dedicated `゛`/`゜`/`小` modifiers.

### Planned Steps
- [x] Extend `InputMode` in `src/types/kana.ts` to `'desktop' | 'mobile' | 'gojuon' | 'romaji-ime' | 'romaji'` and export `INPUT_MODES` / `INPUT_MODE_CONFIGS`.
- [x] Add `KANA_ROMAJI_MAP`, `ROMAJI_UNAVAILABLE_CHARACTERS`, and mode-aware `getKanaCategoriesForMode(inputMode)` in `src/constants/kanas.ts`.
- [x] Update `evaluateKanaInput`, `isCharacterEnabled`, and `migrateLoadedState` in `src/utils/srs.ts` to handle all 5 modes accurately.
- [x] Replace the 2-way toggle in `src/components/KanaInputTrainer.tsx` with a 5-mode selector, bump `<input maxLength={8}>`, and adapt placeholder for pure romaji.
- [x] Verify with `npx tsc --noEmit` and `npm run build`, update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/types/kana.ts` — Extended `InputMode` to `'desktop' | 'mobile' | 'gojuon' | 'romaji-ime' | 'romaji'`, added `INPUT_MODES` ordered array, added `KanaCategoryId`, `KanaCategoryConfig`, and `InputMode` to settings and action types.
- `src/constants/kanas.ts` — Added `InputModeConfig` interface, `INPUT_MODE_CONFIGS` metadata array for all 5 modes, `MOBILE_UNAVAILABLE_CHARACTERS` and `ROMAJI_UNAVAILABLE_CHARACTERS` exclusion sets, complete `KANA_ROMAJI_MAP` (Hepburn, Kunrei-shiki, Nihon-shiki, and IME variants for all 87 romaji-typeable characters), `MOBILE_INTERMEDIATE_MAP` for 12-key flick/50-sounds cycling, and `getKanaCategoriesForMode(inputMode)` returning mode-adjusted category configs.
- `src/utils/srs.ts` — Updated `evaluateKanaInput` with dedicated branches for `romaji` (prefix-match against `KANA_ROMAJI_MAP`), `romaji-ime` (trailing ASCII buffer extraction + prefix-match), `mobile`/`gojuon` (cycling intermediates via `MOBILE_INTERMEDIATE_MAP`), and `desktop` (two-stroke compound base). Updated `isCharacterEnabled` to exclude `MOBILE_UNAVAILABLE_CHARACTERS` for `mobile`/`gojuon`, `ROMAJI_UNAVAILABLE_CHARACTERS` for `romaji`/`romaji-ime`, and treat `を` as basic kana on mobile/gojuon. Updated `migrateLoadedState` to validate `inputMode` against `INPUT_MODES`.
- `src/components/KanaInputTrainer.tsx` — Replaced the 2-way toggle with a 5-mode `<select>` dropdown rendering all `INPUT_MODE_CONFIGS`, set `<input maxLength={8}>`, adapted placeholder to `'roma'` for pure romaji mode.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).
- `npm run build` — passed (exit code `0`).

---

## 2026-11-27 — Normalize 8-Bit Arcade Font Sizing & Prevent Overflow

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/arcade-font-sizing` (`ff9b4f6`)

### Goal
Prevent the `arcade` font (`Press Start 2P`) from overflowing containers and blowing up layout sizing across the UI, using minimal CSS changes.

### Planned Steps
- [x] Add minimal `html[data-font="arcade"]:not([data-classic="true"])` rules in `src/styles/globals.css` to scale root `font-size` (`11.5px`), tighten `letter-spacing`, enable safe `overflow-wrap`, and allow `.kana-stage-right` / `.gamification-bar` to fit without horizontal overflow.
- [x] Verify with `npx tsc --noEmit` and `npm run build`, update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/styles/globals.css` — Added `html[data-font="arcade"]:not([data-classic="true"])` rules scaling root `font-size` to `11.5px`, applying `letter-spacing: -0.02em` and `overflow-wrap: anywhere` on `body`, and sizing `.kana-stage-right` (`fit-content`, `min-width: 260px`) and `.gamification-bar` (`max-width: 420px`) to prevent horizontal overflow.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).
- `npm run build` — passed (exit code `0`).

---

## 2026-11-27 — Sequential Left-to-Right Font Transition on Theme Change

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/sequential-font-transition` (`ff9b4f6`)

### Goal
When transitioning between themes (or fonts), switch the font sequentially character-by-character from left to right at a reasonable speed instead of snapping all text at once.

### Planned Steps
- [x] Add `prevFontFamily`, `isFontSweeping`, and `fontSweepTick` to `ThemeContext` (`src/hooks/useTheme.ts`, `src/components/ThemeProvider.tsx`) so `--prev-font` and sweep state are tracked whenever the resolved font changes after mount (skipped in `classicMode`).
- [x] Add `@keyframes font-sweep-switch` and `.font-sweep-char` in `src/styles/globals.css` (with `classicMode` and `prefers-reduced-motion: reduce` guards).
- [x] Create `src/components/SweepText.tsx` to render per-character `<span className="font-sweep-char">` elements with left-to-right `--sweep-delay` only during an active font sweep (returning plain text otherwise).
- [x] Apply `<SweepText>` across the UI components (`KanaInputTrainer`, `GamificationBar`, `KanaCategorySwitches`, `KanaPrompt`, `SettingsModal`, `ThemeSelector`, `AutosaveIndicator`, `LevelUpBanner`, and `index.tsx`).
- [x] Verify with `npx tsc --noEmit` and `npm run build`, update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/hooks/useTheme.ts` & `src/components/ThemeProvider.tsx` — Added `isFontSweeping` and `fontSweepTick` to `ThemeContext`, setting `--prev-font` and triggering a `1250ms` sweep whenever `effectiveFontFamily` changes after hydration (skipped in `classicMode` and `prefers-reduced-motion: reduce`).
- `src/styles/globals.css` — Added `@keyframes font-sweep-switch` and `.font-sweep-char` (`steps(1, end)` discrete `font-family` switch delayed by `--sweep-delay`), disabled in `html[data-classic="true"]` and `@media (prefers-reduced-motion: reduce)`.
- `src/components/SweepText.tsx` — Added `SweepText` component that renders plain text at rest and splits characters into inline `.font-sweep-char` spans with viewport-X + character-index delays during an active font sweep.
- `src/components/KanaInputTrainer.tsx`, `src/components/GamificationBar.tsx`, `src/components/KanaCategorySwitches.tsx`, `src/components/KanaPrompt.tsx`, `src/components/SettingsModal.tsx`, `src/components/ThemeSelector.tsx`, `src/components/AutosaveIndicator.tsx`, `src/components/LevelUpBanner.tsx`, & `src/pages/index.tsx` — Wrapped visible UI text in `<SweepText>`.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).
- `npm run build` — passed (exit code `0`).

---

## 2026-11-27 — Preserve All Theme Colors in Classic Minimalist Mode

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/classic-mode-all-themes` (`5aae817`)

### Goal
Ensure Classic minimalist mode (`html[data-classic="true"]`) preserves the color palette of **all 12 themes** (`light`, `dark`, `pink`, `cyberpunk`, `matrix`, `synthwave`, `gold`, `sakura`, `arcade`, `nebula`, `emerald`, `bloodmoon`), rather than only `light`, `dark`, and `pink`.

### Planned Steps
- [x] Remove hardcoded `light`/`dark`/`pink` color-token overrides in `html[data-classic="true"]` inside `src/styles/globals.css` so every `[data-theme="..."]` palette (and `.btn-close` / `color-scheme`) flows through cleanly while keeping minimalist layout, font, and particle/glow suppression.
- [x] Update the Classic minimalist mode description in `src/components/SettingsModal.tsx` to reflect that active theme colors are preserved.
- [x] Verify with `npx tsc --noEmit` and `npm run build`, update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/styles/globals.css` — Removed the hardcoded `--bg-*`, `--text-*`, `--border-*`, `--correct-*`, `--wrong-*`, `--lookahead-color`, `--placeholder-color`, `color-scheme`, and `.btn-close` overrides from `html[data-classic="true"]`, `html[data-classic="true"][data-theme="dark"]`, and `html[data-classic="true"][data-theme="pink"]` so all 12 `[data-theme="..."]` color palettes apply in Classic minimalist mode while still stripping gradients, particles, glows, custom fonts, and small-kana box styling.
- `src/components/SettingsModal.tsx` — Updated the Classic minimalist mode toggle description to state that active theme colors are preserved.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).
- `npm run build` — passed (exit code `0`).

---

## 2026-11-27 — Snappy Preview-to-Prompt Character Transition

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/correct-answer-streak` (`8adc528`)

### Goal
Add a fast, snappy (`~130ms`), non-blocking CSS transition when the preview character advances into the current active character in `KanaPrompt`, excluded when Classic minimalist mode (`classicMode` / `data-classic="true"`) is enabled.

### Planned Steps
- [x] Update `src/components/KanaPrompt.tsx` to track prompt advances after initial mount and apply `.kana-enter-from-preview` / `.kana-preview-enter` classes (skipped when `classicMode` is true).
- [x] Pass `classicMode={classicMode}` and `transitionKey={state.charsAnswered}` to `<KanaPrompt />` in `src/components/KanaInputTrainer.tsx`.
- [x] Add snappy `@keyframes` (`130ms`, `transform` + `opacity` only) in `src/styles/globals.css`, disabled under `html[data-classic="true"]` and `@media (prefers-reduced-motion: reduce)`.
- [x] Verify with `npx tsc --noEmit`, update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/components/KanaPrompt.tsx` — Added `transitionKey` and `classicMode` props, keying inner `<span>` wrappers on prompt advance so the active character slides/scales from the preview slot without disturbing `.is-small-kana` vertical alignment or blocking input.
- `src/components/KanaInputTrainer.tsx` — Passed `transitionKey={state.charsAnswered}` and `classicMode={classicMode}` to `<KanaPrompt />`.
- `src/styles/globals.css` — Added `130ms` `@keyframes kana-enter-from-preview` and `kana-preview-enter` animations, disabled under `html[data-classic="true"]` and `prefers-reduced-motion: reduce`.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).

---

## 2026-11-27 — Prevent Input Field Vertical Shift on Small Kana

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/correct-answer-streak` (`73f05a9`)

### Goal
Fix the vertical layout shift where the input field moves up/down when a small kana character (`ぁぃぅぇぉっゃゅょ`) appears in `KanaPrompt`. The input field must remain completely stationary vertically.

### Planned Steps
- [x] Inspect `src/components/KanaPrompt.tsx` and `src/styles/globals.css` to find why `.kana-prompt` height changes on small kana.
- [x] Lock `.kana-prompt` height (`5.5rem`) and `.kana-next-question` `min-height: 5.5rem` (using `rem` instead of `em`) so `.kana-prompt` height is invariant across regular and small kana.
- [x] Verify with `npx tsc --noEmit`, update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/styles/globals.css` — Locked `.kana-prompt` to `height: 5.5rem`, changed `.kana-next-question` `min-height` from `1.1em` to `5.5rem`, and scoped `.kana-next-question` transitions away from `all` so small kana (`3.5rem`) never shrink the prompt row or shift the input box.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).

---

## 2026-11-27 — Collapsible Dev Tools & Inline Quick Settings (Dev Mode Only)

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/correct-answer-streak` (`87386de`)

### Goal
- Make the `IS_DEVELOPER_MODE` Dev Tools panel collapsible.
- Add a collapsible **Quick Settings** panel directly below the Dev Tools panel on the main screen (visible only when `DEVELOPER_MODE=true`), reusing `AppearanceCustomizer` and the existing settings/backup handlers.

### Planned Steps
- [x] Add `devToolsOpen` and `devSettingsOpen` toggle states in `src/components/KanaInputTrainer.tsx`.
- [x] Wrap the existing `IS_DEVELOPER_MODE` Dev Tools panel in a collapsible header/body.
- [x] Add a collapsible **Dev: Quick Settings** card below it using `AppearanceCustomizer` + toggle switches (`autoSwitchTheme`, `disableGamificationEffects`, `classicMode`) + `Export` / `Import` buttons.
- [x] Verify with `npx tsc --noEmit`, update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/components/KanaInputTrainer.tsx` — Added `devToolsOpen` (default `true`) and `devSettingsOpen` (default `false`) collapsible panels inside `IS_DEVELOPER_MODE`, wrapping the Dev Tools card and adding a **Dev: Quick Settings** card below it reusing `AppearanceCustomizer`, settings toggles, and backup/reset triggers.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).

---

## 2026-11-27 — Streak Break Visual Effect

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/correct-answer-streak` (`51fd8ca`)

### Goal
Add a visual **streak break effect** when a user breaks an active `20+` correct-answer streak (via a wrong answer or developer test trigger), visible on the GamificationBar, input box, and background (disabled in Classic / Disable Gamification Effects modes).

### Planned Steps
- [x] Add `streakBreakTick` / `triggerStreakBreak()` to `ThemeContext` (`src/hooks/useTheme.ts`, `src/components/ThemeProvider.tsx`) and render `.bg-streak-break-flash` in `src/components/BackgroundParticles.tsx`.
- [x] Track `brokenStreak` / `streakBreakTick` in `src/components/KanaInputTrainer.tsx` when breaking a `20+` streak on `'wrong'` (plus a Dev `Break` test button in `IS_DEVELOPER_MODE`).
- [x] Show temporary `STREAK LOST` badge & flash on `src/components/GamificationBar.tsx` and `.kana-streak-break-ring` on `.kana-input-card`.
- [x] Add CSS animations in `src/styles/globals.css` (with `prefers-reduced-motion` support).
- [x] Verify with `npx tsc --noEmit`, update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/hooks/useTheme.ts` & `src/components/ThemeProvider.tsx` — Added `streakBreakTick` and `triggerStreakBreak()`.
- `src/components/BackgroundParticles.tsx` — Added temporary `.bg-streak-break-flash` radial crimson flash when `streakBreakTick` increments.
- `src/components/GamificationBar.tsx` — Added `brokenStreak` prop showing a `{brokenStreak} STREAK LOST` badge and `.is-streak-broken` flash.
- `src/components/KanaInputTrainer.tsx` — Triggered `triggerStreakBreakEffect(lostStreak)` on `'wrong'` when `streak >= 20`, rendered `.kana-streak-break-ring` + `.is-streak-broken`, and added a **Break** button in the Dev Streak Preview controls.
- `src/styles/globals.css` — Added streak break animations across GamificationBar, input card, and background, plus `prefers-reduced-motion` guards.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).

---

## 2026-11-27 — Developer Invincible Mode

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/correct-answer-streak` (`40f6e1a`)

### Goal
Add an **Invincible Mode** toggle to the `DEVELOPER_MODE=true` panel so that any non-empty input counts as a correct answer (for fast testing of streaks, levels, and effects).

### Planned Steps
- [x] Add `devInvincibleMode` state in `src/components/KanaInputTrainer.tsx` (only effective when `IS_DEVELOPER_MODE` is true).
- [x] Treat any non-empty input as `'correct'` in `handleInputChange` when `IS_DEVELOPER_MODE && devInvincibleMode` is enabled.
- [x] Add an **Invincible Mode** toggle switch in the `IS_DEVELOPER_MODE` developer panel.
- [x] Verify with `npx tsc --noEmit`, update `agents/Henry.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/components/KanaInputTrainer.tsx` — Added `devInvincibleMode` state (default `false`), bypassed `evaluateKanaInput` with `'correct'` on any non-empty input when `IS_DEVELOPER_MODE && devInvincibleMode` is active, and added the **Dev: Invincible Mode** toggle switch in the developer panel.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).

---

## 2026-11-27 — Developer Level Controls (Change Level, Level Up / Level Down Events)

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/correct-answer-streak` (`b8dfdcd`)

### Goal
Extend the `DEVELOPER_MODE=true` panel in `KanaInputTrainer` with developer controls for leveling:
- Change/override the active player level (`1`–`12`, or reset back to real computed level) without mutating SRS progress.
- Trigger Level Up (`+1`) and Level Down (`-1`) events (including level-up banner, background celebration, auto-theme-switch, and theme/font/background re-locking on level-down).
- Trigger/replay the level-up celebration effect on demand.

### Planned Steps
- [x] Add `applyLevelOverride` helper in `src/utils/gamification.ts`.
- [x] Add `devLevelOverride` state and Level Up / Level Down / Replay FX controls to the `IS_DEVELOPER_MODE` panel in `src/components/KanaInputTrainer.tsx`.
- [x] Verify `npx tsc --noEmit` passes with 0 errors.
- [x] Update `agents/Henry.md` to `COMPLETED` and commit on `feature/correct-answer-streak` with `Co-authored-by: Henry <Henry@users.noreply.github.com>`.

### Changes Made
- `src/utils/gamification.ts` — Added `applyLevelOverride(stats, overrideLevel)` to preview any level while keeping real Coverage, Accuracy, and Speed metrics intact.
- `src/components/KanaInputTrainer.tsx` — Added `devLevelOverride` state, `triggerDevLevelUpReplay()`, and the **Dev: Level & Events** controls (`-1 Level Down`, `+1 Level Up`, `Replay FX`, `Reset`, and `L1`/`L2`/`L3`/`L5`/`L7`/`L10`/`L11` quick-jump buttons) inside the `IS_DEVELOPER_MODE` panel.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).

---

## 2026-11-27 — Correct Answer Streak Visual Feedback & Developer Mode

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/correct-answer-streak` (branched from `develop` at `5aae817`)

### Goal
Implement incremental visual feedback for correct-answer streaks of `20+` characters across:
1. The Level / Gamification Bar (`GamificationBar`)
2. The input box (`KanaInputTrainer` / `.kana-input-card`)
3. The background (`BackgroundParticles` / `ThemeProvider` / `globals.css`)
Plus a Developer Mode streak switcher enabled only when `DEVELOPER_MODE=true` is set in `.env*`.

### Planned Steps
- [x] Expose `DEVELOPER_MODE` safely in `next.config.js` (defaults to `'false'`).
- [x] Add `streak` tracking to `KanaState` / `useKanaState` / `srs.ts` (`correct` increments, `wrong` & `resetProgress` reset to `0`, dev `setStreak` action).
- [x] Add `getStreakInfo(streak)` helper in `src/utils/gamification.ts`.
- [x] Wire `streakIntensity` into `ThemeProvider` / `useTheme` and `BackgroundParticles` + `globals.css` (ambient aura + particle energy scaling at 20+).
- [x] Update `GamificationBar` and `.kana-input-card` in `KanaInputTrainer` + `globals.css` for incremental streak visuals (respecting `classicMode` and `disableGamificationEffects`).
- [x] Add Developer Mode streak switcher UI in `KanaInputTrainer` (only visible when `process.env.DEVELOPER_MODE === 'true'`).
- [x] Verify with `npx tsc --noEmit`, update `README.md` if needed, and commit minimal changes on `feature/correct-answer-streak`.

### Changes Made
- `next.config.js` — Exposed `DEVELOPER_MODE` env var (`'true'` only when `process.env.DEVELOPER_MODE === 'true'`, else `'false'`).
- `src/types/kana.ts` — Added optional `streak?: number` to `KanaState` and `{ type: 'setStreak'; streak: number }` to `KanaAction`.
- `src/constants/kanas.ts` — Added `streak: 0` to `initialState`.
- `src/utils/srs.ts` — Preserved/sanitized `streak` in `migrateLoadedState()`.
- `src/hooks/useKanaState.ts` — Incremented `streak` on `correct`, reset to `0` on `wrong` and `resetProgress`, added `setStreak` case.
- `src/utils/gamification.ts` — Added `STREAK_THRESHOLD = 20`, `StreakInfo`, and `getStreakInfo()`.
- `src/hooks/useTheme.ts` & `src/components/ThemeProvider.tsx` — Added `streakIntensity` / `setStreakIntensity` to `ThemeContext`.
- `src/components/BackgroundParticles.tsx` — Added incremental `.bg-streak-aura`, ambient particle boost, and rising streak sparks when `streakIntensity > 0`.
- `src/components/GamificationBar.tsx` — Added tiered `STREAK` badge and incremental bar glow for 20+ streaks.
- `src/components/KanaInputTrainer.tsx` — Wired streak tracking, `.kana-input-card.is-streaking` + `.kana-streak-pulse-ring`, background `streakIntensity` sync, and `DEVELOPER_MODE=true` streak preview slider/presets.
- `src/styles/globals.css` — Added incremental CSS rules for GamificationBar, input card glow/pulse ring, and background streak aura/sparks (with `prefers-reduced-motion` support).
- `README.md` — Documented 20+ streak visual feedback and `DEVELOPER_MODE=true`, removed streak item from To Do.

### Remaining / Handoff Notes
- None.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).

---

## 2026-11-27 — Session Initialization & Agent Git Workflow Rules

- **Pseudonym:** Henry
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `develop` (`5aae817`)

### Goal
Adopt the assigned pseudonym `Henry`, review `README.md` and `agents/README.md`, and keep the agent log synchronized with the current working tree.

### Changes Made
- `agents/README.md` — Added Section 5 (`Git Workflow & Commit Rules`) requiring pulling from `develop`, working on feature branches, making minimal commits, and adding `Co-authored-by:` trailers. *(Pending commit on a feature branch.)*
- `agents/Henry.md` — Initialized agent log file for `Henry`.

### Remaining / Handoff Notes
- `agents/README.md` (Section 5 addition) and `agents/Henry.md` are currently uncommitted in the working tree on `develop`; ready to move to a feature branch and commit or begin the next task.

### Verification
- `git status --short` & `git branch -a` — verified repository is on `develop` (`5aae817`, matching `origin/develop`).
