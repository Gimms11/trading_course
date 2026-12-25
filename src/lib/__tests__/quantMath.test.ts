import { describe, expect, it } from 'vitest';
import {
  buildDrawdownCurve,
  calculateDrawdownRecovery,
  calculatePerformanceMetrics,
  compareSimpleVsLogReturns,
  computeUnderwaterSeries,
  simulateCompoundPaths,
  simulateFrictionImpact,
} from '../quantMath';

describe('quantMath', () => {
  it('calculateDrawdownRecovery returns exact asymmetric recovery gain', () => {
    const fifty = calculateDrawdownRecovery(50);
    expect(fifty.requiredGainPct).toBeCloseTo(100, 6);
    expect(fifty.remainingCapital).toBeCloseTo(5000, 4);
    expect(fifty.yearsAt8Pct).toBeGreaterThan(8.9);
    expect(fifty.yearsAt8Pct).toBeLessThan(9.1);
    expect(fifty.yearsAt12Pct).toBeGreaterThan(6.0);
    expect(fifty.yearsAt12Pct).toBeLessThan(6.2);

    const zero = calculateDrawdownRecovery(0);
    expect(zero.requiredGainPct).toBe(0);
    expect(zero.yearsAt8Pct).toBe(0);
  });

  it('calculateDrawdownRecovery clamps extreme inputs safely', () => {
    const high = calculateDrawdownRecovery(99);
    expect(Number.isFinite(high.requiredGainPct)).toBe(true);
    expect(high.drawdownPct).toBe(95);
    const low = calculateDrawdownRecovery(-20);
    expect(low.drawdownPct).toBe(0);
  });

  it('buildDrawdownCurve generates monotonically increasing recovery points', () => {
    const curve = buildDrawdownCurve();
    expect(curve.length).toBeGreaterThan(10);
    for (let i = 1; i < curve.length; i++) {
      expect(curve[i].requiredGainPct).toBeGreaterThan(curve[i - 1].requiredGainPct);
    }
  });

  it('compareSimpleVsLogReturns demonstrates exact compounding and log additivity', () => {
    const result = compareSimpleVsLogReturns(50, -50, 10000);
    expect(result.naiveSumPct).toBeCloseTo(0, 6);
    expect(result.compoundReturnPct).toBeCloseTo(-25, 6);
    expect(result.finalCapital).toBeCloseTo(7500, 4);
    expect(result.logSumPct).toBeCloseTo(Math.log(0.75) * 100, 2);
    expect(result.points).toHaveLength(3);
    expect(result.points[2].compoundEquity).toBeCloseTo(7500, 4);
    expect(result.points[2].naiveEquity).toBeCloseTo(10000, 4);
  });

  it('simulateCompoundPaths demonstrates volatility drag with deterministic paths', () => {
    const resA = simulateCompoundPaths({ initialCapital: 10000, years: 10, annualReturnPct: 10, annualVolPct: 25 });
    const resB = simulateCompoundPaths({ initialCapital: 10000, years: 10, annualReturnPct: 10, annualVolPct: 25 });
    expect(resA).toEqual(resB);
    expect(resA.points).toHaveLength(11);
    expect(resA.expectedGeometricReturnPct).toBeLessThan(resA.arithmeticReturnPct);
    expect(resA.volatileFinalCapital).toBeLessThan(resA.smoothFinalCapital);
  });

  it('simulateCompoundPaths preserves volatility drag on odd horizons like 15-year Bono estable', () => {
    const bond = simulateCompoundPaths({
      initialCapital: 10000,
      years: 15,
      annualReturnPct: 5,
      annualVolPct: 5,
    });
    expect(bond.points).toHaveLength(16);
    expect(bond.volatileFinalCapital).toBeLessThan(bond.smoothFinalCapital);
    expect(bond.volatilityDragPct).toBeGreaterThan(0);
    expect(bond.expectedGeometricReturnPct).toBeLessThan(bond.arithmeticReturnPct);
  });

  it('simulateFrictionImpact degrades net equity more with higher slippage and daily frequency', () => {
    const lowFriction = simulateFrictionImpact({
      slippageBps: 2,
      frequency: 'monthly',
      commissionPerOrder: 0,
      capital: 10000,
    });
    const highFriction = simulateFrictionImpact({
      slippageBps: 20,
      frequency: 'daily',
      commissionPerOrder: 5,
      capital: 10000,
    });
    expect(lowFriction.finalNetEquity).toBeGreaterThan(highFriction.finalNetEquity);
    expect(highFriction.annualDragBps).toBeGreaterThan(lowFriction.annualDragBps);
    expect(lowFriction.netCagrPct).toBeGreaterThan(highFriction.netCagrPct);
  });

  it('calculatePerformanceMetrics and computeUnderwaterSeries compute accurate stats', () => {
    const equity = [100, 110, 121, 96.8, 106.48];
    const metrics = calculatePerformanceMetrics(equity, 4);
    expect(metrics.totalReturnPct).toBeCloseTo(6.48, 2);
    expect(metrics.maxDrawdownPct).toBeCloseTo(-20, 2);
    expect(Number.isFinite(metrics.sharpe)).toBe(true);
    expect(Number.isFinite(metrics.calmar)).toBe(true);

    const underwater = computeUnderwaterSeries(equity);
    expect(underwater).toHaveLength(5);
    expect(underwater[0]).toBe(0);
    expect(underwater[3]).toBeCloseTo(-20, 4);
  });
});
