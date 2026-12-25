export type RebalanceFrequency = 'daily' | 'weekly' | 'monthly' | 'quarterly';

export interface CompoundPathInput {
  initialCapital: number;
  years: number;
  annualReturnPct: number;
  annualVolPct: number;
}

export interface CompoundPathPoint {
  year: number;
  smoothEquity: number;
  volatileEquity: number;
}

export interface CompoundPathResult {
  points: CompoundPathPoint[];
  smoothFinalCapital: number;
  volatileFinalCapital: number;
  arithmeticReturnPct: number;
  expectedGeometricReturnPct: number;
  volatilityDragPct: number;
}

export interface ReturnsComparisonPoint {
  step: string;
  naiveEquity: number;
  compoundEquity: number;
  logReturnCumPct: number;
}

export interface ReturnsComparisonResult {
  move1Pct: number;
  move2Pct: number;
  naiveSumPct: number;
  compoundReturnPct: number;
  log1Pct: number;
  log2Pct: number;
  logSumPct: number;
  finalCapital: number;
  naiveFinalCapital: number;
  asymmetryGapPct: number;
  points: ReturnsComparisonPoint[];
}

export interface DrawdownRecoveryResult {
  drawdownPct: number;
  remainingCapital: number;
  requiredGainPct: number;
  yearsAt8Pct: number;
  yearsAt12Pct: number;
}

export interface DrawdownCurvePoint {
  drawdownPct: number;
  requiredGainPct: number;
}

export interface FrictionSimulationInput {
  slippageBps: number;
  frequency: RebalanceFrequency;
  commissionPerOrder: number;
  capital: number;
}

export interface FrictionCurvePoint {
  month: number;
  label: string;
  grossEquity: number;
  netEquity: number;
}

export interface FrictionSimulationResult {
  points: FrictionCurvePoint[];
  finalGrossEquity: number;
  finalNetEquity: number;
  grossCagrPct: number;
  netCagrPct: number;
  grossSharpe: number;
  netSharpe: number;
  annualTrades: number;
  annualTurnoverPct: number;
  annualDragBps: number;
  totalCostPaid: number;
}

export interface PerformanceMetrics {
  totalReturnPct: number;
  cagrPct: number;
  annualVolPct: number;
  sharpe: number;
  maxDrawdownPct: number;
  calmar: number;
}

const REBALANCE_TRADES_PER_YEAR: Record<RebalanceFrequency, number> = {
  daily: 252,
  weekly: 52,
  monthly: 12,
  quarterly: 4,
};

const TURNOVER_PER_REBALANCE: Record<RebalanceFrequency, number> = {
  daily: 0.14,
  weekly: 0.28,
  monthly: 0.55,
  quarterly: 0.85,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Simulates a smooth compounding curve vs a deterministic curve with paired symmetric
 * intra-year shocks (±sigma/sqrt(2)), preserving the equivalent mean return while
 * exhibiting exact variance drain (-sigma^2 / 2) for every integer year >= 1.
 */
export function simulateCompoundPaths(input: CompoundPathInput): CompoundPathResult {
  const initialCapital = Math.max(100, input.initialCapital);
  const years = clamp(Math.round(input.years), 1, 30);
  const mu = clamp(input.annualReturnPct / 100, -0.95, 2);
  const sigma = clamp(input.annualVolPct / 100, 0, 0.7);

  // Two symmetric half-year steps around the equivalent semi-annual rate `g` ensure:
  // - Smooth annual factor: (1 + g)^2 === 1 + mu
  // - Volatile annual factor: (1 + g + volShock) * (1 + g - volShock) = (1 + mu) - volShock^2
  // which is strictly less than `1 + mu` whenever sigma > 0, for every year >= 1.
  const g = Math.pow(1 + mu, 0.5) - 1;
  const volShock = Math.min(sigma / Math.SQRT2, 0.9);
  const r1 = Math.max(-0.95, g + volShock);
  const r2 = Math.max(-0.95, g - volShock);
  const annualSmoothFactor = 1 + mu;
  const annualVolatileFactor = (1 + r1) * (1 + r2);

  const points: CompoundPathPoint[] = [
    {
      year: 0,
      smoothEquity: round2(initialCapital),
      volatileEquity: round2(initialCapital),
    },
  ];

  let smoothEquity = initialCapital;
  let volatileEquity = initialCapital;

  for (let year = 1; year <= years; year++) {
    smoothEquity *= annualSmoothFactor;
    volatileEquity *= annualVolatileFactor;

    points.push({
      year,
      smoothEquity: round2(smoothEquity),
      volatileEquity: round2(volatileEquity),
    });
  }

  const expectedGeometricReturnPct = round2((Math.max(0.01, annualVolatileFactor) - 1) * 100);
  const volatilityDragPct = round2(mu * 100 - expectedGeometricReturnPct);

  return {
    points,
    smoothFinalCapital: round2(smoothEquity),
    volatileFinalCapital: round2(volatileEquity),
    arithmeticReturnPct: round2(mu * 100),
    expectedGeometricReturnPct,
    volatilityDragPct,
  };
}

/**
 * Compares naive addition of simple returns, exact compound simple returns,
 * and additive logarithmic returns over two consecutive market moves.
 */
export function compareSimpleVsLogReturns(
  move1Pct: number,
  move2Pct: number,
  initialCapital = 10000,
): ReturnsComparisonResult {
  const r1 = clamp(move1Pct, -95, 200) / 100;
  const r2 = clamp(move2Pct, -95, 200) / 100;

  const naiveSumPct = (r1 + r2) * 100;
  const compoundFactor = (1 + r1) * (1 + r2);
  const compoundReturnPct = (compoundFactor - 1) * 100;

  const log1 = Math.log(1 + r1);
  const log2 = Math.log(1 + r2);
  const logSum = log1 + log2;

  const step1Capital = initialCapital * (1 + r1);
  const finalCapital = initialCapital * compoundFactor;
  const naiveFinalCapital = initialCapital * (1 + r1 + r2);

  return {
    move1Pct: r1 * 100,
    move2Pct: r2 * 100,
    naiveSumPct: round2(naiveSumPct),
    compoundReturnPct: round2(compoundReturnPct),
    log1Pct: round2(log1 * 100),
    log2Pct: round2(log2 * 100),
    logSumPct: round2(logSum * 100),
    finalCapital: round2(finalCapital),
    naiveFinalCapital: round2(naiveFinalCapital),
    asymmetryGapPct: round2(naiveSumPct - compoundReturnPct),
    points: [
      {
        step: 'Inicio',
        naiveEquity: round2(initialCapital),
        compoundEquity: round2(initialCapital),
        logReturnCumPct: 0,
      },
      {
        step: 'Movimiento 1',
        naiveEquity: round2(step1Capital),
        compoundEquity: round2(step1Capital),
        logReturnCumPct: round2(log1 * 100),
      },
      {
        step: 'Movimiento 2',
        naiveEquity: round2(naiveFinalCapital),
        compoundEquity: round2(finalCapital),
        logReturnCumPct: round2(logSum * 100),
      },
    ],
  };
}

/**
 * Computes the exact percentage gain required to recover from a drawdown
 * and the years needed at 8% and 12% annualized compound return.
 */
export function calculateDrawdownRecovery(
  drawdownPct: number,
  initialCapital = 10000,
): DrawdownRecoveryResult {
  const safeDrawdownPct = clamp(drawdownPct, 0, 95);
  const d = safeDrawdownPct / 100;
  const requiredGain = d === 0 ? 0 : d / (1 - d);
  const remainingCapital = initialCapital * (1 - d);

  const yearsAt8Pct = requiredGain === 0 ? 0 : Math.log(1 + requiredGain) / Math.log(1.08);
  const yearsAt12Pct = requiredGain === 0 ? 0 : Math.log(1 + requiredGain) / Math.log(1.12);

  return {
    drawdownPct: safeDrawdownPct,
    remainingCapital: round2(remainingCapital),
    requiredGainPct: round2(requiredGain * 100),
    yearsAt8Pct: round2(yearsAt8Pct),
    yearsAt12Pct: round2(yearsAt12Pct),
  };
}

export function buildDrawdownCurve(): DrawdownCurvePoint[] {
  const points: DrawdownCurvePoint[] = [];
  for (let d = 5; d <= 85; d += 5) {
    points.push({
      drawdownPct: d,
      requiredGainPct: calculateDrawdownRecovery(d).requiredGainPct,
    });
  }
  return points;
}

/**
 * Deterministic 60-month baseline returns representing a stylized gross momentum strategy.
 */
function buildStylizedGrossMonthlyReturns(months: number): number[] {
  const returns: number[] = [];
  for (let m = 0; m < months; m++) {
    // Smooth macro cycles around ~1.0% monthly gross mean with mild volatility (~3.2%).
    const cycleA = Math.sin((m / 12) * Math.PI * 1.15) * 0.022;
    const cycleB = Math.cos((m / 7) * Math.PI) * 0.014;
    const dip = m === 14 || m === 15 || m === 41 ? -0.028 : 0;
    returns.push(0.0102 + cycleA + cycleB + dip);
  }
  return returns;
}

/**
 * Simulates the cumulative degradation caused by slippage, rebalance frequency,
 * and fixed per-order commissions over a 5-year (60-month) horizon.
 */
export function simulateFrictionImpact(input: FrictionSimulationInput): FrictionSimulationResult {
  const months = 60;
  const capital = Math.max(1000, input.capital);
  const slippageRate = clamp(input.slippageBps, 0, 100) / 10000;
  const commissionPerOrder = clamp(input.commissionPerOrder, 0, 50);
  const eventsPerYear = REBALANCE_TRADES_PER_YEAR[input.frequency];
  const turnoverPerEvent = TURNOVER_PER_REBALANCE[input.frequency];
  const annualTurnover = eventsPerYear * turnoverPerEvent;
  const ordersPerEvent = 2; // 1 sell + 1 buy leg per rebalance event

  const grossMonthlyReturns = buildStylizedGrossMonthlyReturns(months);
  const netMonthlyReturns: number[] = [];

  const points: FrictionCurvePoint[] = [
    { month: 0, label: 'Año 0', grossEquity: round2(capital), netEquity: round2(capital) },
  ];

  let grossEquity = capital;
  let netEquity = capital;
  let totalCostPaid = 0;

  for (let m = 1; m <= months; m++) {
    const rGross = grossMonthlyReturns[m - 1];
    grossEquity *= 1 + rGross;

    // Monthly proportional slippage + commission cost
    const monthlyTurnover = annualTurnover / 12;
    const monthlySlippageCost = netEquity * monthlyTurnover * slippageRate;
    const monthlyCommissionCost = (eventsPerYear / 12) * ordersPerEvent * commissionPerOrder;
    const monthlyTotalCost = monthlySlippageCost + monthlyCommissionCost;
    const effectiveCost = Math.min(netEquity, monthlyTotalCost);
    const monthlyCostRate = netEquity > 0 ? effectiveCost / netEquity : 0;

    const rNet = Math.max(-0.95, rGross - monthlyCostRate);
    netEquity *= 1 + rNet;
    totalCostPaid += effectiveCost;
    netMonthlyReturns.push(rNet);

    const yearMarker = m % 12 === 0 ? `Año ${m / 12}` : `M${m}`;
    points.push({
      month: m,
      label: yearMarker,
      grossEquity: round2(grossEquity),
      netEquity: round2(netEquity),
    });
  }

  const grossMetrics = calculatePerformanceMetrics(
    points.map((p) => p.grossEquity),
    12,
  );
  const netMetrics = calculatePerformanceMetrics(
    points.map((p) => p.netEquity),
    12,
  );

  return {
    points,
    finalGrossEquity: round2(grossEquity),
    finalNetEquity: round2(netEquity),
    grossCagrPct: grossMetrics.cagrPct,
    netCagrPct: netMetrics.cagrPct,
    grossSharpe: grossMetrics.sharpe,
    netSharpe: netMetrics.sharpe,
    annualTrades: eventsPerYear * ordersPerEvent,
    annualTurnoverPct: round2(annualTurnover * 100),
    annualDragBps: Math.round((grossMetrics.cagrPct - netMetrics.cagrPct) * 100),
    totalCostPaid: round2(totalCostPaid),
  };
}

export function computeUnderwaterSeries(equityCurve: number[]): number[] {
  if (equityCurve.length === 0) return [];
  let peak = equityCurve[0];
  return equityCurve.map((val) => {
    if (val > peak) peak = val;
    if (peak <= 0) return 0;
    return round2(((val - peak) / peak) * 100);
  });
}

export function calculatePerformanceMetrics(
  equityCurve: number[],
  periodsPerYear = 12,
  riskFreeAnnualRate = 0.02,
): PerformanceMetrics {
  if (equityCurve.length < 2 || equityCurve[0] <= 0) {
    return {
      totalReturnPct: 0,
      cagrPct: 0,
      annualVolPct: 0,
      sharpe: 0,
      maxDrawdownPct: 0,
      calmar: 0,
    };
  }

  const returns: number[] = [];
  for (let i = 1; i < equityCurve.length; i++) {
    const prev = equityCurve[i - 1];
    returns.push(prev > 0 ? (equityCurve[i] - prev) / prev : 0);
  }

  const start = equityCurve[0];
  const end = equityCurve[equityCurve.length - 1];
  const years = returns.length / periodsPerYear;
  const totalReturn = end / start - 1;
  const cagr = years > 0 && end > 0 ? Math.pow(end / start, 1 / years) - 1 : 0;

  const meanReturn = returns.reduce((acc, r) => acc + r, 0) / returns.length;
  const variance =
    returns.length > 1
      ? returns.reduce((acc, r) => acc + Math.pow(r - meanReturn, 2), 0) / (returns.length - 1)
      : 0;
  const stdDev = Math.sqrt(variance);
  const annualVol = stdDev * Math.sqrt(periodsPerYear);

  const rfPerPeriod = riskFreeAnnualRate / periodsPerYear;
  const sharpe = stdDev > 0 ? ((meanReturn - rfPerPeriod) / stdDev) * Math.sqrt(periodsPerYear) : 0;

  const underwater = computeUnderwaterSeries(equityCurve);
  const maxDrawdownPct = Math.min(0, ...underwater);
  const calmar = maxDrawdownPct < 0 ? (cagr * 100) / Math.abs(maxDrawdownPct) : 0;

  return {
    totalReturnPct: round2(totalReturn * 100),
    cagrPct: round2(cagr * 100),
    annualVolPct: round2(annualVol * 100),
    sharpe: round2(sharpe),
    maxDrawdownPct: round2(maxDrawdownPct),
    calmar: round2(calmar),
  };
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
