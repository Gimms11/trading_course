import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  simulateFrictionImpact,
  type FrictionCurvePoint,
  type RebalanceFrequency,
} from '../../lib/quantMath';

const FREQUENCY_OPTIONS: { id: RebalanceFrequency; label: string }[] = [
  { id: 'daily', label: 'Diario' },
  { id: 'weekly', label: 'Semanal' },
  { id: 'monthly', label: 'Mensual' },
  { id: 'quarterly', label: 'Trimestral' },
];

const CAPITAL_OPTIONS = [5000, 10000, 50000];

function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string; payload?: FrictionCurvePoint }>;
  label?: string | number;
}

function FrictionTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-[#E2DFD7] bg-white px-3 py-2 shadow-sm">
      <p className="mb-1 text-xs font-medium text-[#52525B]">{label}</p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-[#52525B]">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-mono-quant font-medium text-[#18181B]">
              {formatUsd(entry.value ?? 0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FrictionSimulatorLab() {
  const [slippageBps, setSlippageBps] = useState(10);
  const [frequency, setFrequency] = useState<RebalanceFrequency>('monthly');
  const [commissionPerOrder, setCommissionPerOrder] = useState(1);
  const [capital, setCapital] = useState(10000);

  const result = useMemo(
    () =>
      simulateFrictionImpact({
        slippageBps,
        frequency,
        commissionPerOrder,
        capital,
      }),
    [slippageBps, frequency, commissionPerOrder, capital],
  );

  return (
    <div className="space-y-5 rounded-xl border border-[#E2DFD7] bg-white p-4 sm:p-6">
      <div className="grid gap-4 rounded-lg bg-[#F4F2EC] p-4 sm:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <label htmlFor="m3-slippage" className="font-medium text-[#52525B]">
              Slippage por operación
            </label>
            <span className="font-mono-quant font-semibold text-[#9B2226]">{slippageBps} bps</span>
          </div>
          <input
            id="m3-slippage"
            type="range"
            min={0}
            max={40}
            step={1}
            value={slippageBps}
            onChange={(e) => setSlippageBps(Number(e.target.value))}
            className="quant-slider quant-slider-terracotta w-full"
          />
          <p className="mt-1 text-[11px] text-[#5C5C66]">
            100 bps = 1.00% por tramo de rotación (round-trip = 2×).
          </p>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <label htmlFor="m3-commission" className="font-medium text-[#52525B]">
              Comisión por orden
            </label>
            <span className="font-mono-quant font-semibold text-[#18181B]">
              ${commissionPerOrder.toFixed(0)}
            </span>
          </div>
          <input
            id="m3-commission"
            type="range"
            min={0}
            max={10}
            step={1}
            value={commissionPerOrder}
            onChange={(e) => setCommissionPerOrder(Number(e.target.value))}
            className="quant-slider w-full"
          />
          <p className="mt-1 text-[11px] text-[#5C5C66]">2 órdenes por evento (venta + compra).</p>
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-[#52525B]">Frecuencia de rebalanceo</p>
          <div className="flex flex-wrap gap-1.5">
            {FREQUENCY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={frequency === opt.id}
                onClick={() => setFrequency(opt.id)}
                className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  frequency === opt.id
                    ? 'border-[#1B4332] bg-[#1B4332] text-white'
                    : 'border-[#E2DFD7] bg-white text-[#52525B] hover:border-[#C9C4B8] hover:text-[#18181B]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-[#52525B]">Capital inicial</p>
          <div className="flex flex-wrap gap-1.5">
            {CAPITAL_OPTIONS.map((amount) => (
              <button
                key={amount}
                type="button"
                aria-pressed={capital === amount}
                onClick={() => setCapital(amount)}
                className={`font-mono-quant rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  capital === amount
                    ? 'border-[#1B4332] bg-[#EAF2EE] text-[#1B4332]'
                    : 'border-[#E2DFD7] bg-white text-[#52525B] hover:border-[#C9C4B8] hover:text-[#18181B]'
                }`}
              >
                {formatUsd(amount)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[#E2DFD7] bg-[#F7F5F0]/60 p-3.5">
          <p className="text-xs text-[#5C5C66]">CAGR bruto vs neto</p>
          <p className="font-mono-quant mt-1 text-base font-semibold text-[#18181B]">
            <span className="text-[#1B4332]">{result.grossCagrPct.toFixed(1)}%</span>
            <span className="mx-1 text-[#A1A1AA]">/</span>
            <span className="text-[#9B2226]">{result.netCagrPct.toFixed(1)}%</span>
          </p>
        </div>

        <div className="rounded-lg border border-[#E2DFD7] bg-[#F7F5F0]/60 p-3.5">
          <p className="text-xs text-[#5C5C66]">Sharpe bruto vs neto</p>
          <p className="font-mono-quant mt-1 text-base font-semibold text-[#18181B]">
            <span className="text-[#1B4332]">{result.grossSharpe.toFixed(2)}</span>
            <span className="mx-1 text-[#A1A1AA]">/</span>
            <span className="text-[#9B2226]">{result.netSharpe.toFixed(2)}</span>
          </p>
        </div>

        <div className="rounded-lg border border-[#E2DFD7] bg-[#F7F5F0]/60 p-3.5">
          <p className="text-xs text-[#5C5C66]">Arrastre anual (bps)</p>
          <p className="font-mono-quant mt-1 text-lg font-semibold text-[#9B2226]">
            {result.annualDragBps} bps
          </p>
        </div>

        <div className="rounded-lg border border-[#E2DFD7] bg-[#F7F5F0]/60 p-3.5">
          <p className="text-xs text-[#5C5C66]">Costos acumulados</p>
          <p className="font-mono-quant mt-1 text-lg font-semibold text-[#8C6D46]">
            {formatUsd(result.totalCostPaid)}
          </p>
        </div>
      </div>

      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={result.points} margin={{ top: 8, right: 24, left: 4, bottom: 4 }}>
            <CartesianGrid stroke="#E8E5DD" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#5C5C66', fontSize: 12 }}
              axisLine={{ stroke: '#E2DFD7' }}
              tickLine={false}
              interval={11}
              padding={{ left: 8, right: 8 }}
            />
            <YAxis
              tick={{ fill: '#5C5C66', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={62}
              tickFormatter={(v) => (v < 1000 ? `$${Math.round(v)}` : `$${Math.round(v / 1000)}k`)}
            />
            <Tooltip content={<FrictionTooltip />} />
            <Line
              type="monotone"
              dataKey="grossEquity"
              name="Capital bruto (sin fricción)"
              stroke="#1B4332"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="netEquity"
              name="Capital neto (con costos)"
              stroke="#9B2226"
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-1.5 rounded-lg border border-[#E2DFD7] bg-[#F4F2EC] px-3.5 py-2.5 text-xs text-[#52525B]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>
            Rotación bilateral anual estimada (Σ|Δw|):{' '}
            <strong className="font-mono-quant text-[#18181B]">
              {result.annualTurnoverPct.toFixed(0)}%
            </strong>{' '}
            ({result.annualTrades} órdenes/año)
          </span>
          <span>
            Capital final neto:{' '}
            <strong className="font-mono-quant text-[#18181B]">
              {formatUsd(result.finalNetEquity)}
            </strong>{' '}
            vs {formatUsd(result.finalGrossEquity)} bruto
          </span>
        </div>
        <p className="border-t border-[#E2DFD7] pt-1.5 text-[11px] leading-relaxed text-[#5C5C66]">
          El slippage se descuenta <strong className="text-[#52525B]">por tramo de rotación</strong>{' '}
          (consistente con M3–M4:{' '}
          <span className="font-mono-quant text-[#52525B]">
            leg_turnover = sum(|Δw|) = 2 × one_way_turnover
          </span>
          ). Un viaje completo (<em>round-trip</em>: venta + compra) paga el doble de bps sobre el
          capital rotado.
        </p>
      </div>

      <div className="rounded-lg border border-[#E2DFD7] bg-[#F4F2EC] px-3.5 py-2.5 text-xs text-[#52525B]">
        <p className="mb-1.5 font-semibold text-[#18181B]">Experimenta en 60 segundos</p>
        <ul className="list-disc space-y-1 pl-4 leading-relaxed">
          <li>
            Compara <strong className="text-[#18181B]">Diario</strong> vs{' '}
            <strong className="text-[#18181B]">Mensual</strong> con{' '}
            <span className="font-mono-quant text-[#18181B]">10 bps</span> y observa cómo el costo
            de rotación erosiona el Sharpe.
          </li>
          <li>
            Cambia el capital de <span className="font-mono-quant text-[#18181B]">$5,000</span> a{' '}
            <span className="font-mono-quant text-[#18181B]">$50,000</span> y verifica por qué la
            comisión fija pesa menos en cuentas mayores.
          </li>
        </ul>
      </div>
    </div>
  );
}
