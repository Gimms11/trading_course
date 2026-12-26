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
import { simulateCompoundPaths, type CompoundPathPoint } from '../../lib/quantMath';

type LabTab = 'compound' | 'pandas';
type PandasOperation = 'pct_change' | 'rolling' | 'shift' | 'cumprod';

interface CompoundPreset {
  id: string;
  label: string;
  returnPct: number;
  volPct: number;
  years: number;
}

const COMPOUND_PRESETS: CompoundPreset[] = [
  { id: 'bond', label: 'Bono estable', returnPct: 5, volPct: 5, years: 15 },
  { id: 'etf', label: 'ETF diversificado', returnPct: 9, volPct: 16, years: 15 },
  { id: 'volatile', label: 'Activo volátil', returnPct: 10, volPct: 34, years: 15 },
];

interface SpyRow {
  day: string;
  close: number;
  pctChange: number | null;
  rolling3: number | null;
  signal: number;
  position: number;
  cumprod: number;
}

const SPY_SAMPLE_CLOSES = [
  { day: 'Día 1', close: 500.0 },
  { day: 'Día 2', close: 505.0 },
  { day: 'Día 3', close: 499.95 },
  { day: 'Día 4', close: 509.95 },
  { day: 'Día 5', close: 504.85 },
  { day: 'Día 6', close: 514.95 },
];

const SPY_ROWS: SpyRow[] = SPY_SAMPLE_CLOSES.map((row, idx, arr) => {
  const prevClose = idx > 0 ? arr[idx - 1].close : null;
  const pctChange = prevClose !== null ? (row.close - prevClose) / prevClose : null;
  const rolling3 =
    idx >= 2
      ? (arr[idx - 2].close + arr[idx - 1].close + row.close) / 3
      : null;
  const signal = rolling3 !== null && row.close > rolling3 ? 1 : 0;
  const cumprod = row.close / arr[0].close;
  return {
    day: row.day,
    close: row.close,
    pctChange,
    rolling3,
    signal,
    position: 0,
    cumprod,
  };
}).map((row, idx, arr) => ({
  ...row,
  position: idx > 0 ? arr[idx - 1].signal : 0,
}));

interface PandasMeta {
  id: PandasOperation;
  label: string;
  snippet: string;
  explanation: string;
  columnHeader: string;
  badge?: string;
}

const PANDAS_OPERATIONS: PandasMeta[] = [
  {
    id: 'pct_change',
    label: '.pct_change()',
    snippet: "df['ret'] = df['close'].pct_change()",
    explanation:
      'Calcula el retorno porcentual diario respecto al cierre anterior. La primera fila queda como NaN porque no existe un precio previo.',
    columnHeader: 'ret',
  },
  {
    id: 'rolling',
    label: '.rolling(3).mean()',
    snippet: "df['sma_3'] = df['close'].rolling(3).mean()",
    explanation:
      'Promedia los últimos 3 cierres en una ventana móvil para suavizar el ruido diario. Requiere 3 observaciones válidas antes de devolver el primer valor.',
    columnHeader: 'sma_3',
  },
  {
    id: 'shift',
    label: '.shift(1)',
    snippet:
      "df['senal_t'] = (df['close'] > df['sma_3']).astype(int); df['pos_t'] = df['senal_t'].shift(1).fillna(0).astype(int)",
    explanation:
      'Calcula una señal binaria al cierre del día t y la desplaza un período hacia adelante para definir la posición ejecutable en t+1 (pos_t). Así evitas operar con información que todavía no existía.',
    columnHeader: 'pos_t',
    badge: 'Regla anti-look-ahead',
  },
  {
    id: 'cumprod',
    label: '(1 + ret).cumprod()',
    snippet: "df['equity'] = (1 + df['ret'].fillna(0)).cumprod()",
    explanation:
      'Compone los retornos diarios en una curva de capital normalizada a 1.00. Permite comparar estrategias distintas sobre la misma base inicial.',
    columnHeader: 'equity',
  },
];

function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string; payload?: CompoundPathPoint }>;
  label?: string | number;
}

function CompoundTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-[#E2DFD7] bg-white px-3 py-2 shadow-sm">
      <p className="mb-1 text-xs font-medium text-[#52525B]">Año {label}</p>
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

export function CompoundAndPandasLab() {
  const [activeTab, setActiveTab] = useState<LabTab>('compound');
  const [annualReturnPct, setAnnualReturnPct] = useState(9);
  const [annualVolPct, setAnnualVolPct] = useState(16);
  const [years, setYears] = useState(15);
  const [activePreset, setActivePreset] = useState<string>('etf');
  const [activeOp, setActiveOp] = useState<PandasOperation>('shift');

  const simulation = useMemo(
    () =>
      simulateCompoundPaths({
        initialCapital: 10000,
        years,
        annualReturnPct,
        annualVolPct,
      }),
    [annualReturnPct, annualVolPct, years],
  );

  const selectedOpMeta =
    PANDAS_OPERATIONS.find((op) => op.id === activeOp) ?? PANDAS_OPERATIONS[0];

  const handlePreset = (preset: CompoundPreset) => {
    setActivePreset(preset.id);
    setAnnualReturnPct(preset.returnPct);
    setAnnualVolPct(preset.volPct);
    setYears(preset.years);
  };

  return (
    <div className="rounded-xl border border-[#E2DFD7] bg-white p-4 sm:p-6">
      <div
        role="tablist"
        aria-label="Pestañas del laboratorio de interés compuesto y pandas"
        className="mb-5 flex flex-wrap gap-2 border-b border-[#E2DFD7] pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'compound'}
          onClick={() => setActiveTab('compound')}
          className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
            activeTab === 'compound'
              ? 'bg-[#1B4332] text-white'
              : 'bg-[#F4F2EC] text-[#52525B] hover:text-[#18181B]'
          }`}
        >
          Interés compuesto y volatilidad
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'pandas'}
          onClick={() => setActiveTab('pandas')}
          className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
            activeTab === 'pandas'
              ? 'bg-[#1B4332] text-white'
              : 'bg-[#F4F2EC] text-[#52525B] hover:text-[#18181B]'
          }`}
        >
          Pandas paso a paso
        </button>
      </div>

      {activeTab === 'compound' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-medium text-[#5C5C66]">Escenarios rápidos:</span>
            {COMPOUND_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                aria-pressed={activePreset === preset.id}
                onClick={() => handlePreset(preset)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  activePreset === preset.id
                    ? 'border-[#1B4332] bg-[#EAF2EE] text-[#1B4332]'
                    : 'border-[#E2DFD7] bg-[#F7F5F0] text-[#52525B] hover:border-[#C9C4B8] hover:text-[#18181B]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 rounded-lg bg-[#F4F2EC] p-4 sm:grid-cols-3">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <label htmlFor="m0-return" className="font-medium text-[#52525B]">
                  Retorno medio anual
                </label>
                <span className="font-mono-quant font-semibold text-[#18181B]">
                  {annualReturnPct}%
                </span>
              </div>
              <input
                id="m0-return"
                type="range"
                min={2}
                max={15}
                step={1}
                value={annualReturnPct}
                onChange={(e) => {
                  setActivePreset('');
                  setAnnualReturnPct(Number(e.target.value));
                }}
                className="quant-slider w-full"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <label htmlFor="m0-vol" className="font-medium text-[#52525B]">
                  Volatilidad anual
                </label>
                <span className="font-mono-quant font-semibold text-[#9B2226]">
                  {annualVolPct}%
                </span>
              </div>
              <input
                id="m0-vol"
                type="range"
                min={0}
                max={40}
                step={1}
                value={annualVolPct}
                onChange={(e) => {
                  setActivePreset('');
                  setAnnualVolPct(Number(e.target.value));
                }}
                className="quant-slider quant-slider-terracotta w-full"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <label htmlFor="m0-years" className="font-medium text-[#52525B]">
                  Horizonte
                </label>
                <span className="font-mono-quant font-semibold text-[#18181B]">
                  {years} años
                </span>
              </div>
              <input
                id="m0-years"
                type="range"
                min={5}
                max={25}
                step={1}
                value={years}
                onChange={(e) => {
                  setActivePreset('');
                  setYears(Number(e.target.value));
                }}
                className="quant-slider w-full"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[#E2DFD7] bg-[#F7F5F0]/60 p-3.5">
              <p className="text-xs text-[#5C5C66]">Capital sin volatilidad</p>
              <p className="font-mono-quant mt-1 text-lg font-semibold text-[#1B4332]">
                {formatUsd(simulation.smoothFinalCapital)}
              </p>
              <p className="font-mono-quant mt-0.5 text-[11px] text-[#5C5C66]">
                Base inicial $10,000
              </p>
            </div>

            <div className="rounded-lg border border-[#E2DFD7] bg-[#F7F5F0]/60 p-3.5">
              <p className="text-xs text-[#5C5C66]">Capital con volatilidad</p>
              <p className="font-mono-quant mt-1 text-lg font-semibold text-[#8C6D46]">
                {formatUsd(simulation.volatileFinalCapital)}
              </p>
              <p className="font-mono-quant mt-0.5 text-[11px] text-[#5C5C66]">
                Media equivalente ({simulation.arithmeticReturnPct}%)
              </p>
            </div>

            <div className="rounded-lg border border-[#E2DFD7] bg-[#F7F5F0]/60 p-3.5">
              <p className="text-xs text-[#5C5C66]">Arrastre por volatilidad</p>
              <p className="font-mono-quant mt-1 text-lg font-semibold text-[#9B2226]">
                −{simulation.volatilityDragPct.toFixed(2)}% anual
              </p>
              <p className="font-mono-quant mt-0.5 text-[11px] text-[#5C5C66]">
                Geométrico aprox. {simulation.expectedGeometricReturnPct.toFixed(2)}%
              </p>
            </div>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={simulation.points} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
                <CartesianGrid stroke="#E8E5DD" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="year"
                  tick={{ fill: '#5C5C66', fontSize: 12 }}
                  axisLine={{ stroke: '#E2DFD7' }}
                  tickLine={false}
                  tickFormatter={(v) => `A${v}`}
                />
                <YAxis
                  tick={{ fill: '#5C5C66', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                  tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                />
                <Tooltip content={<CompoundTooltip />} />
                <Line
                  type="monotone"
                  dataKey="smoothEquity"
                  name="Trayectoria sin volatilidad"
                  stroke="#1B4332"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="volatileEquity"
                  name="Trayectoria volátil"
                  stroke="#8C6D46"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p className="text-xs leading-relaxed text-[#52525B]">
            Ambos caminos comparten la misma tasa media equivalente ({annualReturnPct}% anual),
            pero los choques semestrales simétricos de ±{(annualVolPct / Math.SQRT2).toFixed(1)}%
            reducen la tasa compuesta efectiva en el término{' '}
            <span className="font-mono-quant">−σ²/2</span> para cualquier horizonte.
          </p>

          <div className="rounded-lg border border-[#E2DFD7] bg-[#F4F2EC] px-3.5 py-2.5 text-xs text-[#52525B]">
            <p className="mb-1.5 font-semibold text-[#18181B]">Experimenta en 60 segundos</p>
            <ul className="list-disc space-y-1 pl-4 leading-relaxed">
              <li>
                Compara <strong className="text-[#18181B]">Bono estable</strong> vs{' '}
                <strong className="text-[#18181B]">Activo volátil</strong> y observa cómo un mayor
                retorno medio puede rendir menos por el arrastre de varianza.
              </li>
              <li>
                Sube el horizonte a <span className="font-mono-quant text-[#18181B]">25 años</span>{' '}
                con volatilidad alta para medir la brecha acumulada entre ambas curvas.
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {PANDAS_OPERATIONS.map((op) => {
              const isSelected = op.id === activeOp;
              const isShift = op.id === 'shift';
              return (
                <button
                  key={op.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveOp(op.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? isShift
                        ? 'border-[#1B4332] bg-[#EAF2EE] text-[#1B4332]'
                        : 'border-[#1B4332] bg-[#1B4332] text-white'
                      : 'border-[#E2DFD7] bg-[#F7F5F0] text-[#52525B] hover:border-[#C9C4B8] hover:text-[#18181B]'
                  }`}
                >
                  <span className="font-mono-quant">{op.label}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-lg border border-[#E2DFD7] bg-[#F4F2EC] p-3.5">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <code className="font-mono-quant text-xs font-semibold text-[#18181B]">
                {selectedOpMeta.snippet}
              </code>
              {selectedOpMeta.badge && (
                <span className="rounded-full border border-[#1B4332]/25 bg-[#EAF2EE] px-2.5 py-0.5 text-[11px] font-medium text-[#1B4332]">
                  {selectedOpMeta.badge}
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-[#52525B]">{selectedOpMeta.explanation}</p>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[#E2DFD7]">
            <table className="w-full min-w-[620px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2DFD7] bg-[#F7F5F0] text-[#52525B]">
                  <th className="px-3 py-2.5 font-medium">Sesión</th>
                  <th className="px-3 py-2.5 text-right font-medium">close (SPY)</th>
                  <th
                    className={`px-3 py-2.5 text-right font-mono-quant font-medium ${
                      activeOp === 'pct_change' ? 'bg-[#EAF2EE] text-[#1B4332]' : ''
                    }`}
                  >
                    ret
                  </th>
                  <th
                    className={`px-3 py-2.5 text-right font-mono-quant font-medium ${
                      activeOp === 'rolling' ? 'bg-[#EAF2EE] text-[#1B4332]' : ''
                    }`}
                  >
                    sma_3
                  </th>
                  <th
                    className={`px-3 py-2.5 text-right font-mono-quant font-medium ${
                      activeOp === 'shift' ? 'bg-[#F4EFE6] text-[#6B502F]' : ''
                    }`}
                  >
                    senal_t
                  </th>
                  <th
                    className={`px-3 py-2.5 text-right font-mono-quant font-medium ${
                      activeOp === 'shift' ? 'bg-[#EAF2EE] text-[#1B4332]' : ''
                    }`}
                  >
                    pos_t
                  </th>
                  <th
                    className={`px-3 py-2.5 text-right font-mono-quant font-medium ${
                      activeOp === 'cumprod' ? 'bg-[#EAF2EE] text-[#1B4332]' : ''
                    }`}
                  >
                    equity
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E5DD] bg-white">
                {SPY_ROWS.map((row) => (
                  <tr key={row.day} className="hover:bg-[#F7F5F0]/50">
                    <td className="px-3 py-2 font-medium text-[#18181B]">{row.day}</td>
                    <td className="font-mono-quant px-3 py-2 text-right text-[#18181B]">
                      ${row.close.toFixed(2)}
                    </td>
                    <td
                      className={`font-mono-quant px-3 py-2 text-right ${
                        activeOp === 'pct_change'
                          ? 'bg-[#EAF2EE]/70 font-semibold text-[#1B4332]'
                          : 'text-[#52525B]'
                      }`}
                    >
                      {row.pctChange === null
                        ? 'NaN'
                        : `${row.pctChange >= 0 ? '+' : ''}${(row.pctChange * 100).toFixed(2)}%`}
                    </td>
                    <td
                      className={`font-mono-quant px-3 py-2 text-right ${
                        activeOp === 'rolling'
                          ? 'bg-[#EAF2EE]/70 font-semibold text-[#1B4332]'
                          : 'text-[#52525B]'
                      }`}
                    >
                      {row.rolling3 === null ? 'NaN' : `$${row.rolling3.toFixed(2)}`}
                    </td>
                    <td
                      className={`font-mono-quant px-3 py-2 text-right ${
                        activeOp === 'shift'
                          ? 'bg-[#F4EFE6]/70 font-semibold text-[#6B502F]'
                          : 'text-[#52525B]'
                      }`}
                    >
                      {row.signal}
                    </td>
                    <td
                      className={`font-mono-quant px-3 py-2 text-right ${
                        activeOp === 'shift'
                          ? 'bg-[#EAF2EE]/70 font-semibold text-[#1B4332]'
                          : 'text-[#52525B]'
                      }`}
                    >
                      {row.position}
                    </td>
                    <td
                      className={`font-mono-quant px-3 py-2 text-right ${
                        activeOp === 'cumprod'
                          ? 'bg-[#EAF2EE]/70 font-semibold text-[#1B4332]'
                          : 'text-[#52525B]'
                      }`}
                    >
                      {row.cumprod.toFixed(4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-lg border border-[#E2DFD7] bg-[#F4F2EC] px-3.5 py-2.5 text-xs text-[#52525B]">
            <p className="mb-1.5 font-semibold text-[#18181B]">Experimenta en 60 segundos</p>
            <ul className="list-disc space-y-1 pl-4 leading-relaxed">
              <li>
                Inspecciona el <strong className="text-[#18181B]">Día 4</strong>: es la primera
                sesión con <span className="font-mono-quant text-[#18181B]">senal_t = 1</span>,
                pero <span className="font-mono-quant text-[#18181B]">pos_t</span> sigue en{' '}
                <span className="font-mono-quant text-[#18181B]">0</span> hasta el Día 5.
              </li>
              <li>
                Pulsa <span className="font-mono-quant text-[#18181B]">.rolling(3).mean()</span> y
                verifica por qué las dos primeras filas devuelven{' '}
                <span className="font-mono-quant text-[#18181B]">NaN</span>.
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
