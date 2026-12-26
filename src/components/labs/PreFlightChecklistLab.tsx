import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea fallback
  }

  let textarea: HTMLTextAreaElement | null = null;
  try {
    textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    return Boolean(document.execCommand('copy'));
  } catch {
    return false;
  } finally {
    textarea?.remove();
  }
}

interface ChecklistItem {
  id: string;
  label: string;
  verifyHint: string;
}

interface ChecklistCategory {
  title: string;
  items: ChecklistItem[];
}

const CHECKLIST_CATEGORIES: ChecklistCategory[] = [
  {
    title: 'Datos e integridad',
    items: [
      {
        id: 'data-adjusted',
        label: 'Precios descargados con ajuste por dividendos y splits (auto_adjust=True).',
        verifyHint: 'Cuaderno 01 · auto_adjust=True (close vs adj close)',
      },
      {
        id: 'data-missing',
        label: 'Valores nulos, duplicados y feriados de mercado auditados sin relleno futuro.',
        verifyHint: 'Cuaderno 01 · auditoría de saltos y nulos',
      },
      {
        id: 'data-timezone',
        label: 'Zona horaria unificada (UTC o America/New_York) en todo el pipeline.',
        verifyHint: 'Cuaderno 01 · índice datetime unificado',
      },
    ],
  },
  {
    title: 'Rigor estadístico',
    items: [
      {
        id: 'stat-shift',
        label: 'Señales desplazadas estrictamente con .shift(1) para eliminar look-ahead bias.',
        verifyHint: 'Cuaderno 03 · assert anti-look-ahead',
      },
      {
        id: 'stat-sample',
        label: 'Horizonte mínimo de prueba que incluya al menos un ciclo alcista y una caída.',
        verifyHint: 'Cuaderno 04 · 2006–2025 (regímenes completos)',
      },
      {
        id: 'stat-params',
        label: 'Pocos parámetros libres con lógica económica clara (evitar sobreajuste).',
        verifyHint: 'Cuaderno 04 · regla fija Top 2 → filtro → SHY',
      },
    ],
  },
  {
    title: 'Fricción y costos',
    items: [
      {
        id: 'cost-slippage',
        label: 'Slippage realista incluido por cada operación (mínimo 5–10 bps en ETFs líquidos).',
        verifyHint: 'Cuaderno 03 · sensibilidad 0/5/15/30 bps por tramo',
      },
      {
        id: 'cost-commissions',
        label: 'Comisiones, spread bid-ask y rotación anual estimados sobre la curva neta.',
        verifyHint: 'Cuadernos 03 y 04 · turnover y leg_turnover = sum(|Δw|)',
      },
      {
        id: 'cost-cash',
        label: 'Rendimiento realista asignado al capital en espera o bono corto (SHY).',
        verifyHint: 'Cuadernos 02 y 04 · FRED DTB3 y serie real SHY',
      },
    ],
  },
  {
    title: 'Validación Out-of-Sample',
    items: [
      {
        id: 'oos-split',
        label: 'Separación estricta entre conjunto de diseño (In-Sample) y evaluación final (OOS).',
        verifyHint: 'Cuaderno 05 · corte In-Sample vs OOS',
      },
      {
        id: 'oos-walkforward',
        label: 'Estabilidad verificada mediante ventanas deslizantes (Walk-Forward).',
        verifyHint: 'Cuaderno 05 · Walk-Forward',
      },
      {
        id: 'oos-sensitivity',
        label: 'Sensibilidad probada en parámetros vecinos (ej. 5m, 6m, 7m) sin colapsos bruscos.',
        verifyHint: 'Cuadernos 03 y 04 · meseta SMA y sensibilidad lookback (3/6/9/12m)',
      },
    ],
  },
  {
    title: 'Ejecución y seguridad API',
    items: [
      {
        id: 'exec-paper',
        label: 'Endpoint configurado en Paper Trading (paper=True) con modo DRY_RUN=True inicial.',
        verifyHint: 'Cuaderno 05 · paper=True y DRY_RUN=True',
      },
      {
        id: 'exec-secrets',
        label: 'Claves API cargadas exclusivamente desde variables de entorno o secretos.',
        verifyHint: 'Cuaderno 05 · variables de entorno / secretos',
      },
      {
        id: 'exec-killswitch',
        label: 'Órdenes idempotentes, condiciones de parada probadas y límite por posición definido.',
        verifyHint: 'Cuaderno 05 · ejecutar_rebalanceo (el límite por posición lo defines tú)',
      },
    ],
  },
];

const TOTAL_ITEMS = CHECKLIST_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0);

interface PreFlightChecklistLabProps {
  checkedMap: Record<string, boolean>;
  onToggle: (itemId: string) => void;
}

export function PreFlightChecklistLab({ checkedMap, onToggle }: PreFlightChecklistLabProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const completedCount = useMemo(
    () =>
      CHECKLIST_CATEGORIES.reduce(
        (sum, cat) => sum + cat.items.filter((item) => Boolean(checkedMap[item.id])).length,
        0,
      ),
    [checkedMap],
  );

  const progressPct = Math.round((completedCount / TOTAL_ITEMS) * 100);

  const statusMeta =
    completedCount === TOTAL_ITEMS
      ? {
          label: 'Listo para Paper Trading',
          className: 'border-[#1B4332]/30 bg-[#EAF2EE] text-[#1B4332]',
        }
      : completedCount >= 11
        ? {
            label: 'Casi listo',
            className: 'border-[#8C6D46]/35 bg-[#F4EFE6] text-[#6B502F]',
          }
        : {
            label: 'En revisión',
            className: 'border-[#E2DFD7] bg-[#F4F2EC] text-[#52525B]',
          };

  const handleCopyMarkdown = async () => {
    const lines: string[] = [
      `# Checklist de Pre-Vuelo (${completedCount}/${TOTAL_ITEMS} · ${statusMeta.label})`,
      '',
    ];

    for (const cat of CHECKLIST_CATEGORIES) {
      lines.push(`## ${cat.title}`);
      for (const item of cat.items) {
        const mark = checkedMap[item.id] ? 'x' : ' ';
        lines.push(`- [${mark}] ${item.label}`);
      }
      lines.push('');
    }

    const markdown = lines.join('\n');
    const ok = await copyTextSafely(markdown);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 1800);
  };

  return (
    <div className="space-y-5 rounded-xl border border-[#E2DFD7] bg-white p-4 sm:p-6">
      <div className="rounded-lg bg-[#F4F2EC] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono-quant text-sm font-semibold text-[#18181B]">
              {completedCount} / {TOTAL_ITEMS}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusMeta.className}`}
            >
              {statusMeta.label}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DFD7] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors hover:border-[#1B4332] hover:text-[#1B4332]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#1B4332]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copiado' : 'Copiar resumen Markdown'}
          </button>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E2DFD7]">
          <div
            className="h-full rounded-full bg-[#1B4332] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="mt-1.5 font-mono-quant text-[11px] text-[#5C5C66]">
          Progreso guardado automáticamente en este navegador ({progressPct}%).
        </p>
      </div>

      <div className="space-y-4">
        {CHECKLIST_CATEGORIES.map((category) => {
          const catDone = category.items.filter((i) => Boolean(checkedMap[i.id])).length;
          return (
            <fieldset key={category.title} className="rounded-lg border border-[#E2DFD7] bg-white">
              <legend className="ml-3 flex items-center gap-2 bg-white px-2 text-xs font-semibold text-[#18181B]">
                <span>{category.title}</span>
                <span className="font-mono-quant text-[11px] font-normal text-[#5C5C66]">
                  {catDone}/{category.items.length}
                </span>
              </legend>
              <div className="divide-y divide-[#E8E5DD] px-3 pb-2 pt-1">
                {category.items.map((item) => {
                  const checked = Boolean(checkedMap[item.id]);
                  return (
                    <label
                      key={item.id}
                      className="flex cursor-pointer items-start gap-3 py-2.5 text-xs leading-relaxed text-[#18181B] hover:text-[#1B4332]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggle(item.id)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#C9C4B8] accent-[#1B4332]"
                      />
                      <div className="space-y-0.5">
                        <span className={`block ${checked ? 'text-[#52525B] line-through' : ''}`}>
                          {item.label}
                        </span>
                        <span className="font-mono-quant block text-[11px] text-[#5C5C66]">
                          Cómo verificar: {item.verifyHint}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>
    </div>
  );
}
