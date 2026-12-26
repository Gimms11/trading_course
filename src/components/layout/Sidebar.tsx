import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, Clock, RotateCcw, Search, X } from 'lucide-react';
import type { CourseModule, GlossaryEntry, ModuleId } from '../../types/course';

export type SidebarModuleItem = Pick<
  CourseModule,
  'id' | 'numberLabel' | 'shortTitle' | 'readingMinutes'
>;

export interface SidebarProps {
  modules: SidebarModuleItem[];
  activeModuleId: ModuleId;
  completedModules: ModuleId[];
  completionPercent: number;
  glossaryEntries: GlossaryEntry[];
  onSelectModule: (id: ModuleId) => void;
  onOpenGlossary: (query?: string, termId?: string) => void;
  onResetProgress: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function Sidebar({
  modules,
  activeModuleId,
  completedModules,
  completionPercent,
  glossaryEntries,
  onSelectModule,
  onOpenGlossary,
  onResetProgress,
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const mobileCloseButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseMobileRef = useRef(onCloseMobile);
  onCloseMobileRef.current = onCloseMobile;

  const completedSet = useMemo(() => new Set<ModuleId>(completedModules), [completedModules]);
  const completedCount = useMemo(
    () => modules.filter((mod) => completedSet.has(mod.id)).length,
    [modules, completedSet],
  );
  const totalModules = modules.length;

  useEffect(() => {
    if (!mobileOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    mobileCloseButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseMobileRef.current?.();
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
    };
  }, [mobileOpen]);

  const quickMatches = useMemo(() => {
    const trimmed = glossaryQuery.trim();
    if (!trimmed) return [];
    const needle = normalizeText(trimmed);
    return glossaryEntries
      .filter(
        (entry) =>
          normalizeText(entry.term).includes(needle) ||
          normalizeText(entry.shortDef).includes(needle) ||
          normalizeText(entry.category).includes(needle),
      )
      .slice(0, 5);
  }, [glossaryEntries, glossaryQuery]);

  const handleSelectModule = (id: ModuleId) => {
    onSelectModule(id);
    onCloseMobile?.();
  };

  const handleOpenGlossaryMatch = (entry: GlossaryEntry) => {
    onOpenGlossary(glossaryQuery.trim(), entry.id);
    setGlossaryQuery('');
    onCloseMobile?.();
  };

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmingReset(false);
  };

  const renderContent = (idPrefix: 'desktop' | 'mobile') => {
    const searchInputId = `${idPrefix}-glossary-search`;

    return (
      <div className="flex h-full w-[260px] flex-col border-r border-[#E2DFD7] bg-[#F2EFE8]">
        {/* Brand header */}
        <div className="flex items-start justify-between gap-2 border-b border-[#E2DFD7] px-5 py-3.5">
          <div>
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="flex h-6 w-6 items-center justify-center rounded bg-[#1B4332] font-serif-editorial text-[0.95rem] font-semibold text-[#F7F5F0]"
              >
                Q
              </span>
              <span className="font-serif-editorial text-[1.15rem] font-semibold tracking-[-0.01em] text-[#18181B]">
                Quant ETF Lab
              </span>
            </div>
            <p className="mt-1 font-sans-editorial text-[0.74rem] text-[#5C5C66]">
              Guía cuantitativa desde cero
            </p>
          </div>

          {onCloseMobile && idPrefix === 'mobile' && (
            <button
              ref={mobileCloseButtonRef}
              type="button"
              onClick={onCloseMobile}
              aria-label="Cerrar menú"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E2DFD7] bg-[#FFFFFF] text-[#52525B] lg:hidden"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Progress summary */}
        <div className="border-b border-[#E2DFD7] px-5 py-2.5">
          <div className="mb-1.5 flex items-center justify-between text-[0.75rem]">
            <span className="font-sans-editorial font-medium text-[#52525B]">Progreso del curso</span>
            <span className="font-mono-quant font-semibold text-[#1B4332] tabular-nums">
              {completedCount}/{totalModules} · {completionPercent}%
            </span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2DFD7]"
            role="progressbar"
            aria-valuenow={completionPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progreso total del curso"
          >
            <div
              className="h-full rounded-full bg-[#1B4332] transition-[width] duration-300"
              style={{ width: `${Math.min(100, Math.max(0, completionPercent))}%` }}
            />
          </div>
          <p className="mt-1 font-sans-editorial text-[11px] leading-tight text-[#5C5C66]">
            Aprueba cada quiz · ~6 h totales
          </p>
        </div>

        {/* Module navigation */}
        <nav aria-label="Módulos del curso" className="flex-1 overflow-y-auto px-3 py-2.5">
          <p className="mb-1.5 px-2 font-mono-quant text-[10px] font-medium tracking-[0.14em] text-[#5C5C66] uppercase">
            Módulos
          </p>

          <ul className="space-y-0.5">
            {modules.map((mod) => {
              const isActive = mod.id === activeModuleId;
              const isCompleted = completedSet.has(mod.id);
              return (
                <li key={mod.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectModule(mod.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex w-full cursor-pointer items-start gap-2.5 rounded-md px-2.5 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#1B4332] active:scale-[0.98] ${
                      isActive
                        ? 'border border-[#1B4332]/20 bg-[#FFFFFF] text-[#18181B] shadow-[0_1px_2px_rgba(24,24,27,0.04)]'
                        : 'border border-transparent text-[#52525B] hover:bg-[#EFECE4] hover:text-[#18181B]'
                    }`}
                  >
                    <span
                      className={`font-mono-quant mt-0.5 shrink-0 text-[0.72rem] font-semibold ${
                        isActive ? 'text-[#1B4332]' : 'text-[#5C5C66]'
                      }`}
                    >
                      {mod.numberLabel}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span
                        className={`block font-sans-editorial text-[0.83rem] leading-snug ${
                          isActive ? 'font-semibold text-[#18181B]' : 'font-medium'
                        }`}
                      >
                        {mod.shortTitle}
                      </span>
                      <span className="mt-0.5 inline-flex items-center gap-1 font-mono-quant text-[10px] text-[#5C5C66] tabular-nums">
                        <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                        {mod.readingMinutes} min lectura
                      </span>
                    </span>

                    {isCompleted && (
                      <CheckCircle2
                        role="img"
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]"
                        aria-label="Completado"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Live glossary quick search */}
          <div className="mt-2.5 border-t border-[#E2DFD7] pt-2.5">
            <div className="mb-2 flex items-center justify-between px-2">
              <label
                htmlFor={searchInputId}
                className="font-mono-quant text-[10px] font-medium tracking-[0.14em] text-[#5C5C66] uppercase"
              >
                Glosario rápido
              </label>
              <button
                type="button"
                onClick={() => {
                  onOpenGlossary(glossaryQuery.trim());
                  onCloseMobile?.();
                }}
                className="inline-flex items-center gap-1 font-sans-editorial text-[0.72rem] font-medium text-[#1B4332] hover:underline focus-visible:outline-2 focus-visible:outline-[#1B4332]"
              >
                <BookOpen className="h-3 w-3" aria-hidden="true" />
                Ver todo
              </button>
            </div>

            <div className="relative px-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[#5C5C66]"
                aria-hidden="true"
              />
              <input
                id={searchInputId}
                type="search"
                value={glossaryQuery}
                onChange={(event) => setGlossaryQuery(event.target.value)}
                placeholder="Buscar término..."
                className="w-full rounded-md border border-[#E2DFD7] bg-[#FFFFFF] py-1.5 pr-2.5 pl-8 font-sans-editorial text-[0.8rem] text-[#18181B] placeholder:text-[#5C5C66] focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            {glossaryQuery.trim().length > 0 && (
              <div className="mt-2 px-1">
                {quickMatches.length === 0 ? (
                  <p className="rounded-md border border-[#E2DFD7] bg-[#FFFFFF] px-2.5 py-2 font-sans-editorial text-[0.76rem] text-[#5C5C66]">
                    Sin resultados para «{glossaryQuery.trim()}».
                  </p>
                ) : (
                  <ul
                    aria-label="Resultados rápidos del glosario"
                    className="divide-y divide-[#E2DFD7] overflow-hidden rounded-md border border-[#E2DFD7] bg-[#FFFFFF]"
                  >
                    {quickMatches.map((entry) => (
                      <li key={entry.id}>
                        <button
                          type="button"
                          onClick={() => handleOpenGlossaryMatch(entry)}
                          className="flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-left transition-colors hover:bg-[#EAF2EE] focus-visible:outline-2 focus-visible:outline-[#1B4332]"
                        >
                          <span className="truncate font-sans-editorial text-[0.78rem] font-medium text-[#18181B]">
                            {entry.term}
                          </span>
                          <span className="shrink-0 font-mono-quant text-[9px] text-[#5C5C66] uppercase">
                            {entry.category}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </nav>

        {/* Footer reset progress */}
        <div className="border-t border-[#E2DFD7] px-4 py-2.5">
          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 py-1.5 font-sans-editorial text-[0.75rem] text-[#5C5C66] transition-colors hover:bg-[#EFECE4] hover:text-[#9B2226] focus-visible:outline-2 focus-visible:outline-[#9B2226]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reiniciar progreso
            </button>
          ) : (
            <div className="space-y-2 rounded-md border border-[#9B2226]/25 bg-[#FBECEC] p-2.5">
              <p className="font-sans-editorial text-[0.74rem] leading-snug text-[#7A1B1E]">
                ¿Borrar progreso, quizzes y notas locales?
              </p>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="flex-1 rounded bg-[#9B2226] px-2 py-1 font-sans-editorial text-[0.73rem] font-medium text-[#FFFFFF] transition-colors hover:bg-[#7A1B1E] focus-visible:outline-2 focus-visible:outline-[#9B2226] active:scale-[0.98]"
                >
                  Confirmar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="flex-1 rounded border border-[#E2DFD7] bg-[#FFFFFF] px-2 py-1 font-sans-editorial text-[0.73rem] font-medium text-[#52525B] transition-colors hover:bg-[#EFECE4] focus-visible:outline-2 focus-visible:outline-[#1B4332]"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:flex lg:w-[260px]">
        {renderContent('desktop')}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navegación de módulos"
        >
          <div
            className="fixed inset-0 bg-[#18181B]/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full shadow-[8px_0_24px_-4px_rgba(24,24,27,0.18)]">
            {renderContent('mobile')}
          </aside>
        </div>
      )}
    </>
  );
}
