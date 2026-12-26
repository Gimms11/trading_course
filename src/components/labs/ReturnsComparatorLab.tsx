import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { compareSimpleVsLogReturns } from '../../lib/quantMath';

interface MovePreset {
  id: string;
  label: string;
  move1: number;
  move2: number;
}

const PRESETS: MovePreset[] = [
  { id: 'fifty', label: '+50% y −50%', move1: 50, move2: -50 },
  { id: 'breakeven', label: '−50% y +100%', move1: -50, move2: 100 },
  { id: 'ten', label: '+10% y −10%', move1: 10, move2: -10 },
  { id: 'twenty', label: '+20% y +20%', move1: 20, move2: 20 },
];

function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

function formatSignedPct(value: number): string {
  return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
}

interface ComparisonChartDatum {
  label: string;
  capital: number;
  color: string;
  subtitle: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: ComparisonChartDatum }>;
}

function ReturnsTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-[#E2DFD7] bg-white px-3 py-2 shadow-sm">
      <p className="text-xs font-medium text-[#18181B]">{item.label}</p>
      <p className="text-[11px] text-[#5C5C66]">{item.subtitle}</p>
      <p className="font-mono-quant mt-1 text-sm font-semibold" style={{ color: item.color }}>
        {formatUsd(item.capital)}
      </p>
    </div>
  );
}

export function ReturnsComparatorLab() {
  const [move1Pct, setMove1Pct] = useState(50);
  const [move2Pct, setMove2Pct] = useState(-50);

  const comparison = useMemo(
    () => compareSimpleVsLogReturns(move1Pct, move2Pct, 10000),
    [move1Pct, move2Pct],
  );

  const barData: ComparisonChartDatum[] = [
    {
      label: 'Capital inicial',
      capital: 10000,
      color: '#64748B',
      subtitle: 'Punto de partida',
    },
    {
      label: 'Suma ingenua',
      capital: comparison.naiveFinalCapital,
      color: '#8C6D46',
      subtitle: `${formatSignedPct(comparison.naiveSumPct)} sin componer`,
    },
    {
      label: 'Compuesto real',
      capital: comparison.finalCapital,
      color: comparison.compoundReturnPct >= 0 ? '#1B4332' : '#9B2226',
      subtitle: `${formatSignedPct(comparison.compoundReturnPct)} efectivo`,
    },
  ];

  return (
    <div className="space-y-5 rounded-xl border border-[#E2DFD7] bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium text-[#5C5C66]">Casos clásicos:</span>
        {PRESETS.map((preset) => {
          const isActive = move1Pct === preset.move1 && move2Pct === preset.move2;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setMove1Pct(preset.move1);
                setMove2Pct(preset.move2);
              }}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-[#1B4332] bg-[#EAF2EE] text-[#1B4332]'
                  : 'border-[#E2DFD7] bg-[#F7F5F0] text-[#52525B] hover:border-[#C9C4B8] hover:text-[#18181B]'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 rounded-lg bg-[#F4F2EC] p-4 sm:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <label htmlFor="m1-move1" className="font-medium text-[#52525B]">
              Movimiento 1
            </label>
            <span
              className={`font-mono-quant font-semibold ${
                move1Pct >= 0 ? 'text-[#1B4332]' : 'text-[#9B2226]'
              }`}
            >
              {move1Pct > 0 ? `+${move1Pct}%` : `${move1Pct}%`}
            </span>
          </div>
          <input
            id="m1-move1"
            type="range"
            min={-50}
            max={100}
            step={5}
            value={move1Pct}
            onChange={(e) => setMove1Pct(Number(e.target.value))}
            className="quant-slider w-full"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <label htmlFor="m1-move2" className="font-medium text-[#52525B]">
              Movimiento 2
            </label>
            <span
              className={`font-mono-quant font-semibold ${
                move2Pct >= 0 ? 'text-[#1B4332]' : 'text-[#9B2226]'
              }`}
            >
              {move2Pct > 0 ? `+${move2Pct}%` : `${move2Pct}%`}
            </span>
          </div>
          <input
            id="m1-move2"
            type="range"
            min={-50}
            max={100}
            step={5}
            value={move2Pct}
            onChange={(e) => setMove2Pct(Number(e.target.value))}
            className="quant-slider quant-slider-terracotta w-full"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[#E2DFD7] bg-[#F7F5F0]/60 p-3.5">
          <p className="text-xs text-[#5C5C66]">Suma ingenua</p>
          <p className="font-mono-quant mt-1 text-lg font-semibold text-[#8C6D46]">
            {formatSignedPct(comparison.naiveSumPct)}
          </p>
        </div>

        <div className="rounded-lg border border-[#E2DFD7] bg-[#F7F5F0]/60 p-3.5">
          <p className="text-xs text-[#5C5C66]">Retorno compuesto real</p>
          <p
            className={`font-mono-quant mt-1 text-lg font-semibold ${
              comparison.compoundReturnPct >= 0 ? 'text-[#1B4332]' : 'text-[#9B2226]'
            }`}
          >
            {formatSignedPct(comparison.compoundReturnPct)}
          </p>
        </div>

        <div className="rounded-lg border border-[#E2DFD7] bg-[#F7F5F0]/60 p-3.5">
          <p className="text-xs text-[#5C5C66]">Suma logarítmica</p>
          <p className="font-mono-quant mt-1 text-lg font-semibold text-[#18181B]">
            {formatSignedPct(comparison.logSumPct)}
          </p>
        </div>

        <div className="rounded-lg border border-[#E2DFD7] bg-[#F7F5F0]/60 p-3.5">
          <p className="text-xs text-[#5C5C66]">Capital final</p>
          <p className="font-mono-quant mt-1 text-lg font-semibold text-[#18181B]">
            {formatUsd(comparison.finalCapital)}
          </p>
        </div>
      </div>

      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barData} margin={{ top: 12, right: 16, left: 4, bottom: 4 }}>
            <CartesianGrid stroke="#E8E5DD" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#5C5C66', fontSize: 12 }}
              axisLine={{ stroke: '#E2DFD7' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#5C5C66', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={64}
              tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
            />
            <ReferenceLine y={10000} stroke="#A1A1AA" strokeDasharray="3 3" />
            <Tooltip content={<ReturnsTooltip />} cursor={{ fill: 'rgba(226, 223, 215, 0.25)' }} />
            <Bar dataKey="capital" radius={[6, 6, 0, 0]} maxBarSize={72}>
              {barData.map((entry) => (
                <Cell key={entry.label} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-lg border border-[#E2DFD7] bg-[#F4F2EC] p-3.5 text-xs leading-relaxed text-[#52525B]">
        <strong className="text-[#18181B]">Aditividad temporal:</strong> los retornos simples no se
        suman en el tiempo porque cambian la base del capital; por eso la suma ingenua se desvía en{' '}
        <span className="font-mono-quant font-medium text-[#18181B]">
          {comparison.asymmetryGapPct.toFixed(2)} pp
        </span>
        . En cambio, los log-retornos se suman exactamente:{' '}
        <span className="font-mono-quant text-[#18181B]">
          ln(1 + r₁) + ln(1 + r₂) = {formatSignedPct(comparison.log1Pct)} +{' '}
          {formatSignedPct(comparison.log2Pct)} = {formatSignedPct(comparison.logSumPct)}
        </span>
        , y al exponenciar recuperan el capital real ({formatUsd(comparison.finalCapital)}).
      </div>

      <div className="rounded-lg border border-[#E2DFD7] bg-[#F4F2EC] px-3.5 py-2.5 text-xs text-[#52525B]">
        <p className="mb-1.5 font-semibold text-[#18181B]">Experimenta en 60 segundos</p>
        <ul className="list-disc space-y-1 pl-4 leading-relaxed">
          <li>
            Pulsa <strong className="text-[#18181B]">−50% y +100%</strong>: la suma ingenua marca{' '}
            <span className="font-mono-quant text-[#18181B]">+50.00%</span>, pero la suma
            logarítmica vuelve a{' '}
            <span className="font-mono-quant text-[#18181B]">0.00%</span> y el capital real a{' '}
            <span className="font-mono-quant text-[#18181B]">$10,000</span>.
          </li>
          <li>
            Invierte el orden (por ejemplo <span className="font-mono-quant">+100% y −50%</span>) y
            comprueba que la capitalización compuesta es conmutativa.
          </li>
        </ul>
      </div>
    </div>
  );
}
