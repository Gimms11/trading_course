import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { runMomentumBacktest, type BacktestPoint } from '../../data/portfolioSeries';

const LOOKBACK_OPTIONS: (3 | 6 | 12)[] = [3, 6, 12];

function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

interface EquityTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: BacktestPoint }>;
}

function EquityTooltip({ active, payload }: EquityTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) return null;
  const pt = payload[0].payload;
  return (
    <div className="rounded-lg border border-[#E2DFD7] bg-white px-3 py-2 shadow-sm">
      <p className="font-mono-quant mb-1 text-xs font-medium text-[#52525B]">{pt.date}</p>
      <div className="space-y-0.5 text-xs">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#1B4332]">Dual Momentum</span>
          <span className="font-mono-quant font-semibold text-[#18181B]">
            {formatUsd(pt.strategyEquity)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#8C6D46]">Buy & Hold SPY</span>
          <span className="font-mono-quant font-medium text-[#18181B]">
            {formatUsd(pt.spyEquity)}
          </span>
        </div>
      </div>
      <p className="mt-1.5 border-t border-[#E8E5DD] pt-1 text-[11px] text-[#5C5C66]">
        Asignación: <span className="font-mono-quant text-[#18181B]">{pt.holdingsLabel}</span>
      </p>
    </div>
  );
}

function DrawdownTooltip({ active, payload }: EquityTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) return null;
  const pt = payload[0].payload;
  return (
    <div className="rounded-lg border border-[#E2DFD7] bg-white px-3 py-2 shadow-sm">
      <p className="font-mono-quant mb-1 text-xs font-medium text-[#52525B]">{pt.date}</p>
      <div className="space-y-0.5 text-xs">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#1B4332]">Dual Momentum</span>
          <span className="font-mono-quant font-semibold text-[#18181B]">
            {pt.strategyDrawdown.toFixed(1)}%
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#9B2226]">Buy & Hold SPY</span>
          <span className="font-mono-quant font-medium text-[#9B2226]">
            {pt.spyDrawdown.toFixed(1)}%
          </span>
        </div>
      </div>
    </div>
  );
}

export function PortfolioExplorerLab() {
  const [lookbackMonths, setLookbackMonths] = useState<3 | 6 | 12>(6);
  const [useTrendFilter, setUseTrendFilter] = useState(true);
  const [sizing, setSizing] = useState<'inverse-vol' | 'equal-weight'>('inverse-vol');

  const result = useMemo(
    () =>
      runMomentumBacktest({
        lookbackMonths,
        useTrendFilter,
        sizing,
      }),
    [lookbackMonths, useTrendFilter, sizing],
  );

  const metricsRows = [
    {
      label: 'Retorno Total',
      strategy: `${result.strategyMetrics.totalReturnPct.toFixed(1)}%`,
      spy: `${result.spyMetrics.totalReturnPct.toFixed(1)}%`,
    },
    {
      label: 'CAGR',
      strategy: `${result.strategyMetrics.cagrPct.toFixed(2)}%`,
      spy: `${result.spyMetrics.cagrPct.toFixed(2)}%`,
    },
    {
      label: 'Volatilidad anual',
      strategy: `${result.strategyMetrics.annualVolPct.toFixed(2)}%`,
      spy: `${result.spyMetrics.annualVolPct.toFixed(2)}%`,
    },
    {
      label: 'Sharpe (Rf 2%)',
      strategy: result.strategyMetrics.sharpe.toFixed(2),
      spy: result.spyMetrics.sharpe.toFixed(2),
    },
    {
      label: 'Max Drawdown',
      strategy: `${result.strategyMetrics.maxDrawdownPct.toFixed(1)}%`,
      spy: `${result.spyMetrics.maxDrawdownPct.toFixed(1)}%`,
      isRisk: true,
    },
    {
      label: 'Calmar',
      strategy: result.strategyMetrics.calmar.toFixed(2),
      spy: result.spyMetrics.calmar.toFixed(2),
    },
    {
      label: '% en SHY/efectivo',
      strategy: `${result.monthsInCashPct.toFixed(1)}%`,
      spy: '0.0%',
    },
  ];

  return (
    <div className="space-y-5 rounded-xl border border-[#E2DFD7] bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full border border-[#1B4332]/25 bg-[#EAF2EE] px-3 py-1 font-mono-quant text-[11px] font-medium text-[#1B4332]">
          Top 2 por momentum → cada slot rechazado pasa a SHY
        </span>
        <span className="text-[11px] text-[#5C5C66]">Nunca se promueve el #3</span>
      </div>

      <div className="grid gap-4 rounded-lg bg-[#F4F2EC] p-4 sm:grid-cols-3">
        <div>
          <p className="mb-2 text-xs font-medium text-[#52525B]">Ventana de momentum</p>
          <div className="flex gap-1.5">
            {LOOKBACK_OPTIONS.map((months) => (
              <button
                key={months}
                type="button"
                aria-pressed={lookbackMonths === months}
                onClick={() => setLookbackMonths(months)}
                className={`font-mono-quant rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  lookbackMonths === months
                    ? 'border-[#1B4332] bg-[#1B4332] text-white'
                    : 'border-[#E2DFD7] bg-white text-[#52525B] hover:border-[#C9C4B8] hover:text-[#18181B]'
                }`}
              >
                {months}m
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-[#52525B]">Filtro de tendencia</p>
          <button
            type="button"
            role="switch"
            aria-checked={useTrendFilter}
            onClick={() => setUseTrendFilter((prev) => !prev)}
            className={`flex w-full items-center justify-between rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              useTrendFilter
                ? 'border-[#1B4332] bg-[#EAF2EE] text-[#1B4332]'
                : 'border-[#E2DFD7] bg-white text-[#52525B]'
            }`}
          >
            <span>Filtro de tendencia (proxy SMA 200 / 10m)</span>
            <span className="font-mono-quant ml-2 font-semibold">
              {useTrendFilter ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-[#52525B]">Ponderación</p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              aria-pressed={sizing === 'inverse-vol'}
              onClick={() => setSizing('inverse-vol')}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                sizing === 'inverse-vol'
                  ? 'border-[#1B4332] bg-[#1B4332] text-white'
                  : 'border-[#E2DFD7] bg-white text-[#52525B] hover:border-[#C9C4B8] hover:text-[#18181B]'
              }`}
            >
              Volatilidad inversa
            </button>
            <button
              type="button"
              aria-pressed={sizing === 'equal-weight'}
              onClick={() => setSizing('equal-weight')}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                sizing === 'equal-weight'
                  ? 'border-[#1B4332] bg-[#1B4332] text-white'
                  : 'border-[#E2DFD7] bg-white text-[#52525B] hover:border-[#C9C4B8] hover:text-[#18181B]'
              }`}
            >
              Pesos iguales
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <h4 className="font-medium text-[#18181B]">
            Curva de capital ($10,000 iniciales · 2016–2024)
          </h4>
          <div className="flex items-center gap-4 text-[11px] text-[#52525B]">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-[#1B4332]" />
              Dual Momentum
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-[#8C6D46]" />
              Buy & Hold SPY
            </span>
          </div>
        </div>

        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={result.points} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
              <CartesianGrid stroke="#E8E5DD" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: '#5C5C66', fontSize: 12 }}
                axisLine={{ stroke: '#E2DFD7' }}
                tickLine={false}
                interval={11}
                tickFormatter={(v: string) => v.slice(0, 4)}
              />
              <YAxis
                tick={{ fill: '#5C5C66', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={62}
                tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
              />
              <Tooltip content={<EquityTooltip />} />
              <Line
                type="monotone"
                dataKey="strategyEquity"
                name="Dual Momentum"
                stroke="#1B4332"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="spyEquity"
                name="Buy & Hold SPY"
                stroke="#8C6D46"
                strokeWidth={1.75}
                strokeDasharray="4 4"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <h4 className="font-medium text-[#18181B]">Perfil de caídas (Underwater Drawdown)</h4>
          <span className="font-mono-quant text-[11px] text-[#5C5C66]">
            Rotación anual (one-way): {result.annualTurnoverPct.toFixed(0)}% · Costo: 5 bps/tramo
          </span>
        </div>

        <div className="h-[190px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={result.points} margin={{ top: 6, right: 12, left: 4, bottom: 4 }}>
              <defs>
                <linearGradient id="spyDdGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9B2226" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#9B2226" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="stratDdGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1B4332" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#1B4332" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#E8E5DD" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: '#5C5C66', fontSize: 12 }}
                axisLine={{ stroke: '#E2DFD7' }}
                tickLine={false}
                interval={11}
                tickFormatter={(v: string) => v.slice(0, 4)}
              />
              <YAxis
                tick={{ fill: '#5C5C66', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={52}
                tickFormatter={(v) => `${v}%`}
              />
              <ReferenceLine y={0} stroke="#A1A1AA" />
              <Tooltip content={<DrawdownTooltip />} />
              <Area
                type="monotone"
                dataKey="spyDrawdown"
                name="Buy & Hold SPY"
                stroke="#9B2226"
                strokeWidth={1.5}
                fill="url(#spyDdGrad)"
              />
              <Area
                type="monotone"
                dataKey="strategyDrawdown"
                name="Dual Momentum"
                stroke="#1B4332"
                strokeWidth={1.75}
                fill="url(#stratDdGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#E2DFD7]">
        <table className="w-full min-w-[420px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2DFD7] bg-[#F7F5F0] text-[#52525B]">
              <th className="px-3.5 py-2 font-medium">Métrica</th>
              <th className="px-3.5 py-2 text-right font-medium text-[#1B4332]">Dual Momentum</th>
              <th className="px-3.5 py-2 text-right font-medium text-[#6B502F]">Buy & Hold SPY</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E5DD] bg-white">
            {metricsRows.map((row) => (
              <tr key={row.label} className="hover:bg-[#F7F5F0]/50">
                <td className="px-3.5 py-2 text-[#18181B]">{row.label}</td>
                <td
                  className={`font-mono-quant px-3.5 py-2 text-right font-semibold ${
                    row.isRisk ? 'text-[#18181B]' : 'text-[#1B4332]'
                  }`}
                >
                  {row.strategy}
                </td>
                <td
                  className={`font-mono-quant px-3.5 py-2 text-right ${
                    row.isRisk ? 'text-[#9B2226]' : 'text-[#52525B]'
                  }`}
                >
                  {row.spy}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="border-t border-[#E2DFD7] pt-3 text-[11px] leading-relaxed text-[#5C5C66]">
        Serie mensual estilizada precalculada (2015–2024) con señal en t−1 aplicada a t para
        exploración interactiva sin sesgo de anticipación. El Cuaderno 04 ejecuta la estrategia
        sobre datos históricos reales.
      </p>

      <div className="rounded-lg border border-[#E2DFD7] bg-[#F4F2EC] px-3.5 py-2.5 text-xs text-[#52525B]">
        <p className="mb-1.5 font-semibold text-[#18181B]">Experimenta en 60 segundos</p>
        <ul className="list-disc space-y-1 pl-4 leading-relaxed">
          <li>
            Alterna entre <span className="font-mono-quant text-[#18181B]">3m</span> y{' '}
            <span className="font-mono-quant text-[#18181B]">12m</span>: nota el equilibrio entre
            rotación anual, caída máxima y <span className="font-mono-quant">% en SHY</span>.
          </li>
          <li>
            Desactiva el filtro <strong className="text-[#18181B]">SMA 10m</strong> y compara la
            profundidad del drawdown en <span className="font-mono-quant text-[#18181B]">2022</span>{' '}
            (el filtro absoluto contra SHY sigue activo).
          </li>
          <li>
            Cambia entre <strong className="text-[#18181B]">Volatilidad inversa</strong> y{' '}
            <strong className="text-[#18181B]">Pesos iguales</strong> para ver su impacto en la
            volatilidad anual del portafolio.
          </li>
        </ul>
      </div>
    </div>
  );
}
