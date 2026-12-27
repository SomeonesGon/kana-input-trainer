import React from 'react';
import { PROMPT_MODE_CONFIGS, isPromptModeUnlocked } from '@/constants/kanas';
import { PromptMode } from '@/types/kana';
import SweepText from '@/components/SweepText';

interface KanaModeSwitchesProps {
  /** Currently selected prompt mode */
  promptMode: PromptMode;
  /** Current player level, used to gate locked modes */
  userLevel: number;
  /** Callback invoked when the user selects an unlocked mode */
  onSelect: (mode: PromptMode) => void;
}

/**
 * Prompt mode panel displayed under the Categories switches.
 * Modes are mutually exclusive (radio buttons):
 * - Single: one character per answer (default)
 * - Short Strings: 2-5 characters per answer (unlocks at level 10)
 * - Long Strings: 6-10 characters per answer (unlocks at level 15)
 */
export default function KanaModeSwitches({
  promptMode,
  userLevel,
  onSelect,
}: KanaModeSwitchesProps) {
  const activeMode = PROMPT_MODE_CONFIGS.find((m) => m.id === promptMode);
  // Locked modes stay hidden until their level is reached
  const visibleModes = PROMPT_MODE_CONFIGS.filter((mode) =>
    isPromptModeUnlocked(mode.id, userLevel)
  );

  return (
    <div className="kana-mode-switches p-3 border rounded-3 bg-light shadow-sm">
      <div className="kana-mode-heading d-flex align-items-center justify-content-between border-bottom pb-2 mb-2">
        <span className="text-secondary small fw-bold text-uppercase" style={{ letterSpacing: '0.04em' }}>
          <SweepText>Modes</SweepText>
        </span>
        <span className="badge text-bg-light border text-muted" style={{ fontSize: '0.75rem' }}>
          <SweepText>{activeMode?.label ?? 'Single'}</SweepText>
        </span>
      </div>

      <div className="kana-mode-options d-flex flex-column gap-1" role="radiogroup" aria-label="Prompt modes">
        {visibleModes.map((mode) => {
          const checked = promptMode === mode.id;
          const inputId = `prompt-mode-${mode.id}`;

          return (
            <label
              key={mode.id}
              htmlFor={inputId}
              className="kana-mode-option d-flex align-items-start gap-2 mb-0 py-1 user-select-none"
              title={mode.description}
              style={{ cursor: 'pointer' }}
            >
              <input
                className="form-check-input mt-1 flex-shrink-0"
                type="radio"
                name="prompt-mode"
                id={inputId}
                checked={checked}
                onChange={() => onSelect(mode.id)}
                style={{ cursor: 'pointer' }}
              />
              <span className="d-flex flex-column">
                <span className="small fw-medium text-dark">
                  <SweepText>{mode.label}</SweepText>
                </span>
                <span className="text-muted" style={{ fontSize: '0.7rem' }}>
                  <SweepText>{mode.description}</SweepText>
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
