'use client';
import { useState, useEffect, ReactNode, useCallback, useMemo, useRef } from 'react';
import {
  Theme,
  THEMES,
  THEME_STORAGE_KEY,
  FontId,
  FONT_STORAGE_KEY,
  BackgroundId,
  BG_STORAGE_KEY,
  ThemeContext,
  resolveEffectiveFont,
  resolveEffectiveBackground,
  FONT_CONFIGS,
  FONT_LOAD_QUERIES,
  BACKGROUND_CONFIGS,
} from '@/hooks/useTheme';

/** Font stylesheet queries that were already requested in this session. */
const loadedFontQueries = new Set<string>();

interface ThemeProviderProps {
  children: ReactNode;
}

/**
 * ThemeProvider
 *
 * - Manages active theme, font style, and background particle effect.
 * - Sets `data-theme="<theme>"` and custom `--active-font` property on `<html>`.
 * - Persists theme, font, and background preferences to localStorage.
 * - Resolves auto-synced 'theme' options for font and background.
 * - Controls `isLevelingUp` temporary celebratory animation state.
 */
export default function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>('light');
  const [font, setFontState] = useState<FontId>('theme');
  const [background, setBackgroundState] = useState<BackgroundId>('theme');
  const [isLevelingUp, setIsLevelingUp] = useState<boolean>(false);
  const [levelUpTick, setLevelUpTick] = useState<number>(0);
  const [streakIntensity, setStreakIntensity] = useState<number>(0);
  const [streakBreakTick, setStreakBreakTick] = useState<number>(0);
  const [isFontSweeping, setIsFontSweeping] = useState<boolean>(false);
  const [fontSweepTick, setFontSweepTick] = useState<number>(0);
  const levelUpTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fontSweepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasHydratedRef = useRef<boolean>(false);
  const prevFontFamilyRef = useRef<string>('');

  // Compute resolved font and background
  const { fontId: effectiveFont, fontFamily: effectiveFontFamily } = useMemo(
    () => resolveEffectiveFont(theme, font),
    [theme, font]
  );

  const effectiveBackground = useMemo(
    () => resolveEffectiveBackground(theme, background),
    [theme, background]
  );

  // Apply theme attributes to documentElement
  const applyVisuals = useCallback(
    (t: Theme, resolvedFamily: string, effFont: FontId, effBg: BackgroundId) => {
      if (typeof document === 'undefined') return;
      const root = document.documentElement;
      root.setAttribute('data-theme', t);
      root.setAttribute('data-font', effFont);
      root.setAttribute('data-bg', effBg);
      if (resolvedFamily) {
        root.style.setProperty('--active-font', resolvedFamily);
      } else {
        root.style.removeProperty('--active-font');
      }
    },
    []
  );

  // Load the Google Fonts stylesheet for the active font only, on demand.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const query = FONT_LOAD_QUERIES[effectiveFont];
    if (!query || loadedFontQueries.has(query)) return;
    loadedFontQueries.add(query);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${query}&display=swap`;
    link.setAttribute('data-font-load', query);
    document.head.appendChild(link);
  }, [effectiveFont]);

  useEffect(() => {
    // Read stored preferences from localStorage
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY) as Theme | null;
    const initialTheme: Theme =
      storedTheme && (THEMES as string[]).includes(storedTheme) ? storedTheme : 'light';

    const validFontIds = FONT_CONFIGS.map((f) => f.id as string);
    const storedFont = localStorage.getItem(FONT_STORAGE_KEY) as FontId | null;
    const initialFont: FontId =
      storedFont && validFontIds.includes(storedFont) ? storedFont : 'theme';

    const validBgIds = BACKGROUND_CONFIGS.map((b) => b.id as string);
    const storedBg = localStorage.getItem(BG_STORAGE_KEY) as BackgroundId | null;
    const initialBg: BackgroundId =
      storedBg && validBgIds.includes(storedBg) ? storedBg : 'theme';

    const { fontId: resolvedFontId, fontFamily: resolvedFamily } = resolveEffectiveFont(
      initialTheme,
      initialFont
    );
    const resolvedBg = resolveEffectiveBackground(initialTheme, initialBg);

    applyVisuals(initialTheme, resolvedFamily, resolvedFontId, resolvedBg);
    prevFontFamilyRef.current = resolvedFamily;
    hasHydratedRef.current = true;
    setThemeState(initialTheme);
    setFontState(initialFont);
    setBackgroundState(initialBg);
  }, [applyVisuals]);

  // Sync DOM whenever theme, effectiveFont, or effectiveBackground change
  useEffect(() => {
    const prevFamily = prevFontFamilyRef.current;
    applyVisuals(theme, effectiveFontFamily, effectiveFont, effectiveBackground);

    if (!hasHydratedRef.current) {
      return;
    }

    if (prevFamily && prevFamily !== effectiveFontFamily) {
      const root = document.documentElement;
      const isClassic = root.getAttribute('data-classic') === 'true';
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!isClassic && !prefersReducedMotion) {
        root.style.setProperty('--prev-font', prevFamily);
        setFontSweepTick((c) => c + 1);
        setIsFontSweeping(true);

        if (fontSweepTimerRef.current) {
          clearTimeout(fontSweepTimerRef.current);
        }
        fontSweepTimerRef.current = setTimeout(() => {
          fontSweepTimerRef.current = null;
          setIsFontSweeping(false);
          document.documentElement.style.removeProperty('--prev-font');
        }, 1250);
      }
    }

    prevFontFamilyRef.current = effectiveFontFamily;
  }, [theme, effectiveFontFamily, effectiveFont, effectiveBackground, applyVisuals]);

  function setTheme(t: Theme) {
    setThemeState(t);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, t);
    } catch {
      // ignore storage errors
    }
  }

  function setFont(f: FontId) {
    setFontState(f);
    try {
      localStorage.setItem(FONT_STORAGE_KEY, f);
    } catch {
      // ignore storage errors
    }
  }

  function setBackground(b: BackgroundId) {
    setBackgroundState(b);
    try {
      localStorage.setItem(BG_STORAGE_KEY, b);
    } catch {
      // ignore storage errors
    }
  }

  const triggerLevelUpAnimation = useCallback(() => {
    setLevelUpTick((c) => c + 1);
    setIsLevelingUp(true);
    if (levelUpTimerRef.current) {
      clearTimeout(levelUpTimerRef.current);
    }
    levelUpTimerRef.current = setTimeout(() => {
      levelUpTimerRef.current = null;
      setIsLevelingUp(false);
    }, 4200);
  }, []);

  const triggerStreakBreak = useCallback(() => {
    setStreakBreakTick((c) => c + 1);
  }, []);

  useEffect(() => {
    return () => {
      if (fontSweepTimerRef.current) {
        clearTimeout(fontSweepTimerRef.current);
      }
      if (levelUpTimerRef.current) {
        clearTimeout(levelUpTimerRef.current);
      }
    };
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        font,
        setFont,
        background,
        setBackground,
        effectiveFont,
        effectiveBackground,
        isLevelingUp,
        levelUpTick,
        triggerLevelUpAnimation,
        streakIntensity,
        setStreakIntensity,
        streakBreakTick,
        triggerStreakBreak,
        isFontSweeping,
        fontSweepTick,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
