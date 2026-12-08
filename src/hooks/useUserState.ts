import { useEffect, useState, useCallback } from 'react';
import type {
  EssayDraft,
  FlashcardProgress,
  OptionKey,
  SimuladoRecord,
  Subject,
  UserState,
} from '../types';

const STORAGE_KEY = 'fatec_definitivo_state_v1';

const DEFAULT_STATE: UserState = {
  selectedCourseId: 'ia',
  customPeso2: ['Matemática', 'Raciocínio Lógico'],
  darkMode: false,
  attempts: {},
  wrongBookIds: [],
  bookmarkedIds: [],
  simuladoHistory: [],
  completedPlanTasks: [],
  readGuideSections: [],
  flashcards: {},
  essayDrafts: {},
  dailyStreak: { lastDate: '', count: 0 },
};

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function updateStreak(prev: UserState['dailyStreak']): UserState['dailyStreak'] {
  const today = todayISO();
  if (prev.lastDate === today) return prev;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yISO = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(yesterday.getDate()).padStart(2, '0')}`;
  if (prev.lastDate === yISO) {
    return { lastDate: today, count: prev.count + 1 };
  }
  return { lastDate: today, count: 1 };
}

function loadState(): UserState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useUserState() {
  const [state, setState] = useState<UserState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [state.darkMode]);

  const toggleDarkMode = useCallback(() => {
    setState((s) => ({ ...s, darkMode: !s.darkMode }));
  }, []);

  const setCourse = useCallback((courseId: string, customPeso2?: [Subject, Subject]) => {
    setState((s) => ({
      ...s,
      selectedCourseId: courseId,
      customPeso2: customPeso2 ?? s.customPeso2,
    }));
  }, []);

  const recordAttempt = useCallback(
    (questionId: string, selected: OptionKey, correct: boolean, timeSpentSec?: number) => {
      setState((s) => {
        const wrongSet = new Set(s.wrongBookIds);
        if (!correct) wrongSet.add(questionId);
        return {
          ...s,
          dailyStreak: updateStreak(s.dailyStreak),
          attempts: {
            ...s.attempts,
            [questionId]: {
              questionId,
              selected,
              correct,
              timestamp: Date.now(),
              timeSpentSec,
            },
          },
          wrongBookIds: Array.from(wrongSet),
        };
      });
    },
    []
  );

  const removeFromWrongBook = useCallback((questionId: string) => {
    setState((s) => ({
      ...s,
      wrongBookIds: s.wrongBookIds.filter((id) => id !== questionId),
    }));
  }, []);

  const toggleBookmark = useCallback((questionId: string) => {
    setState((s) => {
      const exists = s.bookmarkedIds.includes(questionId);
      return {
        ...s,
        bookmarkedIds: exists
          ? s.bookmarkedIds.filter((id) => id !== questionId)
          : [...s.bookmarkedIds, questionId],
      };
    });
  }, []);

  const saveSimulado = useCallback(
    (
      record: SimuladoRecord,
      questionResults: { id: string; selected: OptionKey; correct: boolean }[]
    ) => {
      setState((s) => {
        const nextAttempts = { ...s.attempts };
        const wrongSet = new Set(s.wrongBookIds);
        const now = Date.now();
        for (const r of questionResults) {
          nextAttempts[r.id] = {
            questionId: r.id,
            selected: r.selected,
            correct: r.correct,
            timestamp: now,
          };
          if (!r.correct) wrongSet.add(r.id);
        }
        return {
          ...s,
          dailyStreak: updateStreak(s.dailyStreak),
          attempts: nextAttempts,
          wrongBookIds: Array.from(wrongSet),
          simuladoHistory: [record, ...s.simuladoHistory].slice(0, 50),
        };
      });
    },
    []
  );

  const togglePlanTask = useCallback((taskId: string) => {
    setState((s) => {
      const done = s.completedPlanTasks.includes(taskId);
      return {
        ...s,
        dailyStreak: updateStreak(s.dailyStreak),
        completedPlanTasks: done
          ? s.completedPlanTasks.filter((id) => id !== taskId)
          : [...s.completedPlanTasks, taskId],
      };
    });
  }, []);

  const toggleGuideSectionRead = useCallback((sectionId: string) => {
    setState((s) => {
      const done = s.readGuideSections.includes(sectionId);
      return {
        ...s,
        dailyStreak: updateStreak(s.dailyStreak),
        readGuideSections: done
          ? s.readGuideSections.filter((id) => id !== sectionId)
          : [...s.readGuideSections, sectionId],
      };
    });
  }, []);

  const reviewFlashcard = useCallback(
    (cardId: string, result: 'again' | 'hard' | 'good' | 'easy') => {
      setState((s) => {
        const prev = s.flashcards[cardId];
        const prevBox = prev?.box ?? 1;
        let nextBox: 1 | 2 | 3 | 4 | 5 = prevBox;
        // Intervals tuned for intensive 5-day sprint!
        // again: 5 min, hard: 4h, good: 12h/24h/48h, easy: 48h/72h
        let delayMs = 5 * 60 * 1000;
        if (result === 'again') {
          nextBox = 1;
          delayMs = 5 * 60 * 1000;
        } else if (result === 'hard') {
          nextBox = Math.max(1, prevBox) as 1 | 2 | 3 | 4 | 5;
          delayMs = 3 * 60 * 60 * 1000;
        } else if (result === 'good') {
          nextBox = Math.min(5, prevBox + 1) as 1 | 2 | 3 | 4 | 5;
          const hoursByBox = [0, 4, 12, 24, 48, 96];
          delayMs = hoursByBox[nextBox] * 60 * 60 * 1000;
        } else {
          nextBox = Math.min(5, prevBox + 2) as 1 | 2 | 3 | 4 | 5;
          const hoursByBox = [0, 12, 24, 48, 72, 120];
          delayMs = hoursByBox[nextBox] * 60 * 60 * 1000;
        }

        const updated: FlashcardProgress = {
          cardId,
          box: nextBox,
          nextReview: Date.now() + delayMs,
          reviews: (prev?.reviews ?? 0) + 1,
          lastResult: result,
        };

        return {
          ...s,
          dailyStreak: updateStreak(s.dailyStreak),
          flashcards: {
            ...s.flashcards,
            [cardId]: updated,
          },
        };
      });
    },
    []
  );

  const saveEssayDraft = useCallback((draft: EssayDraft) => {
    setState((s) => ({
      ...s,
      dailyStreak: updateStreak(s.dailyStreak),
      essayDrafts: {
        ...s.essayDrafts,
        [draft.promptId]: { ...draft, updatedAt: Date.now() },
      },
    }));
  }, []);

  const exportProgress = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fatec-progresso-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importProgress = useCallback((jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (typeof parsed !== 'object' || parsed === null) return false;
      setState({ ...DEFAULT_STATE, ...parsed });
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetProgress = useCallback(() => {
    setState((s) => ({
      ...DEFAULT_STATE,
      darkMode: s.darkMode,
      selectedCourseId: s.selectedCourseId,
      customPeso2: s.customPeso2,
    }));
  }, []);

  return {
    state,
    toggleDarkMode,
    setCourse,
    recordAttempt,
    removeFromWrongBook,
    toggleBookmark,
    saveSimulado,
    togglePlanTask,
    toggleGuideSectionRead,
    reviewFlashcard,
    saveEssayDraft,
    exportProgress,
    importProgress,
    resetProgress,
  };
}
