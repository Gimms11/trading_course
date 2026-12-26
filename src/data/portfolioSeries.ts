import {
  calculatePerformanceMetrics,
  computeUnderwaterSeries,
  type PerformanceMetrics,
} from '../lib/quantMath';

export type AssetTicker = 'SPY' | 'QQQ' | 'EFA' | 'TLT' | 'GLD' | 'SHY';

export type RiskTicker = Exclude<AssetTicker, 'SHY'>;

export interface AssetMeta {
  ticker: AssetTicker;
  label: string;
  role: string;
}

export interface MonthlyReturnRow {
  date: string;
  returns: Record<AssetTicker, number>;
}

export interface MomentumBacktestOptions {
  lookbackMonths: 3 | 6 | 12;
  useTrendFilter: boolean;
  sizing: 'inverse-vol' | 'equal-weight';
}

export interface BacktestPoint {
  date: string;
  strategyEquity: number;
  spyEquity: number;
  strategyDrawdown: number;
  spyDrawdown: number;
  holdingsLabel: string;
}

export interface MomentumBacktestResult {
  points: BacktestPoint[];
  strategyMetrics: PerformanceMetrics;
  spyMetrics: PerformanceMetrics;
  annualTurnoverPct: number;
  monthsInCashPct: number;
}

export const RISK_TICKERS: readonly RiskTicker[] = ['SPY', 'QQQ', 'EFA', 'TLT', 'GLD'];
export const ALL_TICKERS: readonly AssetTicker[] = ['SPY', 'QQQ', 'EFA', 'TLT', 'GLD', 'SHY'];

export const ASSET_META: Record<AssetTicker, AssetMeta> = {
  SPY: {
    ticker: 'SPY',
    label: 'Acciones EE. UU. (S&P 500)',
    role: 'Referencia principal de renta variable',
  },
  QQQ: {
    ticker: 'QQQ',
    label: 'Tecnología EE. UU. (Nasdaq-100)',
    role: 'Crecimiento y mayor beta',
  },
  EFA: {
    ticker: 'EFA',
    label: 'Desarrollados ex-EE. UU.',
    role: 'Diversificación geográfica',
  },
  TLT: {
    ticker: 'TLT',
    label: 'Bonos del Tesoro 20+ años',
    role: 'Duración larga y cobertura deflacionaria',
  },
  GLD: {
    ticker: 'GLD',
    label: 'Oro físico',
    role: 'Activo refugio ante inflación o estrés',
  },
  SHY: {
    ticker: 'SHY',
    label: 'Bonos del Tesoro 1–3 años',
    role: 'Alternativa defensiva / efectivo',
  },
};

/**
 * Stylized monthly total-return series (decimal form) from 2015-01 to 2024-12.
 * Each array contains 12 values (January through December) capturing the broad
 * regime character of that year without claiming to be an exact vendor feed.
 */
const ANNUAL_REGIME_RETURNS: Record<number, Record<AssetTicker, number[]>> = {
  // 2015: Flat, choppy equity market, modest bond & cash behavior
  2015: {
    SPY: [-0.03, 0.056, -0.016, 0.01, 0.013, -0.02, 0.023, -0.061, -0.026, 0.085, 0.004, -0.017],
    QQQ: [-0.021, 0.072, -0.024, 0.02, 0.022, -0.025, 0.044, -0.068, -0.023, 0.112, 0.005, -0.018],
    EFA: [0.008, 0.062, -0.017, 0.036, -0.007, -0.031, 0.019, -0.073, -0.051, 0.071, -0.016, -0.019],
    TLT: [0.097, -0.06, 0.014, -0.034, -0.019, -0.036, 0.045, 0.0, 0.014, -0.004, -0.006, -0.001],
    GLD: [0.08, -0.055, -0.024, 0.001, 0.004, -0.014, -0.066, 0.036, -0.019, 0.024, -0.068, -0.004],
    SHY: [0.004, -0.002, 0.002, 0.001, 0.001, 0.001, 0.0, 0.0, 0.002, -0.001, -0.002, -0.001],
  },
  // 2016: Early drawdown followed by post-election rebound
  2016: {
    SPY: [-0.05, -0.001, 0.067, 0.004, 0.017, 0.003, 0.036, 0.001, 0.0, -0.017, 0.037, 0.02],
    QQQ: [-0.069, -0.016, 0.068, -0.032, 0.042, -0.023, 0.071, 0.01, 0.022, -0.015, 0.004, 0.012],
    EFA: [-0.057, -0.03, 0.065, 0.024, -0.005, -0.028, 0.048, 0.008, 0.011, -0.024, -0.018, 0.033],
    TLT: [0.052, 0.031, 0.001, -0.006, 0.008, 0.069, 0.021, -0.008, -0.017, -0.044, -0.074, -0.005],
    GLD: [0.054, 0.108, -0.006, 0.048, -0.06, 0.088, 0.022, -0.032, 0.005, -0.03, -0.08, -0.021],
    SHY: [0.005, 0.001, 0.002, 0.001, 0.0, 0.006, 0.0, -0.001, 0.001, 0.0, -0.003, 0.0],
  },
  // 2017: Low-volatility synchronized bull market
  2017: {
    SPY: [0.018, 0.039, 0.001, 0.01, 0.014, 0.006, 0.021, 0.003, 0.02, 0.024, 0.031, 0.012],
    QQQ: [0.052, 0.044, 0.02, 0.027, 0.039, -0.024, 0.042, 0.02, -0.001, 0.046, 0.02, 0.005],
    EFA: [0.032, 0.012, 0.03, 0.022, 0.034, 0.002, 0.028, 0.0, 0.025, 0.017, 0.008, 0.015],
    TLT: [0.008, 0.016, -0.005, 0.016, 0.019, 0.008, -0.007, 0.034, -0.022, 0.001, 0.007, 0.018],
    GLD: [0.051, 0.032, -0.001, 0.014, 0.001, -0.022, 0.022, 0.041, -0.032, -0.008, 0.004, 0.022],
    SHY: [0.001, 0.0, 0.001, 0.001, 0.001, -0.001, 0.002, 0.002, -0.001, 0.0, -0.001, 0.0],
  },
  // 2018: Volmageddon Feb + sharp Q4 equity drawdown; cash/bonds resilient in Q4
  2018: {
    SPY: [0.056, -0.036, -0.027, 0.005, 0.024, 0.006, 0.037, 0.032, 0.006, -0.069, 0.019, -0.088],
    QQQ: [0.087, -0.013, -0.04, 0.004, 0.057, 0.01, 0.028, 0.058, -0.003, -0.086, -0.003, -0.089],
    EFA: [0.05, -0.047, -0.012, 0.015, -0.018, -0.014, 0.027, -0.02, 0.009, -0.08, -0.004, -0.048],
    TLT: [-0.033, -0.031, 0.028, -0.021, 0.019, 0.006, -0.014, 0.013, -0.028, -0.029, 0.019, 0.055],
    GLD: [0.032, -0.02, 0.005, -0.008, -0.012, -0.035, -0.022, -0.02, -0.009, 0.02, 0.006, 0.048],
    SHY: [-0.002, 0.0, 0.003, -0.001, 0.005, 0.001, 0.0, 0.004, -0.001, 0.002, 0.004, 0.008],
  },
  // 2019: Broad equity & bond rebound alongside gold rally
  2019: {
    SPY: [0.08, 0.032, 0.018, 0.041, -0.064, 0.07, 0.015, -0.017, 0.019, 0.022, 0.036, 0.029],
    QQQ: [0.091, 0.029, 0.038, 0.055, -0.082, 0.076, 0.023, -0.019, 0.008, 0.044, 0.041, 0.039],
    EFA: [0.074, 0.025, 0.006, 0.029, -0.049, 0.057, -0.023, -0.018, 0.029, 0.035, 0.012, 0.031],
    TLT: [0.005, -0.014, 0.054, -0.019, 0.067, 0.01, 0.002, 0.11, -0.025, -0.011, -0.005, -0.029],
    GLD: [0.031, -0.006, -0.016, -0.007, 0.018, 0.08, 0.004, 0.072, -0.032, 0.027, -0.033, 0.037],
    SHY: [0.003, 0.001, 0.006, 0.002, 0.008, 0.005, 0.0, 0.008, -0.001, 0.003, 0.001, 0.003],
  },
  // 2020: COVID crash (Feb-Mar) + massive V-recovery; TLT & GLD surge during crisis
  2020: {
    SPY: [0.0, -0.079, -0.125, 0.127, 0.048, 0.018, 0.059, 0.07, -0.037, -0.025, 0.109, 0.037],
    QQQ: [0.03, -0.06, -0.074, 0.15, 0.066, 0.062, 0.073, 0.109, -0.058, -0.03, 0.112, 0.049],
    EFA: [-0.02, -0.088, -0.133, 0.065, 0.048, 0.031, 0.025, 0.051, -0.021, -0.036, 0.145, 0.051],
    TLT: [0.076, 0.067, 0.063, 0.012, -0.018, 0.003, 0.044, -0.05, 0.008, -0.034, 0.016, -0.013],
    GLD: [0.047, -0.005, -0.004, 0.069, 0.027, 0.029, 0.108, -0.003, -0.041, -0.005, -0.055, 0.069],
    SHY: [0.006, 0.01, 0.013, 0.001, 0.001, 0.001, 0.001, 0.0, 0.0, -0.001, 0.0, 0.001],
  },
  // 2021: Strong equity bull, rate pressures weighing on long Treasuries
  2021: {
    SPY: [-0.01, 0.028, 0.045, 0.053, 0.007, 0.022, 0.024, 0.03, -0.047, 0.07, -0.008, 0.046],
    QQQ: [0.003, -0.001, 0.017, 0.059, -0.012, 0.063, 0.029, 0.042, -0.057, 0.079, 0.02, 0.012],
    EFA: [-0.01, 0.022, 0.025, 0.03, 0.035, -0.01, 0.008, 0.015, -0.029, 0.025, -0.045, 0.049],
    TLT: [-0.036, -0.057, -0.05, 0.025, 0.0, 0.036, 0.037, -0.002, -0.029, 0.025, 0.027, -0.019],
    GLD: [-0.027, -0.062, -0.015, 0.035, 0.078, -0.072, 0.025, 0.0, -0.032, 0.015, -0.005, 0.03],
    SHY: [0.0, -0.001, 0.0, 0.001, 0.001, -0.002, 0.002, 0.0, -0.001, -0.003, 0.0, -0.002],
  },
  // 2022: Inflation & rate-hike shock — both stocks & long bonds fall; GLD & SHY hold up
  2022: {
    SPY: [-0.053, -0.03, 0.038, -0.088, 0.002, -0.083, 0.092, -0.041, -0.092, 0.081, 0.056, -0.058],
    QQQ: [-0.087, -0.045, 0.047, -0.136, -0.016, -0.089, 0.125, -0.051, -0.105, 0.04, 0.055, -0.09],
    EFA: [-0.045, -0.028, 0.006, -0.067, 0.02, -0.091, 0.051, -0.062, -0.094, 0.059, 0.131, -0.018],
    TLT: [-0.039, -0.017, -0.055, -0.095, -0.02, -0.012, 0.024, -0.045, -0.082, -0.059, 0.072, -0.025],
    GLD: [-0.018, 0.062, 0.014, -0.022, -0.032, -0.017, -0.024, -0.029, -0.031, -0.017, 0.083, 0.032],
    SHY: [-0.007, -0.004, -0.014, -0.005, 0.006, -0.006, 0.004, -0.008, -0.012, -0.001, 0.006, 0.002],
  },
  // 2023: AI-led tech surge, equity recovery, volatile long bonds, positive T-bill yields
  2023: {
    SPY: [0.063, -0.025, 0.037, 0.016, 0.005, 0.065, 0.033, -0.016, -0.047, -0.022, 0.091, 0.046],
    QQQ: [0.106, -0.004, 0.095, 0.005, 0.079, 0.063, 0.038, -0.015, -0.051, -0.021, 0.108, 0.056],
    EFA: [0.089, -0.031, 0.031, 0.03, -0.04, 0.045, 0.027, -0.04, -0.035, -0.041, 0.083, 0.055],
    TLT: [0.076, -0.048, 0.049, 0.003, -0.029, -0.002, -0.026, -0.028, -0.079, -0.054, 0.099, 0.087],
    GLD: [0.058, -0.053, 0.078, 0.011, -0.014, -0.023, 0.023, -0.013, -0.048, 0.073, 0.026, 0.013],
    SHY: [0.006, -0.007, 0.015, 0.003, -0.003, -0.005, 0.003, 0.002, -0.001, 0.003, 0.01, 0.012],
  },
  // 2024: Continued equity & gold rally, elevated cash yields, choppy long bonds
  2024: {
    SPY: [0.016, 0.052, 0.033, -0.04, 0.051, 0.035, 0.012, 0.023, 0.021, -0.009, 0.06, -0.024],
    QQQ: [0.018, 0.053, 0.012, -0.044, 0.062, 0.064, -0.017, 0.011, 0.026, -0.008, 0.054, 0.005],
    EFA: [0.004, 0.03, 0.034, -0.032, 0.05, -0.018, 0.026, 0.033, 0.008, -0.053, 0.004, -0.029],
    TLT: [-0.022, -0.023, 0.008, -0.064, 0.029, 0.018, 0.036, 0.018, 0.019, -0.055, 0.02, -0.061],
    GLD: [-0.012, 0.002, 0.09, 0.028, 0.017, -0.001, 0.052, 0.023, 0.052, 0.042, -0.036, -0.009],
    SHY: [0.004, -0.004, 0.003, -0.003, 0.007, 0.006, 0.012, 0.009, 0.008, -0.006, 0.003, 0.002],
  },
};

function buildMonthlyData(): MonthlyReturnRow[] {
  const rows: MonthlyReturnRow[] = [];
  for (let year = 2015; year <= 2024; year++) {
    const yearData = ANNUAL_REGIME_RETURNS[year];
    for (let monthIdx = 0; monthIdx < 12; monthIdx++) {
      const monthStr = String(monthIdx + 1).padStart(2, '0');
      rows.push({
        date: `${year}-${monthStr}`,
        returns: {
          SPY: yearData.SPY[monthIdx],
          QQQ: yearData.QQQ[monthIdx],
          EFA: yearData.EFA[monthIdx],
          TLT: yearData.TLT[monthIdx],
          GLD: yearData.GLD[monthIdx],
          SHY: yearData.SHY[monthIdx],
        },
      });
    }
  }
  return rows;
}

export const MONTHLY_DATA: MonthlyReturnRow[] = buildMonthlyData();

const TRANSACTION_COST_PER_LEG = 0.0005; // 5 bps per turnover leg
const TREND_SMA_MONTHS = 10;
const VOL_LOOKBACK_MONTHS = 6;
const EVALUATION_START_INDEX = 12; // Consistent 2016-01..2024-12 window across 3m/6m/12m

function sampleStdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((acc, v) => acc + v, 0) / values.length;
  const variance = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (values.length - 1);
  return Math.sqrt(variance);
}

function emptyWeights(): Record<AssetTicker, number> {
  return { SPY: 0, QQQ: 0, EFA: 0, TLT: 0, GLD: 0, SHY: 0 };
}

function formatHoldingsLabel(weights: Record<AssetTicker, number>): string {
  const parts = ALL_TICKERS.filter((t) => weights[t] > 0.005)
    .sort((a, b) => weights[b] - weights[a])
    .map((t) => `${t} ${Math.round(weights[t] * 100)}%`);
  return parts.length > 0 ? parts.join(' / ') : 'SHY 100%';
}

function buildPriceIndexSeries(data: MonthlyReturnRow[]): Record<AssetTicker, number[]> {
  // Index 0 represents end of t-1 before data[0] (base 100).
  // Index t represents end of month data[t - 1].
  const prices: Record<AssetTicker, number[]> = {
    SPY: [100],
    QQQ: [100],
    EFA: [100],
    TLT: [100],
    GLD: [100],
    SHY: [100],
  };

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    for (const ticker of ALL_TICKERS) {
      prices[ticker].push(prices[ticker][i] * (1 + row.returns[ticker]));
    }
  }

  return prices;
}

/**
 * Runs the stylized Dual Momentum ETF rotation backtest with STRICT anti-look-ahead discipline.
 *
 * Unified M4 rule (`Top 2 → filtro → SHY`) at month `t`:
 * - Momentum return is computed strictly from close[t - 1 - lookbackMonths] to close[t - 1].
 * - First rank the 5 risk ETFs by trailing momentum and select the Top 2 slots.
 * - Then filter each of those 2 slots independently:
 *   - Absolute momentum (`momentumReturn > shyMomentum`, through end of month t - 1) is ALWAYS active.
 *   - Trend filter (`close[t - 1] > SMA_10_months[t - 1]`) is toggled independently by `useTrendFilter`.
 * - Allocation: 2 pass → inverse-vol (6m trailing returns through t - 1) or 50/50 equal weight;
 *   1 passes → 50% passing ETF + 50% SHY (NEVER promote #3); 0 pass → 100% SHY.
 * - Resulting weights are applied to month `t`'s return, net of 5 bps per turnover leg.
 */
export function runMomentumBacktest(
  options: MomentumBacktestOptions,
  dataset: MonthlyReturnRow[] = MONTHLY_DATA,
): MomentumBacktestResult {
  const { lookbackMonths, useTrendFilter, sizing } = options;
  const prices = buildPriceIndexSeries(dataset);
  const startIndex = Math.min(
    Math.max(EVALUATION_START_INDEX, lookbackMonths),
    Math.max(0, dataset.length),
  );

  const initialCapital = 10000;
  let strategyEquity = initialCapital;
  let spyEquity = initialCapital;
  let prevWeights = emptyWeights();
  prevWeights.SHY = 1;

  let cumulativeOneWayTurnover = 0;
  let cumulativeCashWeight = 0;

  const dates: string[] = [];
  const strategyCurve: number[] = [initialCapital];
  const spyCurve: number[] = [initialCapital];
  const holdingsLabels: string[] = [];

  for (let t = startIndex; t < dataset.length; t++) {
    // Note: prices[ticker][t] stores the close at the END of month dataset[t - 1].
    const shyClosePrev = prices.SHY[t];
    const shyCloseLookback = prices.SHY[t - lookbackMonths];
    const shyMomentum = shyCloseLookback > 0 ? shyClosePrev / shyCloseLookback - 1 : 0;

    // Signal strictly uses information available at the END of month t - 1.
    const scored = RISK_TICKERS.map((ticker) => {
      const closePrev = prices[ticker][t]; // end of month t - 1
      const closeLookback = prices[ticker][t - lookbackMonths];
      const momentumReturn = closeLookback > 0 ? closePrev / closeLookback - 1 : -1;

      const smaSliceStart = Math.max(0, t - TREND_SMA_MONTHS + 1);
      const smaSlice = prices[ticker].slice(smaSliceStart, t + 1);
      const sma10 = smaSlice.reduce((acc, v) => acc + v, 0) / smaSlice.length;

      const passesAbs = momentumReturn > shyMomentum;
      const passesTrend = closePrev > sma10;

      const volStart = Math.max(0, t - VOL_LOOKBACK_MONTHS);
      const trailingReturns = dataset.slice(volStart, t).map((row) => row.returns[ticker]);
      const vol = Math.max(sampleStdDev(trailingReturns), 0.005);

      return { ticker, momentumReturn, passesAbs, passesTrend, vol };
    });

    const top2 = [...scored]
      .sort((a, b) => b.momentumReturn - a.momentumReturn)
      .slice(0, 2);
    const selected = top2.filter(
      (item) => item.passesAbs && (!useTrendFilter || item.passesTrend),
    );

    const targetWeights = emptyWeights();
    if (selected.length === 0) {
      targetWeights.SHY = 1;
    } else if (selected.length === 1) {
      targetWeights[selected[0].ticker] = 0.5;
      targetWeights.SHY = 0.5;
    } else if (sizing === 'equal-weight') {
      targetWeights[selected[0].ticker] = 0.5;
      targetWeights[selected[1].ticker] = 0.5;
    } else {
      const invVol0 = 1 / selected[0].vol;
      const invVol1 = 1 / selected[1].vol;
      const invVolSum = invVol0 + invVol1;
      targetWeights[selected[0].ticker] = invVol0 / invVolSum;
      targetWeights[selected[1].ticker] = invVol1 / invVolSum;
    }

    // Turnover legs measured against drifted prior weights (5 bps per leg).
    const legTurnover = ALL_TICKERS.reduce(
      (sum, ticker) => sum + Math.abs(targetWeights[ticker] - prevWeights[ticker]),
      0,
    );
    const txCost = legTurnover * TRANSACTION_COST_PER_LEG;
    cumulativeOneWayTurnover += legTurnover * 0.5;
    cumulativeCashWeight += targetWeights.SHY;

    // Apply weights computed at t - 1 to month t's realized return.
    const row = dataset[t];
    const grossStrategyReturn = ALL_TICKERS.reduce(
      (sum, ticker) => sum + targetWeights[ticker] * row.returns[ticker],
      0,
    );
    const netStrategyReturn = Math.max(-0.95, grossStrategyReturn - txCost);

    strategyEquity *= 1 + netStrategyReturn;
    spyEquity *= 1 + row.returns.SPY;

    // Drift weights after month t so next month's turnover reflects reality.
    const nextDrifted = emptyWeights();
    const denom = 1 + grossStrategyReturn;
    if (denom > 0) {
      for (const ticker of ALL_TICKERS) {
        nextDrifted[ticker] = (targetWeights[ticker] * (1 + row.returns[ticker])) / denom;
      }
      prevWeights = nextDrifted;
    } else {
      prevWeights = targetWeights;
    }

    dates.push(row.date);
    strategyCurve.push(round2(strategyEquity));
    spyCurve.push(round2(spyEquity));
    holdingsLabels.push(formatHoldingsLabel(targetWeights));
  }

  const strategyUnderwater = computeUnderwaterSeries(strategyCurve);
  const spyUnderwater = computeUnderwaterSeries(spyCurve);

  const points: BacktestPoint[] = dates.map((date, idx) => ({
    date,
    strategyEquity: strategyCurve[idx + 1],
    spyEquity: spyCurve[idx + 1],
    strategyDrawdown: strategyUnderwater[idx + 1],
    spyDrawdown: spyUnderwater[idx + 1],
    holdingsLabel: holdingsLabels[idx],
  }));

  const evalMonths = Math.max(1, dates.length);
  const years = evalMonths / 12;

  return {
    points,
    strategyMetrics: calculatePerformanceMetrics(strategyCurve, 12, 0.02),
    spyMetrics: calculatePerformanceMetrics(spyCurve, 12, 0.02),
    annualTurnoverPct: round1((cumulativeOneWayTurnover / years) * 100),
    monthsInCashPct: round1((cumulativeCashWeight / evalMonths) * 100),
  };
}

function round1(value: number): number {
  return Math.round((value + Number.EPSILON) * 10) / 10;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
