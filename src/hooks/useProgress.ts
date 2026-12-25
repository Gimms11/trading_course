import { useCallback, useEffect, useState } from 'react';
import type { ModuleId, ProgressState } from '../types/course';

export const STORAGE_KEY = 'quant-etf-guide:v1';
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

function readStoredProgress(): ProgressState {
  if (typeof window === 'undefined') return EMPTY_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== 1) return EMPTY_PROGRESS;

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
    return EMPTY_PROGRESS;
  }
}

function writeStoredProgress(state: ProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or restricted-mode errors so UI stays interactive.
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(() => readStoredProgress());

  useEffect(() => {
    writeStoredProgress(progress);
  }, [progress]);

  const recordQuizAnswer = useCallback(
    (
      moduleId: ModuleId,
      questionId: string,
      selectedIndex: number,
      totalQuestions: number,
      correctMap: Record<string, number>,
    ) => {
      setProgress((prev) => {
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
    [],
  );

  const resetModuleQuiz = useCallback((moduleId: ModuleId) => {
    setProgress((prev) => {
      const nextQuizAnswers = { ...prev.quizAnswers };
      delete nextQuizAnswers[moduleId];
      return {
        ...prev,
        completedModules: prev.completedModules.filter((id) => id !== moduleId),
        quizAnswers: nextQuizAnswers,
      };
    });
  }, []);

  const setModuleNote = useCallback((moduleId: ModuleId, note: string) => {
    setProgress((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [moduleId]: note,
      },
    }));
  }, []);

  const toggleChecklistItem = useCallback((itemId: string) => {
    setProgress((prev) => ({
      ...prev,
      checklist: {
        ...prev.checklist,
        [itemId]: !prev.checklist[itemId],
      },
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(EMPTY_PROGRESS);
  }, []);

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
