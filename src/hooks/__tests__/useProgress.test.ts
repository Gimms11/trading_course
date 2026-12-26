import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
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

  it('backs up unreadable data before overwriting it', () => {
    const future = JSON.stringify({ version: 2, notes: { m0: 'Nota valiosa' } });
    window.localStorage.setItem(STORAGE_KEY, future);
    const { result } = renderHook(() => useProgress());
    act(() => result.current.setModuleNote('m1', 'Nueva'));
    expect(window.localStorage.getItem(`${STORAGE_KEY}:backup`)).toBe(future);
  });

  describe('with two tabs open', () => {
    const notes = () => JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}').notes;
    const notifyOtherTabs = () =>
      act(() => {
        window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
      });

    it('keeps notes written in the other tab, even before the storage event arrives', () => {
      const tabA = renderHook(() => useProgress());
      const tabB = renderHook(() => useProgress());
      act(() => tabA.result.current.setModuleNote('m1', 'Nota A'));
      act(() => tabB.result.current.setModuleNote('m2', 'Nota B'));
      expect(notes()).toEqual({ m1: 'Nota A', m2: 'Nota B' });
      act(() => tabA.result.current.toggleChecklistItem('data-adjusted'));
      expect(notes()).toEqual({ m1: 'Nota A', m2: 'Nota B' });
    });

    it('shows changes and resets made in the other tab', () => {
      const tabA = renderHook(() => useProgress());
      const tabB = renderHook(() => useProgress());
      act(() => tabA.result.current.setModuleNote('m1', 'Nota A'));
      notifyOtherTabs();
      expect(tabB.result.current.progress.notes.m1).toBe('Nota A');
      act(() => tabA.result.current.resetProgress());
      notifyOtherTabs();
      expect(tabB.result.current.progress.notes).toEqual({});
    });

    it('ignores unreadable data from another tab instead of overwriting it', () => {
      const { result } = renderHook(() => useProgress());
      act(() => result.current.setModuleNote('m1', 'Nota A'));
      const future = JSON.stringify({ version: 2 });
      window.localStorage.setItem(STORAGE_KEY, future);
      notifyOtherTabs();
      expect(result.current.progress.notes.m1).toBe('Nota A');
      expect(window.localStorage.getItem(STORAGE_KEY)).toBe(future);
    });

    it('keeps in-memory notes when the browser refuses to save', () => {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, notes: { m0: 'Previa' } }));
      const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('Quota', 'QuotaExceededError');
      });
      try {
        const { result } = renderHook(() => useProgress());
        act(() => result.current.setModuleNote('m1', 'Uno'));
        act(() => result.current.setModuleNote('m2', 'Dos'));
        expect(result.current.progress.notes).toEqual({ m0: 'Previa', m1: 'Uno', m2: 'Dos' });
      } finally {
        setItem.mockRestore();
      }
    });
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
