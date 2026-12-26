import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import type { GlossaryEntry, ModuleSection, QuizQuestion } from '../../types/course';
import { buildColabUrl } from '../../config/repo';
import { GlossaryProvider, GlossaryTerm } from '../pedagogy/GlossaryTerm';
import { RichText } from '../pedagogy/RichText';
import { SectionRenderer } from '../pedagogy/SectionRenderer';
import { MythVsReality } from '../pedagogy/MythVsReality';
import { CheckpointQuiz } from '../pedagogy/CheckpointQuiz';
import { ModuleNotes } from '../pedagogy/ModuleNotes';
import { ColabBlock } from '../code/ColabBlock';
import { Sidebar, type SidebarModuleItem } from '../layout/Sidebar';

const MOCK_GLOSSARY: GlossaryEntry[] = [
  {
    id: 'sharpe',
    term: 'Ratio de Sharpe',
    category: 'Riesgo',
    shortDef: 'Mide el exceso de retorno anualizado por unidad de volatilidad asumida.',
    formula: 'S = \\frac{R_p - R_f}{\\sigma_p}',
    moduleId: 'm2',
  },
  {
    id: 'etf',
    term: 'ETF',
    category: 'Mercado',
    shortDef: 'Fondo cotizado en bolsa que agrupa una canasta diversificada de activos.',
    moduleId: 'm0',
  },
  {
    id: 'drawdown',
    term: 'Drawdown',
    category: 'Riesgo',
    shortDef: 'Caída porcentual desde el máximo histórico previo hasta un mínimo posterior.',
    formula: 'DD_t = \\frac{V_t - \\max_{s \\le t} V_s}{\\max_{s \\le t} V_s}',
    moduleId: 'm2',
  },
];

const MOCK_MODULES: SidebarModuleItem[] = [
  { id: 'm0', numberLabel: 'M0', shortTitle: 'Fundamentos desde cero', readingMinutes: 18 },
  { id: 'm1', numberLabel: 'M1', shortTitle: 'ETFs y series temporales', readingMinutes: 20 },
  { id: 'm2', numberLabel: 'M2', shortTitle: 'Métricas de riesgo', readingMinutes: 22 },
];

const MOCK_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    prompt: '¿Qué mide el [[term:sharpe|Ratio de Sharpe]]?',
    options: ['Retorno total bruto', 'Exceso de retorno por unidad de riesgo', 'Solo la volatilidad'],
    correctIndex: 1,
    explanation: 'El Sharpe relaciona la rentabilidad excedente con la desviación estándar.',
  },
  {
    id: 'q2',
    prompt: '¿Por qué usar `.shift(1)` en un backtest?',
    options: ['Acelera pandas', 'Evita sesgo de anticipación', 'Reduce comisiones'],
    correctIndex: 1,
    explanation: 'Desplaza la señal para ejecutar usando únicamente información disponible.',
  },
];

describe('RichText', () => {
  it('preserves currency strings while rendering terms, inline math, bold, and code', () => {
    const sample =
      'Invierte $10,000 en un [[term:etf|fondo ETF]] con **riesgo controlado**, fórmula [[math:r_t = \\frac{P_t}{P_{t-1}} - 1]] y `pct_change()`.';

    const { container } = render(
      <GlossaryProvider entries={MOCK_GLOSSARY}>
        <p>
          <RichText text={sample} />
        </p>
      </GlossaryProvider>,
    );

    expect(container.textContent).toContain('$10,000');
    expect(screen.getByRole('button', { name: 'fondo ETF' })).toBeInTheDocument();
    expect(screen.getByText('riesgo controlado').tagName).toBe('STRONG');
    expect(screen.getByText('pct_change()').tagName).toBe('CODE');
    expect(container.querySelector('.katex')).toBeInTheDocument();
  });

  it('handles brackets inside inline math expressions cleanly', () => {
    const { container } = render(
      <p>
        <RichText text="Esperanza: [[math:E[R_t]]] sobre $500 iniciales." />
      </p>,
    );

    expect(container.textContent).toContain('$500');
    expect(container.querySelector('.katex')).toBeInTheDocument();
  });
});

describe('GlossaryTerm', () => {
  it('opens popover on click and closes on Escape', () => {
    render(
      <GlossaryProvider entries={MOCK_GLOSSARY}>
        <GlossaryTerm id="sharpe" />
      </GlossaryProvider>,
    );

    const trigger = screen.getByRole('button', { name: 'Ratio de Sharpe' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const dialog = screen.getByRole('dialog', { name: /Ratio de Sharpe/i });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/exceso de retorno anualizado/i)).toBeInTheDocument();
    expect(dialog.querySelector('.katex')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders plain fallback text when term id does not exist', () => {
    render(
      <GlossaryProvider entries={MOCK_GLOSSARY}>
        <GlossaryTerm id="missing-term" label="Término desconocido" />
      </GlossaryProvider>,
    );

    expect(screen.getByText('Término desconocido')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('portals the popover dialog to document.body and restores focus on close button click', () => {
    const { container } = render(
      <GlossaryProvider entries={MOCK_GLOSSARY}>
        <div className="overflow-hidden">
          <p>
            Evalúa el <GlossaryTerm id="sharpe" /> de la cartera.
          </p>
        </div>
      </GlossaryProvider>,
    );

    const trigger = screen.getByRole('button', { name: 'Ratio de Sharpe' });
    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog', { name: /Ratio de Sharpe/i });
    expect(dialog.parentElement).toBe(document.body);
    expect(container.contains(dialog)).toBe(false);

    const closeButton = within(dialog).getByRole('button', { name: 'Cerrar definición' });
    fireEvent.click(closeButton);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);
  });
});

describe('SectionRenderer', () => {
  it('parses glossary tokens inside formula block labels into interactive GlossaryTerm buttons', () => {
    const section: ModuleSection = {
      id: 'sec-formula',
      number: '01',
      title: 'Métricas clave',
      blocks: [
        {
          type: 'formula',
          label: '[[term:sharpe|Ratio de Sharpe]] y [[term:drawdown|Drawdown]]',
          latex: 'S = \\frac{R_p - R_f}{\\sigma_p}',
        },
      ],
    };

    const { container } = render(
      <GlossaryProvider entries={MOCK_GLOSSARY}>
        <SectionRenderer section={section} />
      </GlossaryProvider>,
    );

    expect(container.textContent).not.toContain('[[term:');
    expect(screen.getByRole('button', { name: 'Ratio de Sharpe' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Drawdown' })).toBeInTheDocument();
  });
});

describe('ColabBlock', () => {
  it('builds the exact Colab URL, toggles theory tab, and displays copy confirmation', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const notebook = '02_riesgo_y_metricas.ipynb';
    const code = 'returns = prices.pct_change().dropna()';

    render(
      <ColabBlock
        title="Cálculo de retornos"
        code={code}
        notebook={notebook}
        formula="r_t = \\frac{P_t - P_{t-1}}{P_{t-1}}"
        theory="Usa `pct_change()` para calcular variaciones simples diarias."
      />,
    );

    const colabLink = screen.getByRole('link', { name: /Abrir en Colab/i });
    expect(colabLink).toHaveAttribute('href', buildColabUrl(notebook));
    expect(colabLink).toHaveAttribute('target', '_blank');
    expect(colabLink).toHaveAttribute('rel', 'noopener noreferrer');

    const copyButton = screen.getByRole('button', { name: /Copiar/i });
    fireEvent.click(copyButton);
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(code);
      expect(screen.getByText('Copiado')).toBeInTheDocument();
    });

    const theoryTab = screen.getByRole('tab', { name: /Teoría y Fórmula/i });
    fireEvent.click(theoryTab);
    expect(theoryTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('pct_change()')).toBeInTheDocument();
    expect(screen.getByLabelText(/Fórmula matemática/i)).toBeInTheDocument();
  });
});

describe('MythVsReality', () => {
  it('renders both myth and reality columns with default Spanish labels', () => {
    render(
      <MythVsReality
        myth="Un retorno anual del 50% en backtest garantiza ganancias reales."
        reality="Sin control de [[term:drawdown|drawdown]] ni costos, suele ser sobreajuste."
      />,
    );

    expect(screen.getByText('Mito frecuente')).toBeInTheDocument();
    expect(screen.getByText('Realidad cuantitativa')).toBeInTheDocument();
    expect(screen.getByText(/Un retorno anual del 50%/i)).toBeInTheDocument();
    expect(screen.getByText(/suele ser sobreajuste/i)).toBeInTheDocument();
  });
});

describe('CheckpointQuiz', () => {
  it('records answers via callback and displays completion banner when all are correct', () => {
    const onAnswer = vi.fn();
    const onReset = vi.fn();

    const { rerender } = render(
      <GlossaryProvider entries={MOCK_GLOSSARY}>
        <CheckpointQuiz
          moduleId="m2"
          questions={MOCK_QUESTIONS}
          savedAnswers={{}}
          isCompleted={false}
          onAnswer={onAnswer}
          onReset={onReset}
        />
      </GlossaryProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Exceso de retorno por unidad de riesgo/i }));
    expect(onAnswer).toHaveBeenCalledWith('q1', 1, 2, { q1: 1, q2: 1 });

    rerender(
      <GlossaryProvider entries={MOCK_GLOSSARY}>
        <CheckpointQuiz
          moduleId="m2"
          questions={MOCK_QUESTIONS}
          savedAnswers={{ q1: 1, q2: 1 }}
          isCompleted={true}
          onAnswer={onAnswer}
          onReset={onReset}
        />
      </GlossaryProvider>,
    );

    expect(screen.getByText('2/2 correctas')).toBeInTheDocument();
    expect(screen.getByText(/Módulo completado con éxito/i)).toBeInTheDocument();
    expect(screen.getByText(/desplaza la señal/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reiniciar quiz/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});

describe('ModuleNotes', () => {
  it('disables copy button when empty and copies markdown with confirmation when notes exist', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const { rerender } = render(<ModuleNotes moduleId="m2" value="   " onChange={vi.fn()} />);

    const copyButton = screen.getByRole('button', { name: /Copiar Markdown/i });
    expect(copyButton).toBeDisabled();

    rerender(
      <ModuleNotes
        moduleId="m2"
        value="  Hipótesis: revisar drawdown de TLT en 2022.  "
        onChange={vi.fn()}
      />,
    );

    const enabledCopyButton = screen.getByRole('button', { name: /Copiar Markdown/i });
    expect(enabledCopyButton).toBeEnabled();

    fireEvent.click(enabledCopyButton);
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(
        '# Notas · M2\n\nHipótesis: revisar drawdown de TLT en 2022.',
      );
      expect(screen.getByText('Copiado')).toBeInTheDocument();
    });
  });
});

describe('Sidebar', () => {
  it('filters glossary entries live and opens the selected term', () => {
    const onSelectModule = vi.fn();
    const onOpenGlossary = vi.fn();
    const onResetProgress = vi.fn();

    render(
      <Sidebar
        modules={MOCK_MODULES}
        activeModuleId="m0"
        completedModules={['m0']}
        completionPercent={33}
        glossaryEntries={MOCK_GLOSSARY}
        onSelectModule={onSelectModule}
        onOpenGlossary={onOpenGlossary}
        onResetProgress={onResetProgress}
      />,
    );

    expect(screen.getByText('1/3 · 33%')).toBeInTheDocument();
    expect(screen.getByText('Aprueba cada quiz · ~6 h totales')).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText('Buscar término...');
    fireEvent.change(searchInput, { target: { value: 'draw' } });

    const matchButton = screen.getByRole('button', { name: /Drawdown/i });
    expect(matchButton).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ratio de Sharpe/i })).not.toBeInTheDocument();

    fireEvent.click(matchButton);
    expect(onOpenGlossary).toHaveBeenCalledWith('draw', 'drawdown');
  });

  it('uses an inline confirm flow instead of window.confirm to reset progress', () => {
    const onResetProgress = vi.fn();

    render(
      <Sidebar
        modules={MOCK_MODULES}
        activeModuleId="m0"
        completedModules={['m0']}
        completionPercent={33}
        glossaryEntries={MOCK_GLOSSARY}
        onSelectModule={vi.fn()}
        onOpenGlossary={vi.fn()}
        onResetProgress={onResetProgress}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Reiniciar progreso/i }));
    expect(onResetProgress).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Confirmar/i }));
    expect(onResetProgress).toHaveBeenCalledTimes(1);
  });

  it('uses unique id attributes for glossary search inputs when mobile drawer is open', () => {
    const { container } = render(
      <Sidebar
        modules={MOCK_MODULES}
        activeModuleId="m0"
        completedModules={['m0']}
        completionPercent={33}
        glossaryEntries={MOCK_GLOSSARY}
        onSelectModule={vi.fn()}
        onOpenGlossary={vi.fn()}
        onResetProgress={vi.fn()}
        mobileOpen={true}
        onCloseMobile={vi.fn()}
      />,
    );

    const searchInputs = container.querySelectorAll('input[type="search"]');
    expect(searchInputs).toHaveLength(2);

    const ids = Array.from(searchInputs).map((input) => input.id);
    expect(ids).toEqual(['desktop-glossary-search', 'mobile-glossary-search']);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
