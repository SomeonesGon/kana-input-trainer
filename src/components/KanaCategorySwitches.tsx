import React from 'react';
import {
  DEFAULT_ENABLED_CATEGORIES,
  KANA_CATEGORY_GROUPS,
  NOT_RECOMMENDED_CATEGORIES,
  NOT_RECOMMENDED_TOOLTIP,
  getKanaCategoriesForMode,
} from '@/constants/kanas';
import { InputMode, KanaCategoryId } from '@/types/kana';
import SweepText from '@/components/SweepText';

interface KanaCategorySwitchesProps {
  /** Map of category IDs to their boolean enabled states */
  enabledCategories: Record<KanaCategoryId, boolean>;
  /** Callback invoked when user toggles a category switch */
  onToggle: (category: KanaCategoryId) => void;
  /** Callback invoked when user toggles an entire category group switch */
  onToggleGroup?: (categories: KanaCategoryId[]) => void;
  /** Active keyboard input mode ('kana' JIS or '12-key' flick) */
  inputMode?: InputMode;
  /** Whether the category list is collapsed */
  isCollapsed?: boolean;
  /** Toggle category list visibility */
  onToggleCollapsed?: () => void;
}

/**
 * Vertical category switch panel displayed on the right side of the trainer.
 * Organizes character switches into three subdividers (Kana Keyboard, Katakana Extras, Romaji),
 * each with a whole-group toggle and individual category switches.
 */
export default function KanaCategorySwitches({
  enabledCategories,
  onToggle,
  onToggleGroup,
  inputMode = 'kana',
  isCollapsed = false,
  onToggleCollapsed,
}: KanaCategorySwitchesProps) {
  const categories = getKanaCategoriesForMode(inputMode);
  const categoryMap = new Map(categories.map((cat) => [cat.id, cat]));
  const isCatEnabled = (id: KanaCategoryId): boolean =>
    enabledCategories[id] ?? DEFAULT_ENABLED_CATEGORIES[id] ?? false;

  // Count how many categories are currently active
  const enabledCount = categories.filter((c) => isCatEnabled(c.id)).length;

  return (
    <div className="kana-category-switches p-3 border rounded-3 bg-light shadow-sm">
      <div
        className="kana-category-heading d-flex align-items-center justify-content-between border-bottom pb-2 mb-3"
        role="button"
        tabIndex={0}
        aria-expanded={!isCollapsed}
        aria-controls="kana-category-options"
        aria-label={`${isCollapsed ? 'Expand' : 'Collapse'} categories`}
        onClick={onToggleCollapsed}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onToggleCollapsed?.();
          }
        }}
      >
        <span className="text-secondary small fw-bold text-uppercase" style={{ letterSpacing: '0.04em' }}>
          <SweepText>Categories</SweepText>
        </span>
        <span className="d-flex align-items-center gap-2">
          <span className="badge text-bg-light border text-muted" style={{ fontSize: '0.75rem' }}>
            <SweepText>{`${enabledCount} of ${categories.length} active`}</SweepText>
          </span>
          <span className="kana-category-chevron" aria-hidden="true">{isCollapsed ? '▸' : '▾'}</span>
        </span>
      </div>

      <div
        id="kana-category-options"
        className="kana-category-options d-flex flex-column gap-3"
        hidden={isCollapsed}
      >
        {KANA_CATEGORY_GROUPS.map((group, groupIndex) => {
          const groupCats = group.categoryIds
            .map((id) => categoryMap.get(id))
            .filter((cat): cat is NonNullable<typeof cat> => Boolean(cat));
          if (groupCats.length === 0) return null;

          const groupIds = groupCats.map((c) => c.id);
          const groupIdSet = new Set(groupIds);
          const groupAllEnabled = groupCats.every((c) => isCatEnabled(c.id));
          const otherEnabledCount = categories.filter(
            (c) => !groupIdSet.has(c.id) && isCatEnabled(c.id)
          ).length;
          const isGroupLocked = groupAllEnabled && otherEnabledCount === 0;

          return (
            <div
              key={group.id}
              className={groupIndex > 0 ? 'pt-2 border-top' : undefined}
            >
              {/* Group subdivider header with whole-group toggle */}
              <div className="form-check form-switch d-flex align-items-center justify-content-between ps-0 mb-1">
                <label
                  className="form-check-label text-secondary fw-bold text-uppercase mb-0 user-select-none"
                  htmlFor={`category-group-switch-${group.id}`}
                  style={{
                    fontSize: '0.7rem',
                    letterSpacing: '0.05em',
                    cursor: isGroupLocked ? 'not-allowed' : 'pointer',
                  }}
                >
                  <SweepText>{group.label}</SweepText>
                  {group.notRecommended && (
                    <span
                      className="kana-not-recommended"
                      title={NOT_RECOMMENDED_TOOLTIP}
                      role="img"
                      aria-label={NOT_RECOMMENDED_TOOLTIP}
                    >
                      ⚠
                    </span>
                  )}
                </label>
                <input
                  className="form-check-input ms-2"
                  type="checkbox"
                  role="switch"
                  id={`category-group-switch-${group.id}`}
                  checked={groupAllEnabled}
                  disabled={isGroupLocked}
                  onChange={() => onToggleGroup?.(groupIds)}
                  title={
                    isGroupLocked
                      ? 'At least one category must remain active'
                      : `${groupAllEnabled ? 'Disable' : 'Enable'} all ${group.label} categories`
                  }
                  style={{ cursor: isGroupLocked ? 'not-allowed' : 'pointer' }}
                />
              </div>

              <div className="kana-category-group-items d-flex flex-column gap-1">
                {groupCats.map((cat) => {
                  const isEnabled = isCatEnabled(cat.id);
                  const charCount = cat.count ?? cat.characters.length;
                  // Prevent turning off the last remaining active category
                  const isOnlyActive = isEnabled && enabledCount <= 1;

                  return (
                    <div
                      key={cat.id}
                      className="form-check form-switch d-flex align-items-center justify-content-between ps-0 py-1"
                      title={`${cat.label} (${charCount} characters: ${cat.sample})`}
                    >
                      <label
                        className={`form-check-label small user-select-none mb-0 ${isOnlyActive ? 'text-muted' : ''}`}
                        htmlFor={`category-switch-${cat.id}`}
                        style={{ cursor: isOnlyActive ? 'not-allowed' : 'pointer' }}
                      >
                        <span className="fw-medium text-dark"><SweepText>{cat.label}</SweepText></span>{' '}
                        {NOT_RECOMMENDED_CATEGORIES.includes(cat.id) && (
                          <span
                            className="kana-not-recommended"
                            title={NOT_RECOMMENDED_TOOLTIP}
                            role="img"
                            aria-label={NOT_RECOMMENDED_TOOLTIP}
                          >
                            ⚠
                          </span>
                        )}{' '}
                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                          <SweepText>{`(${charCount})`}</SweepText>
                        </span>
                      </label>
                      <input
                        className="form-check-input ms-2"
                        type="checkbox"
                        role="switch"
                        id={`category-switch-${cat.id}`}
                        checked={isEnabled}
                        disabled={isOnlyActive}
                        onChange={() => onToggle(cat.id)}
                        style={{ cursor: isOnlyActive ? 'not-allowed' : 'pointer' }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
