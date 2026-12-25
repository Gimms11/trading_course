import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import type { GlossaryCategory, GlossaryEntry } from '../../types/course';
import { MathFormula } from '../pedagogy/MathFormula';

export interface GlossaryDrawerProps {
  open: boolean;
  entries: GlossaryEntry[];
  initialQuery?: string;
  selectedId?: string | null;
  onClose: () => void;
}

const CATEGORY_ORDER: GlossaryCategory[] = [
  'Mercado',
  'Matemática',
  'Riesgo',
  'Backtesting',
  'Estrategia',
  'Ejecución',
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function GlossaryDrawer({
  open,
  entries,
  initialQuery = '',
  selectedId = null,
  onClose,
}: GlossaryDrawerProps) {
  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState<GlossaryCategory | 'ALL'>('ALL');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const selectedCardRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery(initialQuery);
      setActiveCategory('ALL');
    }
  }, [open, initialQuery, selectedId]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      if (selectedId && selectedCardRef.current) {
        selectedCardRef.current.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
      } else {
        searchInputRef.current?.focus();
      }
    }, 40);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [open, onClose, selectedId]);

  const categories = useMemo(() => {
    const present = new Set<GlossaryCategory>(entries.map((entry) => entry.category));
    return CATEGORY_ORDER.filter((cat) => present.has(cat));
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const normalizedQuery = normalizeText(query.trim());
    return entries.filter((entry) => {
      if (activeCategory !== 'ALL' && entry.category !== activeCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        normalizeText(entry.term).includes(normalizedQuery) ||
        normalizeText(entry.shortDef).includes(normalizedQuery) ||
        normalizeText(entry.category).includes(normalizedQuery) ||
        normalizeText(entry.id).includes(normalizedQuery)
      );
    });
  }, [entries, query, activeCategory]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Glosario cuantitativo"
    >
      <div
        className="fixed inset-0 bg-[#18181B]/30 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-[440px] flex-col border-l border-[#E2DFD7] bg-[#F7F5F0] shadow-[-12px_0_32px_-8px_rgba(24,24,27,0.16)]">
        <div className="flex items-center justify-between gap-3 border-b border-[#E2DFD7] bg-[#F2EFE8] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 text-[#1B4332]" aria-hidden="true" />
            <div>
              <h2 className="font-serif-editorial text-[1.25rem] leading-none font-semibold text-[#18181B]">
                Glosario cuantitativo
              </h2>
              <p className="mt-1 font-mono-quant text-[10px] tracking-wider text-[#71717A] uppercase tabular-nums">
                {filteredEntries.length} de {entries.length} términos
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar glosario"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E2DFD7] bg-[#FFFFFF] text-[#52525B] transition-colors hover:bg-[#EFECE4] hover:text-[#18181B] focus-visible:outline-2 focus-visible:outline-[#1B4332] active:scale-[0.98]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3 border-b border-[#E2DFD7] bg-[#FFFFFF] px-5 py-3.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#71717A]"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar término, fórmula o categoría..."
              aria-label="Buscar en el glosario"
              className="w-full rounded-md border border-[#E2DFD7] bg-[#F7F5F0] py-2 pr-8 pl-9 font-sans-editorial text-[0.88rem] text-[#18181B] placeholder:text-[#71717A] focus:border-[#1B4332] focus:bg-[#FFFFFF] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-[#71717A] hover:bg-[#EFECE4] hover:text-[#18181B]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por categoría">
            <button
              type="button"
              onClick={() => setActiveCategory('ALL')}
              aria-pressed={activeCategory === 'ALL'}
              className={`rounded border px-2 py-0.5 font-sans-editorial text-[0.74rem] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#1B4332] ${
                activeCategory === 'ALL'
                  ? 'border-[#1B4332] bg-[#1B4332] text-[#FFFFFF]'
                  : 'border-[#E2DFD7] bg-[#F7F5F0] text-[#52525B] hover:border-[#1B4332]/40 hover:text-[#18181B]'
              }`}
            >
              Todos
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
                className={`rounded border px-2 py-0.5 font-sans-editorial text-[0.74rem] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#1B4332] ${
                  activeCategory === category
                    ? 'border-[#1B4332] bg-[#1B4332] text-[#FFFFFF]'
                    : 'border-[#E2DFD7] bg-[#F7F5F0] text-[#52525B] hover:border-[#1B4332]/40 hover:text-[#18181B]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {filteredEntries.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#E2DFD7] bg-[#FFFFFF] px-4 py-10 text-center">
              <p className="font-serif-editorial text-[1.05rem] text-[#18181B]">
                Sin coincidencias
              </p>
              <p className="mt-1 font-sans-editorial text-[0.84rem] text-[#71717A]">
                Pruebe con otro término o restablezca el filtro de categoría.
              </p>
            </div>
          ) : (
            filteredEntries.map((entry) => {
              const isSelected = selectedId === entry.id;
              return (
                <article
                  key={entry.id}
                  ref={isSelected ? selectedCardRef : null}
                  className={`rounded-lg border bg-[#FFFFFF] p-4 transition-colors ${
                    isSelected
                      ? 'border-[#1B4332] ring-1 ring-[#1B4332]/20'
                      : 'border-[#E2DFD7]'
                  }`}
                >
                  <div className="mb-1.5 flex items-start justify-between gap-2">
                    <h3 className="font-serif-editorial text-[1.08rem] leading-snug font-semibold text-[#18181B]">
                      {entry.term}
                    </h3>
                    <span className="shrink-0 rounded border border-[#E2DFD7] bg-[#EFECE4] px-1.5 py-0.5 font-mono-quant text-[10px] tracking-wider text-[#52525B] uppercase">
                      {entry.category}
                    </span>
                  </div>

                  <p className="font-sans-editorial text-[0.86rem] leading-relaxed text-[#52525B]">
                    {entry.shortDef}
                  </p>

                  {entry.formula && (
                    <div className="mt-3 overflow-x-auto rounded border border-[#E2DFD7] bg-[#F7F5F0] px-3 py-2 text-center text-[0.88rem]">
                      <MathFormula latex={entry.formula} display={true} />
                    </div>
                  )}

                  <p className="mt-2 font-mono-quant text-[10px] tracking-wider text-[#71717A] uppercase">
                    Módulo {entry.moduleId.toUpperCase()}
                  </p>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
