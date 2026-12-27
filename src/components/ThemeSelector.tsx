import React from 'react';
import SweepText from '@/components/SweepText';
import {
  useTheme,
  THEME_CONFIGS,
  FONT_CONFIGS,
  BACKGROUND_CONFIGS,
  Theme,
  FontId,
  BackgroundId,
  isThemeUnlocked,
  isAppearanceUnlocked,
  SecretUnlockState,
} from '@/hooks/useTheme';

interface SelectorProps {
  userLevel?: number;
  highestStreak?: number;
  /** Secret theme unlock flags (Koi Pond, Bad Joke) */
  secretUnlocks?: SecretUnlockState;
}

/**
 * Color Theme Selector Dropdown
 */
export default function ThemeSelector({
  userLevel = 1,
  highestStreak = 0,
  secretUnlocks,
}: SelectorProps) {
  const { theme, setTheme } = useTheme();

  return (
    <select
      className="form-select form-select-sm"
      value={theme}
      onChange={(e) => setTheme(e.target.value as Theme)}
      aria-label="Color theme selector"
    >
      {THEME_CONFIGS.filter((cfg) =>
        isThemeUnlocked(cfg, userLevel, highestStreak, secretUnlocks)
      ).map((cfg) => (
        <option key={cfg.id} value={cfg.id}>
          {cfg.label}
        </option>
      ))}
    </select>
  );
}

/**
 * Font Style Selector Dropdown
 */
export function FontSelector({
  userLevel = 1,
  highestStreak = 0,
  secretUnlocks,
}: SelectorProps) {
  const { font, setFont, effectiveFont } = useTheme();

  // Find effective font label for auto mode hint
  const effConfig = FONT_CONFIGS.find((f) => f.id === effectiveFont);

  return (
    <select
      className="form-select form-select-sm"
      value={font}
      onChange={(e) => setFont(e.target.value as FontId)}
      aria-label="Font reward selector"
    >
      {FONT_CONFIGS.filter(
        (cfg) =>
          cfg.id === 'theme' || isAppearanceUnlocked(cfg, userLevel, highestStreak, secretUnlocks)
      ).map((cfg) => (
        <option key={cfg.id} value={cfg.id}>
          {cfg.id === 'theme' ? `Theme Default (${effConfig?.label ?? 'Auto'})` : cfg.label}
        </option>
      ))}
    </select>
  );
}

/**
 * Background Particle Effect Selector Dropdown
 */
export function BackgroundSelector({
  userLevel = 1,
  highestStreak = 0,
  secretUnlocks,
}: SelectorProps) {
  const { background, setBackground, effectiveBackground } = useTheme();

  // Find effective background label for auto mode hint
  const effBgConfig = BACKGROUND_CONFIGS.find((b) => b.id === effectiveBackground);

  return (
    <select
      className="form-select form-select-sm"
      value={background}
      onChange={(e) => setBackground(e.target.value as BackgroundId)}
      aria-label="Background effect selector"
    >
      {BACKGROUND_CONFIGS.filter(
        (cfg) =>
          cfg.id === 'theme' || isAppearanceUnlocked(cfg, userLevel, highestStreak, secretUnlocks)
      ).map((cfg) => (
        <option key={cfg.id} value={cfg.id}>
          {cfg.id === 'theme' ? `Theme Default (${effBgConfig?.label ?? 'Auto'})` : cfg.label}
        </option>
      ))}
    </select>
  );
}

/**
 * Comprehensive Appearance & Rewards Customizer.
 * Provides controls for Color Theme, Font Style, and Background Effect with live combination preview.
 */
export function AppearanceCustomizer({
  userLevel = 1,
  highestStreak = 0,
  secretUnlocks,
}: SelectorProps) {
  const { theme, font, background, effectiveFont, effectiveBackground } = useTheme();

  const themeObj = THEME_CONFIGS.find((t) => t.id === theme);
  const fontObj = FONT_CONFIGS.find((f) => f.id === effectiveFont);
  const bgObj = BACKGROUND_CONFIGS.find((b) => b.id === effectiveBackground);

  return (
    <div className="d-flex flex-column gap-3">
      {/* 1. Color Palette Theme */}
      <div>
        <div className="d-flex align-items-center justify-content-between mb-1">
          <label className="form-label small fw-semibold text-secondary mb-0">
            <SweepText>Color Palette Theme</SweepText>
          </label>
          <span className="badge text-bg-light border small" style={{ fontSize: '0.7rem' }}>
            <SweepText>{themeObj?.label ?? ''}</SweepText>
          </span>
        </div>
        <ThemeSelector
          userLevel={userLevel}
          highestStreak={highestStreak}
          secretUnlocks={secretUnlocks}
        />
        <small className="text-muted d-block mt-1" style={{ fontSize: '0.76rem' }}>
          <SweepText>{themeObj?.description ?? ''}</SweepText>
        </small>
      </div>

      {/* 2. Font Style Reward */}
      <div>
        <div className="d-flex align-items-center justify-content-between mb-1">
          <label className="form-label small fw-semibold text-secondary mb-0">
            <SweepText>Font Style Reward</SweepText>
          </label>
          <span className="badge text-bg-light border small" style={{ fontSize: '0.7rem' }}>
            <SweepText>{`${font === 'theme' ? 'Auto: ' : ''}${fontObj?.label ?? ''}`}</SweepText>
          </span>
        </div>
        <FontSelector
          userLevel={userLevel}
          highestStreak={highestStreak}
          secretUnlocks={secretUnlocks}
        />
        <small className="text-muted d-block mt-1" style={{ fontSize: '0.76rem' }}>
          <SweepText>
            {font === 'theme'
              ? `Syncs with ${themeObj?.label}: ${fontObj?.description}`
              : (fontObj?.description ?? '')}
          </SweepText>
        </small>
      </div>

      {/* 3. Background Ambience Effect */}
      <div>
        <div className="d-flex align-items-center justify-content-between mb-1">
          <label className="form-label small fw-semibold text-secondary mb-0">
            <SweepText>Background Effect Reward</SweepText>
          </label>
          <span className="badge text-bg-light border small" style={{ fontSize: '0.7rem' }}>
            <SweepText>{`${background === 'theme' ? 'Auto: ' : ''}${bgObj?.label ?? ''}`}</SweepText>
          </span>
        </div>
        <BackgroundSelector
          userLevel={userLevel}
          highestStreak={highestStreak}
          secretUnlocks={secretUnlocks}
        />
        <small className="text-muted d-block mt-1" style={{ fontSize: '0.76rem' }}>
          <SweepText>
            {background === 'theme'
              ? `Syncs with ${themeObj?.label}: ${bgObj?.description}`
              : (bgObj?.description ?? '')}
          </SweepText>
        </small>
      </div>

      {/* Visual Preset Summary Chip */}
      <div
        className="p-2 rounded border"
        style={{
          backgroundColor: 'var(--bg-card-past)',
          borderColor: 'var(--border-past)',
          fontSize: '0.76rem',
        }}
      >
        <span className="fw-semibold"><SweepText>Active: </SweepText></span>
        <span><SweepText>{themeObj?.label ?? ''}</SweepText></span>
        <span className="mx-1 opacity-50">/</span>
        <span><SweepText>{fontObj?.label ?? ''}</SweepText></span>
        <span className="mx-1 opacity-50">/</span>
        <span><SweepText>{bgObj?.label ?? ''}</SweepText></span>
      </div>
    </div>
  );
}
