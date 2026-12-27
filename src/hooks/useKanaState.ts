import { useReducer, useMemo, Dispatch } from 'react';
import { KanaState, KanaAction, KanaCategoryId } from '@/types/kana';
import { LOOKAHEAD, initialState } from '@/constants/kanas';
import { repositionKana, getActiveQueue, migrateLoadedState } from '@/utils/srs';

// Re-export types and constants so existing consumers can import from either location
export { LOOKAHEAD };
export type { KanaState, KanaAction, KanaCategoryId };

/**
 * Custom hook managing the Kana training session and SRS algorithm.
 *
 * Provides:
 * - `state`: current queue, Leitner stages, due steps, mistakes, answer count, categories, and settings.
 * - `dispatch`: action dispatcher for 'correct', 'wrong', 'loadState', 'toggleCategory', 'setCategories', 'updateSettings'.
 * - `lookahead`: count of upcoming items displayed to the user.
 * - `activeQueue`: characters currently enabled for the quiz, derived from master queue and category switches.
 *
 * @returns [state, dispatch, LOOKAHEAD, activeQueue]
 */
export default function useKanaState(): [KanaState, Dispatch<KanaAction>, number, string[]] {
  const reducer = (state: KanaState, action: KanaAction): KanaState => {
    const inputMode = state.settings?.inputMode ?? 'kana';
    // Current active prompt is the first character in the enabled category queue
    const activeQueue = getActiveQueue(state.queue, state.enabledCategories, inputMode);
    const prompt = activeQueue[0];

    switch (action.type) {
      case 'correct': {
        if (!prompt) {
          return state;
        }
        const mode = action.mode ?? 'single';
        const prevAnsweredByMode = state.answeredByMode ?? { single: 0, short: 0, long: 0 };
        const prevCoveredByMode = state.coveredByMode ?? { single: [], short: [], long: [] };
        const prevCovered = prevCoveredByMode[mode] ?? [];

        // Reschedule the answered character using the Leitner-interval spaced repetition algorithm
        const {
          queue: newQueue,
          stages: newStages,
          dueSteps: newDueSteps,
          mistakes: newMistakes,
          hasLapsed: newHasLapsed,
          ease: newEase,
          priority: newPriority,
        } = repositionKana({
          queue: state.queue,
          stages: state.stages,
          dueSteps: state.dueSteps,
          mistakes: state.mistakes,
          hasLapsed: state.hasLapsed,
          charsAnswered: state.charsAnswered,
          enabledCategories: state.enabledCategories,
          inputMode,
          ease: state.ease,
          priority: state.priority,
        });

        const newState: KanaState = {
          ...state,
          queue: newQueue,
          stages: newStages,
          dueSteps: newDueSteps,
          mistakes: newMistakes,
          hasLapsed: newHasLapsed,
          ease: newEase,
          priority: newPriority,
          charsAnswered: state.charsAnswered + 1,
          streak: (state.streak ?? 0) + 1,
          highestStreak: Math.max(state.highestStreak ?? 0, (state.streak ?? 0) + 1),
          answeredByMode: {
            ...prevAnsweredByMode,
            [mode]: (prevAnsweredByMode[mode] ?? 0) + 1,
          },
          coveredByMode: {
            ...prevCoveredByMode,
            [mode]: prevCovered.includes(prompt) ? prevCovered : [...prevCovered, prompt],
          },
        };
        return newState;
      }

      case 'wrong': {
        const targetChar = action.char ?? prompt;
        if (!targetChar) {
          return state;
        }

        // On mistake: flag active attempt as lapsed, record mistake count, and reset streak
        const newMistakes = {
          ...state.mistakes,
          [targetChar]: (state.mistakes[targetChar] ?? 0) + 1,
        };

        const newState: KanaState = {
          ...state,
          mistakes: newMistakes,
          hasLapsed: true,
          streak: 0,
        };
        return newState;
      }

      case 'correctPrompt': {
        const promptChars = action.chars.filter((c) => typeof c === 'string' && c.length > 0);
        if (promptChars.length === 0) {
          return state;
        }

        // Promote each character of the completed string in order using the same
        // Leitner scheduler used by single-character answers.
        let queue = state.queue;
        let stages = state.stages;
        let dueSteps = state.dueSteps;
        let mistakes = state.mistakes;
        let ease = state.ease;
        let priority = state.priority;
        let charsAnswered = state.charsAnswered;
        const lapsed = Boolean(action.lapsed);

        for (const char of promptChars) {
          if (!queue.includes(char)) continue;
          const orderedQueue = [char, ...queue.filter((c) => c !== char)];
          const result = repositionKana({
            queue: orderedQueue,
            stages,
            dueSteps,
            mistakes,
            hasLapsed: lapsed,
            charsAnswered,
            enabledCategories: state.enabledCategories,
            inputMode,
            ease,
            priority,
          });
          queue = result.queue;
          stages = result.stages;
          dueSteps = result.dueSteps;
          mistakes = result.mistakes;
          ease = result.ease;
          priority = result.priority;
          charsAnswered += 1;
        }

        const answeredCount = charsAnswered - state.charsAnswered;
        if (answeredCount === 0) {
          return state;
        }

        const nextStreak = (state.streak ?? 0) + answeredCount;
        const mode = action.mode ?? 'single';
        const prevAnsweredByMode = state.answeredByMode ?? { single: 0, short: 0, long: 0 };
        const prevCoveredByMode = state.coveredByMode ?? { single: [], short: [], long: [] };
        const coveredSet = new Set(prevCoveredByMode[mode] ?? []);
        for (const char of promptChars) {
          if (queue.includes(char)) coveredSet.add(char);
        }
        return {
          ...state,
          queue,
          stages,
          dueSteps,
          mistakes,
          hasLapsed: false,
          ease,
          priority,
          charsAnswered,
          streak: nextStreak,
          highestStreak: Math.max(state.highestStreak ?? 0, nextStreak),
          answeredByMode: {
            ...prevAnsweredByMode,
            [mode]: (prevAnsweredByMode[mode] ?? 0) + answeredCount,
          },
          coveredByMode: {
            ...prevCoveredByMode,
            [mode]: Array.from(coveredSet),
          },
        };
      }

      case 'toggleCategory': {
        const current = state.enabledCategories[action.category];
        const enabledCount = Object.values(state.enabledCategories).filter(Boolean).length;

        // Prevent disabling the last remaining active category
        if (current && enabledCount <= 1) {
          return state;
        }

        const newEnabledCategories = {
          ...state.enabledCategories,
          [action.category]: !current,
        };

        return {
          ...state,
          enabledCategories: newEnabledCategories,
        };
      }

      case 'toggleCategoryGroup': {
        const groupSet = new Set(action.categories);
        const allEnabled = action.categories.every((id) => Boolean(state.enabledCategories[id]));
        const nextValue = !allEnabled;

        if (!nextValue) {
          const remainingEnabled = Object.entries(state.enabledCategories).some(
            ([id, enabled]) => enabled && !groupSet.has(id as KanaCategoryId)
          );
          if (!remainingEnabled) {
            return state;
          }
        }

        const newEnabledCategories = { ...state.enabledCategories };
        for (const id of action.categories) {
          newEnabledCategories[id] = nextValue;
        }

        return {
          ...state,
          enabledCategories: newEnabledCategories,
        };
      }

      case 'setCategories': {
        return {
          ...state,
          enabledCategories: action.categories,
        };
      }

      case 'updateSettings': {
        return {
          ...state,
          settings: {
            ...state.settings,
            ...action.settings,
          },
        };
      }

      case 'resetProgress': {
        return {
          ...initialState,
          enabledCategories: state.enabledCategories,
          settings: {
            ...initialState.settings,
            ...state.settings,
          },
        };
      }

      case 'setStreak': {
        const nextStreak = Number.isFinite(action.streak) ? Math.max(0, Math.floor(action.streak)) : 0;
        return {
          ...state,
          streak: nextStreak,
          highestStreak: Math.max(state.highestStreak ?? 0, nextStreak),
        };
      }

      case 'loadState': {
        // Robust backward-compatible migration of legacy or current save states
        const migrated = migrateLoadedState(action.state);
        return {
          ...migrated,
          settings: {
            ...state.settings,
            ...(migrated.settings ?? {}),
            inputMode: migrated.settings?.inputMode ?? state.settings?.inputMode,
          },
        };
      }

      default:
        console.warn('Unrecognized action type:', (action as any).type);
        return state;
    }
  };

  const [state, dispatch] = useReducer(reducer, initialState);

  const inputMode = state.settings?.inputMode ?? 'kana';

  // Memoize activeQueue so components can consume the filtered queue efficiently
  const activeQueue = useMemo(
    () => getActiveQueue(state.queue, state.enabledCategories, inputMode),
    [state.queue, state.enabledCategories, inputMode]
  );

  return [state, dispatch, LOOKAHEAD, activeQueue];
}
