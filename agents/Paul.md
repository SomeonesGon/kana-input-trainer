# Agent Log — Paul

## 2026-12-23 — Slow Glyph Signal Movement

- **Pseudonym:** Paul
- **Model:** Freebuff
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `main` (`021f4c3`)

### Goal
Make the Glyph Signal path movement a little slower and push.

### Changes Made
- `src/components/BackgroundParticles.tsx` — Changed the glyph path move delay from `rand(650, 1150)` ms to `rand(800, 1350)` ms, about 23% slower.

### Verification
- `npx tsc --noEmit` — passed.
- `git diff --check` — passed.
- Movement speed was not timed in a browser; check it on the device.

---

## 2026-12-23 — More Glyph Signal Paths Without Extra Background Renders

- **Pseudonym:** Paul
- **Model:** Freebuff
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `main` (`c93dd50`)

### Goal
Raise the number of Glyph Signal background items and push, so the auto updater can be tested with a new release.

### Changes Made
- `src/components/BackgroundParticles.tsx` — Increased glyph path density from one per 70,000 px² to one per 32,000 px², raised limits from 4–32 to 8–72 paths, and raised segments per path from 3–7 to 4–9. Each path now owns its move timer and formation state in a memoized `GlyphPathParticle`, so a move re-renders only that path; the layer no longer re-renders or copies all particles on each move. Resize still rebuilds the glyph layer.

### Remaining / Handoff Notes
- Pushing to `main` should create release `v0.1.5` with the APK for the auto update test.

### Verification
- `npx tsc --noEmit` — passed.
- `npm run build` — passed (with Node v26.13.1).
- `git diff --check` — passed.
- Glyph background was not visually timed in a browser; check it on the Android device when testing the update.

---

## 2026-12-23 — Fix AppUpdaterPlugin Build Error

- **Pseudonym:** Paul
- **Model:** Freebuff
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `main` (`167e214`)

### Goal
Fix the Android release workflow build failure and push the fix.

### Changes Made
- `android/app/src/main/java/com/someonesgon/kanainputtrainer/AppUpdaterPlugin.java` — Moved `long downloadedBytes = 0;` out of the inner try-with-resources block so the empty-file check after the block can read it.

### Remaining / Handoff Notes
- Run `51460777874` failed at `:app:compileReleaseJavaWithJavac` with `cannot find symbol: variable downloadedBytes` on line 99. That was the only compiler error.

### Verification
- Java scope fix reviewed; local Android SDK is not installed, so the Gradle build is verified by the next GitHub Actions run.
- `npx tsc --noEmit` — not affected (Java-only change).

---

## 2026-12-23 — Add Android In-App Update Check

- **Pseudonym:** Paul
- **Model:** Freebuff
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `main` (`3fb1c6b`)

### Goal
Check GitHub Releases at Android app start and offer to download and install a newer APK, only after the user agrees.

### Changes Made
- `android/app/src/main/java/com/someonesgon/kanainputtrainer/AppUpdaterPlugin.java` — New Capacitor plugin with `getVersion` (reads installed `versionName`) and `downloadAndInstall` (downloads the APK over HTTPS into the cache folder, reports percent progress, then opens the Android installer with a FileProvider URI). If the per-app "install unknown apps" permission is off, it opens the matching Android settings screen and rejects with code `PERMISSION_REQUIRED`.
- `android/app/src/main/java/com/someonesgon/kanainputtrainer/MainActivity.java` — Registers `AppUpdaterPlugin` before `super.onCreate`.
- `android/app/src/main/AndroidManifest.xml` — Adds `REQUEST_INSTALL_PACKAGES`. The existing FileProvider and cache path already cover the downloaded APK.
- `src/components/UpdatePrompt.tsx` — On Android only, reads the installed version, requests `releases/latest` from `SomeonesGon/kana-input-trainer`, compares versions, and shows a modal with release notes and Update now / Not now buttons. Shows download progress and error or permission messages.
- `src/pages/_app.tsx` — Renders `UpdatePrompt`.
- `src/styles/bootstrap-trimmed.css` — Regenerated with `npm run trim:bootstrap` to include the new modal's Bootstrap classes (`progress`, `progress-bar`, `justify-content-end`; now 33,213 bytes).
- `README.md` — Documents the in-app update behavior, the unknown-apps permission, and the same-signing-key requirement.

### Remaining / Handoff Notes
- The Android SDK is not installed here, so the Java and Gradle build were not run. Test on an Android device before release.
- Android shows its own install confirmation. An update APK must be signed with the same upload keystore as the installed app.
- The web build does not check for updates. "Not now" hides the prompt for the current session only.

### Verification
- `npx tsc --noEmit` — passed.
- `npm run build` and `npm run build:android` — passed (with Node v26.13.1).
- `git diff --check` — passed.
- Android manifest XML parses.
- Headless Firefox screenshot of the web build showed the normal trainer page and no update prompt.
- Native download, permission screen, and installer flow were not run.

---

## 2026-12-23 — Trim Bootstrap CSS Safely

- **Pseudonym:** Paul
- **Model:** Freebuff
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `main` (`3fb1c6b`)

### Goal
Replace the full Bootstrap CSS with a trimmed copy that keeps the same visuals.

### Changes Made
- `scripts/trim-bootstrap-css.js` — New script that parses `bootstrap.min.css` with PostCSS. It always keeps rules with no class selector (resets, `:root` variables, base element styles). It keeps a class rule only when one selector in its list uses only class names that appear in `src/**/*.{ts,tsx,css}`. All other rules can never match the app DOM and are removed. At-rules like `@media` are kept when they still contain kept rules.
- `src/styles/bootstrap-trimmed.css` — Generated file: 194,901 bytes to 31,268 bytes (128 of 1,788 Bootstrap class names kept, 2,066 rules removed). Bootstrap order is unchanged and it is still imported before `globals.css`.
- `src/pages/_app.tsx` — Import switched to `@/styles/bootstrap-trimmed.css`.
- `package.json` — Added `npm run trim:bootstrap` to regenerate the trimmed file after a Bootstrap update.

### Remaining / Handoff Notes
- Run `npm run trim:bootstrap` if Bootstrap is updated or new Bootstrap classes are used in the source.
- Classes built at run time must be literal tokens in the source to be kept.

### Verification
- `npx tsc --noEmit` — passed.
- `npm run build` and `npm run build:android` — passed (with Node v26.13.1).
- `git diff --check` — passed.
- Built CSS check: used classes (`.btn`, `.form-select`, `.badge`, `.d-flex`, `.gap-2`, `.text-bg-light`, `.btn-outline-secondary`, `.spinner-border`) are present; unused classes (`.col-md-6`, `.navbar-brand`, `.modal-content`, `.table-striped`) are absent.
- Headless Firefox (1280×900) screenshots of the static export with full Bootstrap and with trimmed Bootstrap looked the same; text, buttons, cards, switches, and layout matched. Only the Autosaved badge timing differed.
- Mobile sizes and other themes were not screenshot-checked.

---

## 2026-12-23 — Apply Main Performance Optimizations

- **Pseudonym:** Paul
- **Model:** Freebuff
- **Status:** `COMPLETED`
- **Branch / Base Commit:** `main` (`3fb1c6b`)

### Goal
Apply the big performance fixes without changing visuals or behavior: fewer background re-renders, debounced autosave, lazy font loading, and removal of production debug logs and an unused dependency.

### Changes Made
- `src/components/BackgroundParticles.tsx` — Moved single-particle rendering into a memoized `LayerParticle` component, so a glyph-signal move re-renders only the moved particle. Glyph movement now uses the cached canvas size instead of reading layout on each move.
- `src/hooks/useAutosave.ts` — Debounced localStorage writes by 400 ms and flush pending writes on `pagehide`, tab hide, and unmount. The saving/saved/idle indicator states are unchanged.
- `src/pages/_document.tsx`, `src/hooks/useTheme.ts`, `src/components/ThemeProvider.tsx` — Removed the single Google Fonts stylesheet for all fonts. The provider now adds a stylesheet link only for the active font and caches loaded queries.
- `src/components/KanaInputTrainer.tsx`, `src/hooks/useFileBackup.ts` — Removed per-keystroke and file debug `console.log` calls.
- `src/hooks/usePersistReducer.ts`, `package.json`, `package-lock.json` — Removed the unused hook and the `use-local-storage-state` dependency.

### Remaining / Handoff Notes
- The local default `node` is 18.19.1; checks ran with Node v26.13.1 from nvm.

### Verification
- `npx tsc --noEmit` — passed.
- `npm run build` — passed (with Node v26.13.1).
- `git diff --check` — passed.
- No browser or device visual check was run.
