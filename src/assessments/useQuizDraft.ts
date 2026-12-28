import { useCallback, useEffect, useState } from 'react';
import type { AssessmentKey } from './catalog';

export interface StoredQuizDraft<T> {
  answers: T[];
  currentIndex: number;
  updatedAt: number;
}

const DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function storageKey(testKey: AssessmentKey, userId?: string): string {
  return `panah:quiz-draft:v1:${testKey}:${userId || 'guest'}`;
}

/**
 * Lightweight localStorage draft persistence for longer assessments so clients
 * can pause and resume without losing answers or feeling rushed.
 */
export function useQuizDraft<T>(
  testKey: AssessmentKey,
  userId: string | undefined,
  expectedLength: number,
  enabled: boolean,
) {
  const [savedDraft, setSavedDraft] = useState<StoredQuizDraft<T> | null>(null);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      setSavedDraft(null);
      return;
    }
    try {
      const raw = window.localStorage.getItem(storageKey(testKey, userId));
      if (!raw) {
        setSavedDraft(null);
        return;
      }
      const parsed = JSON.parse(raw) as StoredQuizDraft<T>;
      if (
        !parsed ||
        !Array.isArray(parsed.answers) ||
        parsed.answers.length !== expectedLength ||
        Date.now() - (parsed.updatedAt || 0) > DRAFT_TTL_MS
      ) {
        window.localStorage.removeItem(storageKey(testKey, userId));
        setSavedDraft(null);
        return;
      }
      const answeredCount = parsed.answers.filter((a) => a !== null && a !== undefined).length;
      if (answeredCount > 0 && answeredCount < expectedLength) {
        setSavedDraft(parsed);
      } else {
        setSavedDraft(null);
      }
    } catch {
      setSavedDraft(null);
    }
  }, [testKey, userId, expectedLength, enabled]);

  const persistDraft = useCallback(
    (answers: T[], currentIndex: number) => {
      if (!enabled || typeof window === 'undefined') return;
      const answeredCount = answers.filter((a) => a !== null && a !== undefined).length;
      if (answeredCount === 0) return;
      try {
        const payload: StoredQuizDraft<T> = {
          answers,
          currentIndex,
          updatedAt: Date.now(),
        };
        window.localStorage.setItem(storageKey(testKey, userId), JSON.stringify(payload));
      } catch {
        // ignore quota/private mode errors
      }
    },
    [testKey, userId, enabled],
  );

  const clearDraft = useCallback(() => {
    setSavedDraft(null);
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(storageKey(testKey, userId));
    } catch {
      // ignore
    }
  }, [testKey, userId]);

  return { savedDraft, persistDraft, clearDraft };
}
