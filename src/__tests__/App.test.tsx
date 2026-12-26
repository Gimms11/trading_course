import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { MODULES } from '../data/modules';

vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: ReactNode }) => (
      <div style={{ width: 640, height: 260 }} data-testid="recharts-container">
        {children}
      </div>
    ),
  };
});

describe('App end-to-end smoke test', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '';
    window.scrollTo = vi.fn();
  });

  it('navigates all six modules, opens portal glossary popover, persists note and quiz completion without console errors', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    try {
      render(<App />);
      await screen.findByRole('tab', { name: /Pandas paso a paso/i }, { timeout: 15_000 });

      // Dismiss placeholder repo banner
      const dismissBtn = screen.getByRole('button', {
        name: /Ocultar aviso de configuración de repositorio/i,
      });
      fireEvent.click(dismissBtn);
      expect(screen.queryByRole('status')).not.toBeInTheDocument();

      // Open a GlossaryTerm popover and confirm it portals into document.body
      const termButtons = screen.getAllByRole('button', { name: /ETF/i });
      const inlineTerm = termButtons.find((el) => el.hasAttribute('aria-expanded'));
      expect(inlineTerm).toBeDefined();
      fireEvent.click(inlineTerm!);
      const dialog = screen.getByRole('dialog');
      expect(document.body.contains(dialog)).toBe(true);
      expect(dialog.closest('p')).toBeNull();
      fireEvent.click(within(dialog).getByRole('button', { name: /Cerrar definición/i }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      // Write a personal note on M0
      const noteArea = screen.getByRole('textbox', { name: /Notas de estudio/i });
      fireEvent.change(noteArea, { target: { value: 'Nota de humo E2E en M0' } });
      expect(noteArea).toHaveValue('Nota de humo E2E en M0');

      // Complete M0 quiz (3 questions) clicking exact correctIndex inside each fieldset
      const m0 = MODULES[0];
      const fieldsets = document.querySelectorAll('fieldset');
      expect(fieldsets.length).toBe(m0.quiz.length);
      m0.quiz.forEach((question, idx) => {
        const optionButtons = fieldsets[idx].querySelectorAll('button[aria-pressed]');
        const optionBtn = optionButtons[question.correctIndex];
        expect(
          optionBtn,
          `Missing option button for ${question.id} at index ${question.correctIndex}`,
        ).toBeDefined();
        fireEvent.click(optionBtn);
      });
      expect(screen.getByText(/Has respondido correctamente/i)).toBeInTheDocument();
      expect(screen.getAllByText(/1\/6 · 17%/).length).toBeGreaterThan(0);

      // Navigate across M1..M5 via the desktop sidebar
      for (const mod of MODULES.slice(1)) {
        const navButtons = Array.from(document.querySelectorAll('aside button')).filter((el) =>
          (el.textContent ?? '').includes(mod.shortTitle),
        );
        expect(navButtons.length, `Missing nav button for ${mod.id}`).toBeGreaterThan(0);
        fireEvent.click(navButtons[0]);
        const h1 = document.querySelector('h1');
        expect(h1?.textContent).toBe(mod.title);
        await waitFor(() => {
          const lab = document.getElementById(`lab-${mod.lab.id}`);
          expect(lab?.querySelector('input, button[aria-pressed], [role="checkbox"]')).not.toBeNull();
        });
      }

      // Assert zero React warnings / validateDOMNesting / console errors
      expect(errorSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
      warnSpy.mockRestore();
    }
  }, 30_000);
});
