import { useCallback, useEffect, useRef, useState } from 'react';
import type { ModuleId, ProgressState } from '../types/course';

export const STORAGE_KEY = 'quant-etf-guide:v1';
const BACKUP_KEY = `${STORAGE_KEY}:backup`;
export const TOTAL_MODULES = 6;
const VALID_MODULE_IDS = new Set<ModuleId>(['m0', 'm1', 'm2', 'm3', 'm4', 'm5']);

const EMPTY_PROGRESS: ProgressState = {
  version: 1,
  completedModules: [],
  quizAnswers: {},
  notes: {},
  checklist: {},
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseProgress(raw: string): ProgressState | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== 1) return null;

    const completedModules = Array.isArray(parsed.completedModules)
      ? parsed.completedModules.filter(
          (id): id is ModuleId => typeof id === 'string' && VALID_MODULE_IDS.has(id as ModuleId),
        )
      : [];

    const quizAnswers: ProgressState['quizAnswers'] = {};
    if (isRecord(parsed.quizAnswers)) {
      for (const [modId, answers] of Object.entries(parsed.quizAnswers)) {
        if (isRecord(answers)) {
          const cleanAnswers: Record<string, number> = {};
          for (const [qId, choice] of Object.entries(answers)) {
            if (typeof choice === 'number' && Number.isFinite(choice)) {
              cleanAnswers[qId] = choice;
            }
          }
          quizAnswers[modId as ModuleId] = cleanAnswers;
        }
      }
    }

    const notes: ProgressState['notes'] = {};
    if (isRecord(parsed.notes)) {
      for (const [modId, note] of Object.entries(parsed.notes)) {
        if (typeof note === 'string') {
          notes[modId as ModuleId] = note;
        }
      }
    }

    const checklist: Record<string, boolean> = {};
    if (isRecord(parsed.checklist)) {
      for (const [itemId, checked] of Object.entries(parsed.checklist)) {
        if (typeof checked === 'boolean') {
          checklist[itemId] = checked;
        }
      }
    }

    return {
      version: 1,
      completedModules: Array.from(new Set(completedModules)),
      quizAnswers,
      notes,
      checklist,
    };
  } catch {
    return null;
  }
}

function readRaw(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeRaw(key: string, raw: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, raw);
    return true;
  } catch {
    // Ignore storage quota or restricted-mode errors so UI stays interactive.
    return false;
  }
}

/** Returns null for unreadable data, after keeping a copy so it is never lost. */
function readStoredProgress(raw: string | null): ProgressState | null {
  if (!raw) return EMPTY_PROGRESS;
  const stored = parseProgress(raw);
  if (!stored) writeRaw(BACKUP_KEY, raw);
  return stored;
}

export function useProgress() {
  const [initialRaw] = useState(readRaw);
  const [progress, setProgress] = useState<ProgressState>(
    () => readStoredProgress(initialRaw) ?? EMPTY_PROGRESS,
  );
  // Last value this tab read or wrote: a different one in storage comes from another tab.
  const lastRawRef = useRef(initialRaw);

  useEffect(() => {
    const raw = JSON.stringify(progress);
    if (raw !== lastRawRef.current && writeRaw(STORAGE_KEY, raw)) {
      lastRawRef.current = raw;
    }
  }, [progress]);

  const syncFromStorage = useCallback(() => {
    const raw = readRaw();
    if (raw === lastRawRef.current) return;
    const stored = readStoredProgress(raw);
    if (!stored) return;
    lastRawRef.current = raw;
    setProgress(stored);
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') syncFromStorage();
    };
    window.addEventListener('storage', syncFromStorage);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('storage', syncFromStorage);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [syncFromStorage]);

  /** Applies a change on top of what other tabs already saved. */
  const updateProgress = useCallback(
    (change: (prev: ProgressState) => ProgressState) => {
      syncFromStorage();
      setProgress(change);
    },
    [syncFromStorage],
  );

  const recordQuizAnswer = useCallback(
    (
      moduleId: ModuleId,
      questionId: string,
      selectedIndex: number,
      totalQuestions: number,
      correctMap: Record<string, number>,
    ) => {
      updateProgress((prev) => {
        const nextModuleAnswers: Record<string, number> = {
          ...(prev.quizAnswers[moduleId] ?? {}),
          [questionId]: selectedIndex,
        };

        const questionIds = Object.keys(correctMap);
        const allCorrect =
          questionIds.length === totalQuestions &&
          questionIds.every((id) => nextModuleAnswers[id] === correctMap[id]);

        const completedSet = new Set(prev.completedModules);
        if (allCorrect) {
          completedSet.add(moduleId);
        } else {
          completedSet.delete(moduleId);
        }

        return {
          ...prev,
          completedModules: Array.from(completedSet),
          quizAnswers: {
            ...prev.quizAnswers,
            [moduleId]: nextModuleAnswers,
          },
        };
      });
    },
    [updateProgress],
  );

  const resetModuleQuiz = useCallback((moduleId: ModuleId) => {
    updateProgress((prev) => {
      const nextQuizAnswers = { ...prev.quizAnswers };
      delete nextQuizAnswers[moduleId];
      return {
        ...prev,
        completedModules: prev.completedModules.filter((id) => id !== moduleId),
        quizAnswers: nextQuizAnswers,
      };
    });
  }, [updateProgress]);

  const setModuleNote = useCallback((moduleId: ModuleId, note: string) => {
    updateProgress((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [moduleId]: note,
      },
    }));
  }, [updateProgress]);

  const toggleChecklistItem = useCallback((itemId: string) => {
    updateProgress((prev) => ({
      ...prev,
      checklist: {
        ...prev.checklist,
        [itemId]: !prev.checklist[itemId],
      },
    }));
  }, [updateProgress]);

  const resetProgress = useCallback(() => {
    updateProgress(() => EMPTY_PROGRESS);
  }, [updateProgress]);

  const isModuleCompleted = useCallback(
    (moduleId: ModuleId) => progress.completedModules.includes(moduleId),
    [progress.completedModules],
  );

  const completedCount = progress.completedModules.length;
  const completionPercent = Math.min(
    100,
    Math.max(0, Math.round((completedCount / TOTAL_MODULES) * 100)),
  );

  return {
    progress,
    recordQuizAnswer,
    resetModuleQuiz,
    setModuleNote,
    toggleChecklistItem,
    resetProgress,
    isModuleCompleted,
    completedCount,
    completionPercent,
  };
}
