import { cloneElement, useState, type ReactElement } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  ALL_TICKERS,
  ASSET_META,
  MONTHLY_DATA,
  runMomentumBacktest,
  type MonthlyReturnRow,
} from '../../data/portfolioSeries';
import { LabRenderer } from '../labs/LabRenderer';

vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: ReactElement }) => (
      <div style={{ width: 640, height: 260 }} data-testid="recharts-responsive-container">
        {cloneElement(children as ReactElement<{ width?: number; height?: number }>, {
          width: 640,
          height: 260,
        })}
      </div>
    ),
  };
});

function ChecklistHarness() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const handleToggle = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };
  return (
    <LabRenderer
      labId="m5-preflight-checklist"
      checklist={checked}
      onToggleChecklist={handleToggle}
    />
  );
}

describe('portfolioSeries dataset and anti-look-ahead backtest', () => {
  it('contains 120 continuous monthly rows from 2015-01 to 2024-12 for all 6 ETFs', () => {
    expect(MONTHLY_DATA).toHaveLength(120);
    expect(MONTHLY_DATA[0].date).toBe('2015-01');
    expect(MONTHLY_DATA[MONTHLY_DATA.length - 1].date).toBe('2024-12');
    for (const ticker of ALL_TICKERS) {
      expect(ASSET_META[ticker].ticker).toBe(ticker);
      expect(ASSET_META[ticker].label.length).toBeGreaterThan(0);
    }
  });

  it('enforces strict anti-look-ahead: altering month t returns does not change month t holdings', () => {
    const targetMonthIndex = 48; // 2019-01 (well after 12m warmup)
    const baseline = runMomentumBacktest({
      lookbackMonths: 6,
      useTrendFilter: true,
      sizing: 'inverse-vol',
    });

    const shockedDataset: MonthlyReturnRow[] = MONTHLY_DATA.map((row, idx) =>
      idx === targetMonthIndex
        ? {
            date: row.date,
            returns: {
              SPY: -0.45,
              QQQ: 0.65,
              EFA: 0.5,
              TLT: -0.4,
              GLD: 0.7,
              SHY: 0.01,
            },
          }
        : row,
    );

    const shocked = runMomentumBacktest(
      {
        lookbackMonths: 6,
        useTrendFilter: true,
        sizing: 'inverse-vol',
      },
      shockedDataset,
    );

    const targetDate = MONTHLY_DATA[targetMonthIndex].date;
    const basePoint = baseline.points.find((p) => p.date === targetDate);
    const shockedPoint = shocked.points.find((p) => p.date === targetDate);

    expect(basePoint).toBeDefined();
    expect(shockedPoint).toBeDefined();
    // Holdings at month t depend strictly on data through t-1, so they must match identically.
    expect(shockedPoint?.holdingsLabel).toBe(basePoint?.holdingsLabel);
    // Realized equity at month t must reflect the shocked SPY/portfolio return.
    expect(shockedPoint?.spyEquity).not.toBe(basePoint?.spyEquity);
  });

  it('keeps absolute momentum active even when useTrendFilter is false', () => {
    const syntheticDataset: MonthlyReturnRow[] = Array.from({ length: 18 }, (_, idx) => ({
      date: `2020-${String((idx % 12) + 1).padStart(2, '0')}`,
      returns: {
        // Every risky asset consistently trails SHY throughout the series.
        SPY: -0.01,
        QQQ: -0.02,
        EFA: -0.015,
        TLT: -0.005,
        GLD: -0.01,
        SHY: 0.005,
      },
    }));

    const result = runMomentumBacktest(
      {
        lookbackMonths: 6,
        useTrendFilter: false,
        sizing: 'equal-weight',
      },
      syntheticDataset,
    );

    expect(result.points.length).toBe(6);
    expect(result.monthsInCashPct).toBe(100);
    for (const point of result.points) {
      expect(point.holdingsLabel).toBe('SHY 100%');
    }
  });

  it('enforces Top 2 -> filter -> SHY without promoting #3 when #2 fails the trend filter', () => {
    const monthlyMoves: Record<string, number[]> = {
      // #1: SPY steadily rises (+34.0% over 6m), passes abs & trend.
      SPY: [0, 0, 0, 0, 0, 0, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.01],
      // #2: QQQ surges early then pulls back below SMA10 (+23.9% over 6m): passes abs, fails trend.
      QQQ: [0, 0, 0, 0, 0, 0, 0.4, 0.1, -0.02, -0.04, -0.05, -0.1, 0.01],
      // #3: GLD steadily rises (+19.4% over 6m), passes abs & trend, MUST NOT be promoted.
      GLD: [0, 0, 0, 0, 0, 0, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.01],
      EFA: Array(13).fill(0),
      TLT: Array(13).fill(0),
      SHY: Array(13).fill(0),
    };

    const syntheticDataset: MonthlyReturnRow[] = Array.from({ length: 13 }, (_, idx) => ({
      date: `2021-${String((idx % 12) + 1).padStart(2, '0')}`,
      returns: {
        SPY: monthlyMoves.SPY[idx],
        QQQ: monthlyMoves.QQQ[idx],
        EFA: monthlyMoves.EFA[idx],
        TLT: monthlyMoves.TLT[idx],
        GLD: monthlyMoves.GLD[idx],
        SHY: monthlyMoves.SHY[idx],
      },
    }));

    const withTrend = runMomentumBacktest(
      {
        lookbackMonths: 6,
        useTrendFilter: true,
        sizing: 'equal-weight',
      },
      syntheticDataset,
    );

    expect(withTrend.points).toHaveLength(1);
    expect(withTrend.points[0].holdingsLabel).toBe('SPY 50% / SHY 50%');
    expect(withTrend.points[0].holdingsLabel).not.toContain('GLD');
    expect(withTrend.points[0].holdingsLabel).not.toContain('QQQ');
    expect(withTrend.monthsInCashPct).toBe(50);

    // Without the trend filter, #2 (QQQ) passes absolute momentum and fills the second slot.
    const withoutTrend = runMomentumBacktest(
      {
        lookbackMonths: 6,
        useTrendFilter: false,
        sizing: 'equal-weight',
      },
      syntheticDataset,
    );

    expect(withoutTrend.points[0].holdingsLabel).toBe('SPY 50% / QQQ 50%');
    expect(withoutTrend.monthsInCashPct).toBe(0);
  });

  it('produces valid metrics and underwater curves for all parameter combinations', () => {
    for (const lookbackMonths of [3, 6, 12] as const) {
      const result = runMomentumBacktest({
        lookbackMonths,
        useTrendFilter: true,
        sizing: 'equal-weight',
      });
      expect(result.points).toHaveLength(108); // 2016-01 to 2024-12
      expect(result.strategyMetrics.maxDrawdownPct).toBeLessThanOrEqual(0);
      expect(result.monthsInCashPct).toBeGreaterThanOrEqual(0);
      expect(result.monthsInCashPct).toBeLessThanOrEqual(100);
      expect(result.annualTurnoverPct).toBeGreaterThan(0);
    }
  });
});

describe('Interactive Quant Labs', () => {
  it('renders CompoundAndPandasLab, adjusts sliders, shifts binary signal, and exposes aria-pressed', () => {
    render(
      <LabRenderer labId="m0-compound-pandas" checklist={{}} onToggleChecklist={() => {}} />,
    );

    expect(screen.getByText('Capital sin volatilidad')).toBeInTheDocument();
    expect(screen.getByText('Experimenta en 60 segundos')).toBeInTheDocument();
    const volSlider = screen.getByLabelText('Volatilidad anual');
    fireEvent.change(volSlider, { target: { value: '30' } });
    expect(screen.getByText('30%')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Pandas paso a paso' }));
    expect(screen.getByText('Regla anti-look-ahead')).toBeInTheDocument();

    const pctBtn = screen.getByRole('button', { name: '.pct_change()' });
    const rollingBtn = screen.getByRole('button', { name: '.rolling(3).mean()' });
    const shiftBtn = screen.getByRole('button', { name: '.shift(1)' });
    const cumprodBtn = screen.getByRole('button', { name: '(1 + ret).cumprod()' });

    expect(shiftBtn).toHaveAttribute('aria-pressed', 'true');
    expect(pctBtn).toHaveAttribute('aria-pressed', 'false');
    expect(rollingBtn).toHaveAttribute('aria-pressed', 'false');
    expect(cumprodBtn).toHaveAttribute('aria-pressed', 'false');

    // Verify .shift(1) shifts the binary signal (senal_t -> pos_t), not raw close.
    expect(screen.getByText(/df\['senal_t'\]/)).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'senal_t' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'pos_t' })).toBeInTheDocument();

    // First day where senal_t = 1 (Día 4) must still have pos_t = 0.
    const table = within(screen.getByRole('table'));
    const day4Cells = table.getByText('Día 4').closest('tr')?.querySelectorAll('td');
    expect(day4Cells?.[4].textContent).toBe('1');
    expect(day4Cells?.[5].textContent).toBe('0');

    // Next day (Día 5) executes Día 4's signal: pos_t = 1 even though senal_t = 0.
    const day5Cells = table.getByText('Día 5').closest('tr')?.querySelectorAll('td');
    expect(day5Cells?.[4].textContent).toBe('0');
    expect(day5Cells?.[5].textContent).toBe('1');

    fireEvent.click(rollingBtn);
    expect(rollingBtn).toHaveAttribute('aria-pressed', 'true');
    expect(shiftBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText("df['sma_3'] = df['close'].rolling(3).mean()")).toBeInTheDocument();
  });

  it('renders ReturnsComparatorLab and updates metrics including the -50% / +100% breakeven preset', () => {
    render(
      <LabRenderer labId="m1-returns-comparator" checklist={{}} onToggleChecklist={() => {}} />,
    );

    expect(screen.getAllByText('Suma ingenua').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('$7,500')).toBeInTheDocument(); // +50% and -50% on $10,000

    fireEvent.click(screen.getByRole('button', { name: '−50% y +100%' }));
    expect(screen.getByText('Capital final').nextElementSibling?.textContent).toBe('$10,000');
    expect(screen.getByText('Retorno compuesto real').nextElementSibling?.textContent).toBe('0.00%');

    fireEvent.click(screen.getByRole('button', { name: '+20% y +20%' }));
    expect(screen.getByText('$14,400')).toBeInTheDocument();

    const move1Slider = screen.getByLabelText('Movimiento 1');
    expect(move1Slider).toHaveAttribute('max', '100');
    expect(screen.getByLabelText('Movimiento 2')).toHaveAttribute('max', '100');
    fireEvent.change(move1Slider, { target: { value: '10' } });
    expect(screen.getByText('+10%')).toBeInTheDocument();
  });

  it('renders DrawdownRecoveryLab with historical anchors and reacts to slider changes', () => {
    render(
      <LabRenderer labId="m2-drawdown-recovery" checklist={{}} onToggleChecklist={() => {}} />,
    );

    // Default -50% requires +100.0%
    expect(screen.getAllByText('+100.0%').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('button', { name: '−55% · Crisis 2008 (GFC)' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '−34% · COVID 2020' }));
    expect(screen.getByText('Capital restante de $10,000').nextElementSibling?.textContent).toBe(
      '$6,600',
    );
    expect(screen.getByText('Ganancia requerida').nextElementSibling?.textContent).toBe('+51.5%');

    // Regression guard: continuous numeric X-axis renders clean ticks and supports non-multiple-of-5 values.
    const xAxisTicks = Array.from(
      document.querySelectorAll('.recharts-xAxis-tick-labels .recharts-cartesian-axis-tick-value'),
    ).map((el) => el.textContent);
    expect(xAxisTicks).toEqual([
      '−5%',
      '−15%',
      '−25%',
      '−35%',
      '−45%',
      '−55%',
      '−65%',
      '−75%',
      '−85%',
    ]);
    const refDotCircle = document.querySelector('.recharts-reference-dot circle');
    expect(refDotCircle).not.toBeNull();
    expect(refDotCircle?.getAttribute('x')).toBe('34');
    expect(refDotCircle?.getAttribute('y')).toBe('51.52');
    expect(Number.isFinite(Number(refDotCircle?.getAttribute('cx')))).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: '−80% · QQQ 2000' }));
    expect(screen.getAllByText('+400.0%').length).toBeGreaterThanOrEqual(1);

    const ddSlider = screen.getByLabelText('Caída (Drawdown)');
    fireEvent.change(ddSlider, { target: { value: '20' } });
    expect(screen.getAllByText('+25.0%').length).toBeGreaterThanOrEqual(1);
  });

  it('renders FrictionSimulatorLab, clarifies leg vs round-trip slippage, and updates drag', () => {
    render(
      <LabRenderer labId="m3-friction-simulator" checklist={{}} onToggleChecklist={() => {}} />,
    );

    expect(screen.getByText(/leg_turnover = sum\(\|Δw\|\) = 2 × one_way_turnover/i)).toBeInTheDocument();
    expect(screen.getByText('Experimenta en 60 segundos')).toBeInTheDocument();

    const initialDragText = screen.getByText('Arrastre anual (bps)').nextElementSibling?.textContent;
    fireEvent.click(screen.getByRole('button', { name: 'Diario' }));
    const slippageSlider = screen.getByLabelText('Slippage por operación');
    fireEvent.change(slippageSlider, { target: { value: '35' } });
    const updatedDragText = screen.getByText('Arrastre anual (bps)').nextElementSibling?.textContent;

    expect(updatedDragText).not.toBe(initialDragText);
  });

  it('renders PortfolioExplorerLab with unified rule badge and switches lookback/trend filter', () => {
    render(
      <LabRenderer labId="m4-portfolio-explorer" checklist={{}} onToggleChecklist={() => {}} />,
    );

    expect(
      screen.getByText('Top 2 por momentum → cada slot rechazado pasa a SHY'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Serie mensual estilizada precalculada \(2015–2024\)/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '3m' }));
    const cash3m = screen.getByText('% en SHY/efectivo').nextElementSibling?.textContent;

    fireEvent.click(screen.getByRole('button', { name: '12m' }));
    const trendSwitch = screen.getByRole('switch');
    expect(trendSwitch).toHaveAttribute('aria-checked', 'true');
    const cash12mOn = parseFloat(
      screen.getByText('% en SHY/efectivo').nextElementSibling?.textContent ?? '0',
    );
    fireEvent.click(trendSwitch);
    expect(trendSwitch).toHaveAttribute('aria-checked', 'false');

    const cash12mOffText = screen.getByText('% en SHY/efectivo').nextElementSibling?.textContent;
    const cash12mOff = parseFloat(cash12mOffText ?? '0');
    // Absolute momentum vs SHY remains active even when the SMA trend filter is toggled off.
    expect(cash12mOff).toBeGreaterThan(0);
    expect(cash12mOff).toBeLessThanOrEqual(cash12mOn);
    expect(cash3m).not.toBe(cash12mOffText);
  });

  it('renders PreFlightChecklistLab with 15 items, verify hints, and updates status badges on toggle', () => {
    render(<ChecklistHarness />);

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(15);
    expect(screen.getAllByText(/Cómo verificar:/i)).toHaveLength(15);
    expect(screen.getByText('En revisión')).toBeInTheDocument();

    for (let i = 0; i < 11; i++) {
      fireEvent.click(checkboxes[i]);
    }
    expect(screen.getByText('Casi listo')).toBeInTheDocument();

    for (let i = 11; i < 15; i++) {
      fireEvent.click(checkboxes[i]);
    }
    expect(screen.getByText('Listo para Paper Trading')).toBeInTheDocument();
  });

  it.each([
    'm0-compound-pandas',
    'm1-returns-comparator',
    'm2-drawdown-recovery',
    'm3-friction-simulator',
    'm4-portfolio-explorer',
  ] as const)('%s exposes which option of each group is selected', (labId) => {
    const { container } = render(
      <LabRenderer labId={labId} checklist={{}} onToggleChecklist={vi.fn()} />,
    );
    const unlabelled = [...container.querySelectorAll('button')].filter(
      (el) => !['tab', 'switch'].includes(el.getAttribute('role') ?? '') && !el.hasAttribute('aria-pressed'),
    );
    expect(unlabelled).toEqual([]);
    const option = container.querySelector('button[aria-pressed="false"]') as HTMLButtonElement;
    fireEvent.click(option);
    expect(option).toHaveAttribute('aria-pressed', 'true');
  });

  it('uses no gray below WCAG AA on the tinted lab backgrounds', () => {
    const sources = import.meta.glob('../{labs,code,pedagogy,layout}/*.tsx', {
      query: '?raw',
      import: 'default',
      eager: true,
    }) as Record<string, string>;
    expect(Object.keys(sources).length).toBeGreaterThan(10);
    const offenders = Object.keys(sources).filter((file) => sources[file].includes('#71717A'));
    expect(offenders).toEqual([]);
  });
});
