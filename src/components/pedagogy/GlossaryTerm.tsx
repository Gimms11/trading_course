import React, {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { BookOpen, X } from 'lucide-react';
import type { GlossaryEntry } from '../../types/course';
import { MathFormula } from './MathFormula';

interface GlossaryContextValue {
  entries: GlossaryEntry[];
  map: Record<string, GlossaryEntry>;
  onSelectTerm?: (entry: GlossaryEntry) => void;
}

const DEFAULT_CONTEXT: GlossaryContextValue = {
  entries: [],
  map: {},
};

const GlossaryContext = createContext<GlossaryContextValue>(DEFAULT_CONTEXT);

export interface GlossaryProviderProps {
  entries: GlossaryEntry[];
  onSelectTerm?: (entry: GlossaryEntry) => void;
  children: React.ReactNode;
}

export function GlossaryProvider({ entries, onSelectTerm, children }: GlossaryProviderProps) {
  const value = useMemo<GlossaryContextValue>(() => {
    const map: Record<string, GlossaryEntry> = {};
    for (const entry of entries) {
      map[entry.id] = entry;
    }
    return { entries, map, onSelectTerm };
  }, [entries, onSelectTerm]);

  return <GlossaryContext.Provider value={value}>{children}</GlossaryContext.Provider>;
}

export function useGlossary(): GlossaryContextValue {
  return useContext(GlossaryContext);
}

export interface GlossaryTermProps {
  id: string;
  label?: string;
}

type HorizontalAlign = 'left' | 'center' | 'right';

export function GlossaryTerm({ id, label }: GlossaryTermProps) {
  const { map, onSelectTerm } = useGlossary();
  const entry = map[id];
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<HorizontalAlign>('center');
  const containerRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverId = useId();

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [open]);

  if (!entry) {
    return <span>{label ?? id}</span>;
  }

  const updateAlignment = () => {
    const btn = buttonRef.current;
    if (!btn || typeof window === 'undefined') return;
    const rect = btn.getBoundingClientRect();
    const vw = window.innerWidth || 1024;
    if (rect.width === 0 && rect.left === 0) {
      setAlign('center');
      return;
    }
    const popoverHalf = 160;
    const centerX = rect.left + rect.width / 2;
    if (centerX < popoverHalf) {
      setAlign('left');
    } else if (vw - centerX < popoverHalf) {
      setAlign('right');
    } else {
      setAlign('center');
    }
  };

  const handleToggle = () => {
    if (!open) {
      updateAlignment();
    }
    setOpen((prev) => !prev);
  };

  const alignClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  return (
    <span ref={containerRef} className="relative inline">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        onClick={handleToggle}
        className="inline cursor-pointer rounded-sm border-b border-dotted border-[#1B4332] bg-transparent px-0.5 font-medium text-[#1B4332] transition-colors hover:bg-[#EAF2EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] active:scale-[0.98]"
      >
        {label ?? entry.term}
      </button>

      {open && (
        <span
          id={popoverId}
          role="dialog"
          aria-label={`Definición de ${entry.term}`}
          className={`absolute top-full z-40 mt-2 block w-[min(300px,calc(100vw-2rem))] rounded-lg border border-[#E2DFD7] bg-[#FFFFFF] p-3.5 text-left shadow-[0_8px_24px_-4px_rgba(24,24,27,0.12)] ${alignClass}`}
        >
          <span className="mb-2 flex items-start justify-between gap-2">
            <span className="flex flex-col gap-1">
              <span className="font-serif-editorial text-[1.02rem] leading-snug font-semibold text-[#18181B]">
                {entry.term}
              </span>
              <span className="inline-flex w-fit items-center rounded border border-[#E2DFD7] bg-[#EFECE4] px-1.5 py-0.5 font-mono-quant text-[10px] font-medium tracking-wider text-[#52525B] uppercase">
                {entry.category}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar definición"
              className="rounded p-1 text-[#71717A] transition-colors hover:bg-[#EFECE4] hover:text-[#18181B] focus-visible:outline-2 focus-visible:outline-[#1B4332]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </span>

          <span className="block font-sans-editorial text-[0.84rem] leading-relaxed text-[#52525B]">
            {entry.shortDef}
          </span>

          {entry.formula && (
            <span className="mt-2.5 block rounded border border-[#E2DFD7] bg-[#F7F5F0] px-2.5 py-2 text-center text-[0.86rem]">
              <MathFormula latex={entry.formula} display={true} />
            </span>
          )}

          {onSelectTerm && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onSelectTerm(entry);
              }}
              className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded border border-[#E2DFD7] bg-[#F7F5F0] px-2.5 py-1.5 text-[0.78rem] font-medium text-[#1B4332] transition-colors hover:border-[#1B4332]/40 hover:bg-[#EAF2EE] focus-visible:outline-2 focus-visible:outline-[#1B4332] active:scale-[0.98]"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Ver en el glosario
            </button>
          )}
        </span>
      )}
    </span>
  );
}
