import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { buildDrawdownCurve, calculateDrawdownRecovery } from '../../lib/quantMath';

const QUICK_DRAWDOWNS = [
  { value: 25, label: '−25% · SPY 2022' },
  { value: 34, label: '−34% · COVID 2020' },
  { value: 55, label: '−55% · Crisis 2008 (GFC)' },
  { value: 80, label: '−80% · QQQ 2000' },
];
const TABLE_DRAWDOWNS = [10, 20, 30, 50, 75, 80];

function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: { drawdownPct: number; requiredGainPct: number } }>;
}

function RecoveryTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) return null;
  const pt = payload[0].payload;
  return (
    <div className="rounded-lg border border-[#E2DFD7] bg-white px-3 py-2 shadow-sm">
      <p className="font-mono-quant text-xs text-[#52525B]">Caída: −{pt.drawdownPct}%</p>
      <p className="font-mono-quant mt-0.5 text-sm font-semibold text-[#9B2226]">
        Requiere +{pt.requiredGainPct.toFixed(1)}%
      </p>
    </div>
  );
}

export function DrawdownRecoveryLab() {
  const [drawdownPct, setDrawdownPct] = useState(50);

  const curve = useMemo(() => buildDrawdownCurve(), []);
  const current = useMemo(() => calculateDrawdownRecovery(drawdownPct, 10000), [drawdownPct]);
  const referenceRows = useMemo(
    () => TABLE_DRAWDOWNS.map((d) => calculateDrawdownRecovery(d, 10000)),
    [],
  );

  return (
    <div className="space-y-5 rounded-xl border border-[#E2DFD7] bg-white p-4 sm:p-6">
      <div className="rounded-lg bg-[#F4F2EC] p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="m2-drawdown" className="text-xs font-medium text-[#52525B]">
            Caída (Drawdown)
          </label>
          <span className="font-mono-quant text-base font-semibold text-[#9B2226]">
            −{drawdownPct}%
          </span>
        </div>
        <input
          id="m2-drawdown"
          type="range"
          min={5}
          max={85}
          step={1}
          value={drawdownPct}
          onChange={(e) => setDrawdownPct(Number(e.target.value))}
          className="quant-slider quant-slider-terracotta w-full"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_DRAWDOWNS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              aria-pressed={drawdownPct === preset.value}
              onClick={() => setDrawdownPct(preset.value)}
              className={`font-mono-quant rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                drawdownPct === preset.value
                  ? 'border-[#9B2226] bg-[#FBECEC] text-[#9B2226]'
                  : 'border-[#E2DFD7] bg-white text-[#52525B] hover:border-[#C9C4B8] hover:text-[#18181B]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[#E2DFD7] bg-[#F7F5F0]/60 p-3.5">
          <p className="text-xs text-[#5C5C66]">Capital restante de $10,000</p>
          <p className="font-mono-quant mt-1 text-lg font-semibold text-[#18181B]">
            {formatUsd(current.remainingCapital)}
          </p>
        </div>

        <div className="rounded-lg border border-[#E2DFD7] bg-[#F7F5F0]/60 p-3.5">
          <p className="text-xs text-[#5C5C66]">Ganancia requerida</p>
          <p className="font-mono-quant mt-1 text-lg font-semibold text-[#9B2226]">
            +{current.requiredGainPct.toFixed(1)}%
          </p>
        </div>

        <div className="rounded-lg border border-[#E2DFD7] bg-[#F7F5F0]/60 p-3.5">
          <p className="text-xs text-[#5C5C66]">Años al 8% CAGR</p>
          <p className="font-mono-quant mt-1 text-lg font-semibold text-[#8C6D46]">
            {current.yearsAt8Pct.toFixed(1)} años
          </p>
        </div>

        <div className="rounded-lg border border-[#E2DFD7] bg-[#F7F5F0]/60 p-3.5">
          <p className="text-xs text-[#5C5C66]">Años al 12% CAGR</p>
          <p className="font-mono-quant mt-1 text-lg font-semibold text-[#1B4332]">
            {current.yearsAt12Pct.toFixed(1)} años
          </p>
        </div>
      </div>

      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={curve} margin={{ top: 12, right: 16, left: 4, bottom: 4 }}>
            <defs>
              <linearGradient id="ddFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#9B2226" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#9B2226" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#E8E5DD" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="drawdownPct"
              type="number"
              domain={[5, 85]}
              ticks={[5, 15, 25, 35, 45, 55, 65, 75, 85]}
              tick={{ fill: '#5C5C66', fontSize: 12 }}
              axisLine={{ stroke: '#E2DFD7' }}
              tickLine={false}
              tickFormatter={(v) => `−${v}%`}
            />
            <YAxis
              tick={{ fill: '#5C5C66', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={60}
              tickFormatter={(v) => `+${v}%`}
            />
            <Tooltip content={<RecoveryTooltip />} />
            <Area
              type="monotone"
              dataKey="requiredGainPct"
              stroke="#9B2226"
              strokeWidth={2}
              fill="url(#ddFill)"
            />
            <ReferenceDot
              x={current.drawdownPct}
              y={current.requiredGainPct}
              r={6}
              fill="#9B2226"
              stroke="#FFFFFF"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#E2DFD7]">
        <table className="w-full min-w-[460px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2DFD7] bg-[#F7F5F0] text-[#52525B]">
              <th className="px-3 py-2 font-medium">Caída</th>
              <th className="px-3 py-2 text-right font-medium">Restante ($10k)</th>
              <th className="px-3 py-2 text-right font-medium">Ganancia necesaria</th>
              <th className="px-3 py-2 text-right font-medium">Al 8% CAGR</th>
              <th className="px-3 py-2 text-right font-medium">Al 12% CAGR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E5DD] bg-white">
            {referenceRows.map((row) => {
              const isSelected = row.drawdownPct === drawdownPct;
              return (
                <tr
                  key={row.drawdownPct}
                  onClick={() => setDrawdownPct(row.drawdownPct)}
                  className={`cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#FBECEC]/70' : 'hover:bg-[#F7F5F0]/60'
                  }`}
                >
                  <td className="font-mono-quant px-3 py-2 font-semibold text-[#9B2226]">
                    −{row.drawdownPct}%
                  </td>
                  <td className="font-mono-quant px-3 py-2 text-right text-[#18181B]">
                    {formatUsd(row.remainingCapital)}
                  </td>
                  <td className="font-mono-quant px-3 py-2 text-right font-medium text-[#18181B]">
                    +{row.requiredGainPct.toFixed(1)}%
                  </td>
                  <td className="font-mono-quant px-3 py-2 text-right text-[#52525B]">
                    {row.yearsAt8Pct.toFixed(1)} a
                  </td>
                  <td className="font-mono-quant px-3 py-2 text-right text-[#52525B]">
                    {row.yearsAt12Pct.toFixed(1)} a
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="rounded-lg border border-[#E2DFD7] bg-[#F4F2EC] px-3.5 py-2.5 text-xs text-[#52525B]">
        <p className="mb-1.5 font-semibold text-[#18181B]">Experimenta en 60 segundos</p>
        <ul className="list-disc space-y-1 pl-4 leading-relaxed">
          <li>
            Salta de <strong className="text-[#18181B]">−25% · SPY 2022</strong> a{' '}
            <strong className="text-[#18181B]">−55% · Crisis 2008 (GFC)</strong> (Gran Crisis
            Financiera): la caída se multiplica por 2.2, pero la ganancia requerida casi se
            cuadruplica.
          </li>
          <li>
            Pulsa <strong className="text-[#18181B]">−80% · QQQ 2000</strong> y revisa cuántos años
            toma recuperar al <span className="font-mono-quant text-[#18181B]">8%</span> CAGR.
          </li>
        </ul>
      </div>
    </div>
  );
}
