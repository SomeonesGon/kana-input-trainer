import { useState, useEffect, useRef } from 'react';

/**
 * Storage key used to persist user SRS training progress in localStorage.
 */
export const AUTOSAVE_STORAGE_KEY = 'kana_input_trainer_save_v1';

export type AutosaveStatus = 'idle' | 'saving' | 'saved' | 'error';

/** Time to wait after the last state change before writing to localStorage. */
const AUTOSAVE_DEBOUNCE_MS = 400;

interface UseAutosaveOptions<T> {
  /** Current state to persist */
  state: T;
  /** Callback invoked on initial client mount when saved data is retrieved from localStorage */
  onLoad: (loadedState: T) => void;
  /** Optional custom storage key */
  storageKey?: string;
}

/**
 * Custom hook to automatically persist user progress to the browser's localStorage.
 *
 * How it works on Vercel / Next.js:
 * 1. Client-Side Safe (No Hydration Mismatch):
 *    During Next.js server-side rendering or static generation on Vercel, localStorage does not exist.
 *    This hook waits until the component mounts in the user's browser (client-side) before attempting
 *    to read or write storage.
 *
 * 2. Safe Initial Hydration:
 *    An `isHydratedRef` flag ensures that the initial default state never overwrites an existing
 *    saved game before the save file can be read and restored.
 *
 * 3. Debounced State Synchronization:
 *    Every time the user answers a question or changes a category switch, `state` changes.
 *    The write is debounced, then the state is serialized to localStorage. Pending writes
 *    flush on page hide and on unmount so progress is not lost.
 */
export function useAutosave<T>({
  state,
  onLoad,
  storageKey = AUTOSAVE_STORAGE_KEY,
}: UseAutosaveOptions<T>) {
  const [autosaveStatus, setAutosaveStatus] = useState<AutosaveStatus>('idle');
  const [lastSavedTimestamp, setLastSavedTimestamp] = useState<number | null>(null);

  // Guards against saving before initial load from localStorage completes
  const isHydratedRef = useRef(false);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingStateRef = useRef<T | null>(null);

  // 1. Initial Mount: Load saved progress from browser localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const savedRaw = localStorage.getItem(storageKey);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw) as T;
        console.log('[Autosave] Loaded previous progress from localStorage');
        onLoad(parsed);
      }
    } catch (err) {
      console.warn('[Autosave] Could not load saved progress from localStorage:', err);
    } finally {
      // Mark initial load complete so subsequent state changes can be safely saved
      isHydratedRef.current = true;
      setAutosaveStatus('saved');
      setLastSavedTimestamp(Date.now());
    }
  }, [storageKey]);

  // 2. State Change: schedule a debounced write to localStorage
  useEffect(() => {
    // Skip saving until the initial restore from localStorage has occurred
    if (!isHydratedRef.current || typeof window === 'undefined') return;

    pendingStateRef.current = state;
    setAutosaveStatus('saving');

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      const pending = pendingStateRef.current;
      if (pending === null) return;
      pendingStateRef.current = null;

      try {
        localStorage.setItem(storageKey, JSON.stringify(pending));
        setAutosaveStatus('saved');
        setLastSavedTimestamp(Date.now());

        // Return to 'idle' after 3 seconds of inactivity
        if (idleTimerRef.current) {
          clearTimeout(idleTimerRef.current);
        }
        idleTimerRef.current = setTimeout(() => {
          idleTimerRef.current = null;
          setAutosaveStatus('idle');
        }, 3000);
      } catch (err) {
        console.error('[Autosave] Failed to persist state to localStorage:', err);
        setAutosaveStatus('error');
      }
    }, AUTOSAVE_DEBOUNCE_MS);
  }, [state, storageKey]);

  // 3. Flush a pending write when the page is hidden, closed, or the hook unmounts
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const flushPending = () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      const pending = pendingStateRef.current;
      if (pending === null) return;
      pendingStateRef.current = null;

      try {
        localStorage.setItem(storageKey, JSON.stringify(pending));
      } catch (err) {
        console.error('[Autosave] Failed to persist state to localStorage:', err);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushPending();
      }
    };

    window.addEventListener('pagehide', flushPending);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', flushPending);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      flushPending();
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
    };
  }, [storageKey]);

  return {
    autosaveStatus,
    lastSavedTimestamp,
  };
}
