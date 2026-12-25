import { useState, type ReactElement } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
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
        {children}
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
  it('renders CompoundAndPandasLab, adjusts sliders, and switches to Pandas tab', () => {
    render(
      <LabRenderer labId="m0-compound-pandas" checklist={{}} onToggleChecklist={() => {}} />,
    );

    expect(screen.getByText('Capital sin volatilidad')).toBeInTheDocument();
    const volSlider = screen.getByLabelText('Volatilidad anual');
    fireEvent.change(volSlider, { target: { value: '30' } });
    expect(screen.getByText('30%')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Pandas paso a paso' }));
    expect(screen.getByText('Regla anti-look-ahead')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '.rolling(3).mean()' }));
    expect(screen.getByText("df['sma_3'] = df['close'].rolling(3).mean()")).toBeInTheDocument();
  });

  it('renders ReturnsComparatorLab and updates metrics when presets or sliders change', () => {
    render(
      <LabRenderer labId="m1-returns-comparator" checklist={{}} onToggleChecklist={() => {}} />,
    );

    expect(screen.getByText('Suma ingenua')).toBeInTheDocument();
    expect(screen.getByText('$7,500')).toBeInTheDocument(); // +50% and -50% on $10,000

    fireEvent.click(screen.getByRole('button', { name: '+20% y +20%' }));
    expect(screen.getByText('$14,400')).toBeInTheDocument();

    const move1Slider = screen.getByLabelText('Movimiento 1');
    fireEvent.change(move1Slider, { target: { value: '10' } });
    expect(screen.getByText('+10%')).toBeInTheDocument();
  });

  it('renders DrawdownRecoveryLab and reacts to quick buttons and slider changes', () => {
    render(
      <LabRenderer labId="m2-drawdown-recovery" checklist={{}} onToggleChecklist={() => {}} />,
    );

    // Default -50% requires +100.0%
    expect(screen.getAllByText('+100.0%').length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: '−75%' }));
    expect(screen.getAllByText('+300.0%').length).toBeGreaterThanOrEqual(1);

    const ddSlider = screen.getByLabelText('Caída (Drawdown)');
    fireEvent.change(ddSlider, { target: { value: '20' } });
    expect(screen.getAllByText('+25.0%').length).toBeGreaterThanOrEqual(1);
  });

  it('renders FrictionSimulatorLab and updates drag when frequency and slippage change', () => {
    render(
      <LabRenderer labId="m3-friction-simulator" checklist={{}} onToggleChecklist={() => {}} />,
    );

    const initialDragText = screen.getByText('Arrastre anual (bps)').nextElementSibling?.textContent;
    fireEvent.click(screen.getByRole('button', { name: 'Diario' }));
    const slippageSlider = screen.getByLabelText('Slippage por operación');
    fireEvent.change(slippageSlider, { target: { value: '35' } });
    const updatedDragText = screen.getByText('Arrastre anual (bps)').nextElementSibling?.textContent;

    expect(updatedDragText).not.toBe(initialDragText);
  });

  it('renders PortfolioExplorerLab and switches lookback from 3m to 12m and trend filter', () => {
    render(
      <LabRenderer labId="m4-portfolio-explorer" checklist={{}} onToggleChecklist={() => {}} />,
    );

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

  it('renders PreFlightChecklistLab with 15 items and updates status badges on toggle', () => {
    render(<ChecklistHarness />);

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(15);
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
});
