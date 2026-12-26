# Agent Log — Kestrel

## 2026-12-26 — Handoff Summary (Katakana & Halfwidth Katakana Conversion)

- **Pseudonym:** Kestrel
- **Model:** Gemini 4 Hydrogen
- **Status:** `HANDOFF`
- **Branch / Base Commit:** `feature/katakana-conversion` (`7c9df14`, branched from `develop` at `6c66852`)

### Goal
Hand off `feature/katakana-conversion` cleanly so any incoming agent can verify, test in a browser/IME session, or merge into `develop` when ready.

### Summary of Completed Work on This Branch
- Fast-forwarded `develop` from `main` (`6c66852`) before branching `feature/katakana-conversion`.
- `2f4e4c8` (`feat(kana): add katakana conversion characters (off by default)`): Added 81 fullwidth Katakana characters (`katakana` category, off by default), `KATAKANA_INTERMEDIATE_MAP`, small katakana `SMALL_KANA_MAP` entries, mirrored `KANA_ROMAJI_MAP` entries, `evaluateKanaInput` intermediate handling, and `calculateCoverage` scoping.
- `7c9df14` (`feat(kana): add halfwidth katakana conversion characters (off by default)`): Added 81 halfwidth Katakana characters (`halfwidthKatakana` category, off by default, preserving 2-code-unit `ｶﾞ`..`ﾊﾟ` strings in `HALFWIDTH_KATAKANA_LIST` and `allInputCharactersArray`), `HALFWIDTH_KATAKANA_INTERMEDIATE_MAP`, small halfwidth `ｧ`–`ｮ` entries, `KanaCategoryConfig.count`, and unified `evaluateKanaInput` + `calculateCoverage` handling.

### Remaining / Handoff Notes
- **Runtime / IME Testing Pending**: `npm run dev` and `npm run build` could not run in the previous shell because `/usr/bin/node` was `v18.19.1` (Next.js 16 requires Node.js `>=20.9.0`). Once running under Node 20+:
  - Verify toggling `Katakana (カナ)` and `Halfwidth (ｶﾅ)` in **Categories** (both default to `false` so mobile/phone users stay on Hiragana unless enabled).
  - Smoke-test Japanese desktop IME conversion (`F7` for fullwidth Katakana, `F8` for halfwidth Katakana, `Space`/`Katakana` key) in both `kana` and `romaji-ime` modes, especially 2-code-unit halfwidth voiced/semi-voiced targets (`ｶﾞ`, `ﾊﾟ`, `ｳﾞ`).
- **Branch State**: Working tree is clean on `feature/katakana-conversion`; not yet merged into `develop` or pushed to `origin`. Follow `agents/README.md` Section 5 & 6 when merging and cleaning up.

### Verification
- `npx tsc --noEmit` — passed after final code commit `7c9df14` (exit code `0`).
- `npm run build` / `npm run dev` — blocked on Node.js `v18.19.1` in this environment (`>=20.9.0` required).

---

## 2026-12-26 — Add Halfwidth Katakana Conversion Characters (Off by Default)

- **Pseudonym:** Kestrel
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (`2f4e4c8`)

### Goal
Add **Halfwidth Katakana** (`halfwidthKatakana`, 81 characters including 2-code-point dakuten/handakuten like `ｶﾞ` and `ﾊﾟ`) using the same desktop-oriented conversion pattern as fullwidth Katakana: turned **off by default** (`halfwidthKatakana: false`), toggleable on/off via Categories, and supporting multi-step IME intermediates (`F8` / `Space` / `Katakana` conversion).

### Planned Steps
- [x] Extend `KanaCategoryId` and `KanaCategoryConfig` (optional `count`) in `src/types/kana.ts`.
- [x] Add `HALFWIDTH_KATAKANA_LIST`, `HALFWIDTH_KATAKANA_CHARACTERS`, `HALFWIDTH_KATAKANA_SET`, `HALFWIDTH_KATAKANA_INTERMEDIATE_MAP`, small halfwidth entries in `SMALL_KANA_MAP`, romaji entries in `KANA_ROMAJI_MAP`, `halfwidthKatakana` category configs, and `halfwidthKatakana: false` in `DEFAULT_ENABLED_CATEGORIES` in `src/constants/kanas.ts` (avoiding `.split('')` on multi-code-unit `ｶﾞ`/`ﾊﾟ` characters).
- [x] Update `evaluateKanaInput` in `src/utils/srs.ts` to handle halfwidth katakana intermediates in `kana`, `romaji-ime`, `12-key`, and `gojuon` modes (and direct romaji in `romaji` mode).
- [x] Update `calculateCoverage` / `computeGamificationStats` in `src/utils/gamification.ts`, `src/components/KanaCategorySwitches.tsx`, and `src/components/KanaInputTrainer.tsx`.
- [x] Verify with `npx tsc --noEmit`, update `agents/Kestrel.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Kestrel <Kestrel@users.noreply.github.com>`.

### Changes Made
- `src/types/kana.ts` — Added `'halfwidthKatakana'` to `KanaCategoryId` and optional `count?: number` to `KanaCategoryConfig`.
- `src/constants/kanas.ts` — Added `HALFWIDTH_KATAKANA_LIST` (81 entries, preserving 2-code-unit `ｶﾞ`..`ﾊﾟ`), `HALFWIDTH_KATAKANA_CHARACTERS`, `HALFWIDTH_KATAKANA_SET`, `HALFWIDTH_KATAKANA_INTERMEDIATE_MAP`, small halfwidth entries (`ｧ`..`ｮ`) in `SMALL_KANA_MAP`, mirrored romaji mappings in `KANA_ROMAJI_MAP`, `halfwidthKatakana` category entries in `KANA_CATEGORIES` and `getKanaCategoriesForMode`, `halfwidthKatakana: false` in `DEFAULT_ENABLED_CATEGORIES`, and updated `CHARACTER_CATEGORY_MAP` + `allInputCharactersArray` to preserve multi-code-unit halfwidth strings.
- `src/utils/srs.ts` — Unified Katakana and Halfwidth Katakana intermediate evaluation in `evaluateKanaInput`.
- `src/utils/gamification.ts` & `src/components/KanaInputTrainer.tsx` — Scoped `calculateCoverage` to exclude Halfwidth Katakana unless `enabledCategories.halfwidthKatakana` is enabled.
- `src/components/KanaCategorySwitches.tsx` — Used `cat.count ?? cat.characters.length` so `Halfwidth (ｶﾅ)` displays `(81)` and defaults to `false`.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).

---

## 2026-12-26 — Add Katakana Conversion Characters (Desktop-Oriented, Off by Default)

- **Pseudonym:** Kestrel
- **Model:** Gemini 4 Hydrogen
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `feature/katakana-conversion` (branched from `develop` after fast-forward merge from `main` at `6c66852`)

### Goal
Add Katakana conversion characters (`katakana` category) designed for desktop IME conversion (e.g. typing hiragana then converting via function key such as `F7` / `Space` / `Katakana`), turned **off by default** (`katakana: false`) so it stays disabled on phones unless explicitly enabled, while allowing users to toggle it back on.

### Planned Steps
- [x] Extend `KanaCategoryId` in `src/types/kana.ts` to include `'katakana'`.
- [x] Add `KATAKANA_CHARACTERS`, `KATAKANA_CHARACTER_SET`, `KATAKANA_INTERMEDIATE_MAP` (mapping every katakana character to its intermediate hiragana/base/katakana-base forms prior to function-key conversion), small katakana entries in `SMALL_KANA_MAP`, romaji entries in `KANA_ROMAJI_MAP`, and `katakana` category config (default `false` in `DEFAULT_ENABLED_CATEGORIES`) in `src/constants/kanas.ts`.
- [x] Update `evaluateKanaInput` in `src/utils/srs.ts` to support `'katakana'` and its multi-step intermediate conversion states across `kana`, `romaji-ime`, `romaji`, `12-key`, and `gojuon` without breaking existing save data.
- [x] Update `calculateCoverage` / `computeGamificationStats` in `src/utils/gamification.ts`, `src/components/KanaCategorySwitches.tsx`, and `src/components/KanaInputTrainer.tsx` so coverage is not penalized when `katakana` is off, and the switch defaults off while remaining toggleable.
- [x] Verify with `npx tsc --noEmit`, update `agents/Kestrel.md` to `COMPLETED`, and commit minimally with `Co-authored-by: Kestrel <Kestrel@users.noreply.github.com>`.

### Changes Made
- `src/types/kana.ts` — Added `'katakana'` to `KanaCategoryId`.
- `src/constants/kanas.ts` — Added `KATAKANA_CHARACTERS` (81 characters), `KATAKANA_CHARACTER_SET`, `KATAKANA_INTERMEDIATE_MAP`, small katakana entries in `SMALL_KANA_MAP`, mirrored katakana entries in `KANA_ROMAJI_MAP`, `katakana` category entries in `KANA_CATEGORIES` and `getKanaCategoriesForMode`, `katakana: false` in `DEFAULT_ENABLED_CATEGORIES`, and included `KATAKANA_CHARACTERS` in `ALL_KANA_INPUT_CHARACTERS_IN_ORDER`.
- `src/utils/srs.ts` — Updated `evaluateKanaInput` so pre-conversion ASCII romaji buffers and intermediate hiragana/base characters return `'intermediate'` until the converted Katakana character is produced (while `romaji` mode accepts direct ASCII romaji).
- `src/utils/gamification.ts` & `src/components/KanaInputTrainer.tsx` — Scoped `calculateCoverage` to exclude Katakana characters unless `enabledCategories.katakana` is enabled.
- `src/components/KanaCategorySwitches.tsx` — Defaulted fallback enabled state for `'katakana'` to `false`.

### Remaining / Handoff Notes
- `develop` was fast-forwarded from `main` (`6c66852`) before creating `feature/katakana-conversion`.

### Verification
- `npx tsc --noEmit` — passed (exit code `0`).
- `npm run build` — failed due to environment Node.js version (`v18.19.1`; Next.js 16 requires `>=20.9.0`).
