import { fireEvent, render, screen, within } from '@testing-library/react';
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

  it('navigates all six modules, opens portal glossary popover, persists note and quiz completion without console errors', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    try {
      render(<App />);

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

      // Complete M0 quiz (3 questions) using module correctIndex metadata
      const m0 = MODULES[0];
      for (const question of m0.quiz) {
        const normalizedTarget = question.options[question.correctIndex]
          .replace(/`/g, '')
          .replace(/\*\*/g, '');
        const buttons = Array.from(document.querySelectorAll('button'));
        const optionBtn = buttons.find((el) =>
          (el.textContent ?? '').replace(/\s+/g, ' ').includes(normalizedTarget),
        );
        expect(optionBtn, `Missing option button for ${question.id}: ${normalizedTarget}`).toBeDefined();
        fireEvent.click(optionBtn!);
      }
      expect(screen.getByText(/Has respondido correctamente/i)).toBeInTheDocument();
      expect(screen.getAllByText(/17%/).length).toBeGreaterThan(0);

      // Navigate across M1..M5 via the desktop sidebar
      for (const mod of MODULES.slice(1)) {
        const navButtons = Array.from(document.querySelectorAll('aside button')).filter((el) =>
          (el.textContent ?? '').includes(mod.shortTitle),
        );
        expect(navButtons.length, `Missing nav button for ${mod.id}`).toBeGreaterThan(0);
        fireEvent.click(navButtons[0]);
        const h1 = document.querySelector('h1');
        expect(h1?.textContent).toBe(mod.title);
      }

      // Assert zero React warnings / validateDOMNesting / console errors
      expect(errorSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });
});
