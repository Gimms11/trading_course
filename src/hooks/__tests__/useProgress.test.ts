import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEY, useProgress } from '../useProgress';

describe('useProgress', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts empty and persists quiz completion, notes, and checklist items', () => {
    const { result, unmount } = renderHook(() => useProgress());

    expect(result.current.completedCount).toBe(0);
    expect(result.current.isModuleCompleted('m0')).toBe(false);

    act(() => {
      result.current.recordQuizAnswer('m0', 'q1', 1, 3, { q1: 1, q2: 0, q3: 2 });
      result.current.recordQuizAnswer('m0', 'q2', 0, 3, { q1: 1, q2: 0, q3: 2 });
      result.current.recordQuizAnswer('m0', 'q3', 2, 3, { q1: 1, q2: 0, q3: 2 });
      result.current.setModuleNote('m0', 'Un ETF es una canasta de activos.');
      result.current.toggleChecklistItem('data-adjusted');
    });

    expect(result.current.isModuleCompleted('m0')).toBe(true);
    expect(result.current.completedCount).toBe(1);
    expect(result.current.completionPercent).toBe(Math.round((1 / 6) * 100));
    expect(result.current.progress.notes.m0).toBe('Un ETF es una canasta de activos.');
    expect(result.current.progress.checklist['data-adjusted']).toBe(true);

    unmount();

    const { result: reloaded } = renderHook(() => useProgress());
    expect(reloaded.current.isModuleCompleted('m0')).toBe(true);
    expect(reloaded.current.progress.notes.m0).toBe('Un ETF es una canasta de activos.');
    expect(reloaded.current.progress.checklist['data-adjusted']).toBe(true);
  });

  it('recovers gracefully from malformed localStorage JSON', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not-valid-json');
    const { result } = renderHook(() => useProgress());
    expect(result.current.completedCount).toBe(0);
    expect(result.current.progress.version).toBe(1);
  });

  it('filters unknown module IDs from localStorage and clamps completionPercent to [0, 100]', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        completedModules: ['m0', 'legacy', 'foo'],
        quizAnswers: {},
        notes: {},
        checklist: {},
      }),
    );

    const { result } = renderHook(() => useProgress());
    expect(result.current.completedCount).toBe(1);
    expect(result.current.progress.completedModules).toEqual(['m0']);
    expect(result.current.completionPercent).toBe(Math.round((1 / 6) * 100));
    expect(result.current.completionPercent).toBeLessThanOrEqual(100);
  });

  it('resets module quiz and full progress cleanly', () => {
    const { result } = renderHook(() => useProgress());

    act(() => {
      result.current.recordQuizAnswer('m1', 'q1', 0, 1, { q1: 0 });
      result.current.setModuleNote('m1', 'Nota de prueba');
    });
    expect(result.current.isModuleCompleted('m1')).toBe(true);

    act(() => {
      result.current.resetModuleQuiz('m1');
    });
    expect(result.current.isModuleCompleted('m1')).toBe(false);
    expect(result.current.progress.notes.m1).toBe('Nota de prueba');

    act(() => {
      result.current.resetProgress();
    });
    expect(result.current.progress.notes.m1).toBeUndefined();
    expect(result.current.completedCount).toBe(0);
  });
});
