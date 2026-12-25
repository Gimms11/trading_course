import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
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

interface PopoverCoords {
  top: number;
  left: number;
  width: number;
}

const VIEWPORT_PADDING = 12;
const POPOVER_GAP = 8;
const POPOVER_MAX_WIDTH = 300;
const ESTIMATED_POPOVER_HEIGHT = 220;

export function GlossaryTerm({ id, label }: GlossaryTermProps) {
  const { map, onSelectTerm } = useGlossary();
  const entry = map[id];
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords>({
    top: VIEWPORT_PADDING,
    left: VIEWPORT_PADDING,
    width: POPOVER_MAX_WIDTH,
  });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();

  const updatePosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn || typeof window === 'undefined') return;
    const rect = btn.getBoundingClientRect();
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;
    const width = Math.max(0, Math.min(POPOVER_MAX_WIDTH, vw - VIEWPORT_PADDING * 2));

    const idealLeft = rect.left + rect.width / 2 - width / 2;
    const left = Math.max(VIEWPORT_PADDING, Math.min(idealLeft, vw - VIEWPORT_PADDING - width));

    const measuredHeight = popoverRef.current?.getBoundingClientRect().height || 0;
    const popoverHeight = measuredHeight > 0 ? measuredHeight : ESTIMATED_POPOVER_HEIGHT;
    const spaceBelow = vh - rect.bottom - VIEWPORT_PADDING;
    const spaceAbove = rect.top - VIEWPORT_PADDING;

    const top =
      spaceBelow >= popoverHeight + POPOVER_GAP || spaceBelow >= spaceAbove
        ? Math.min(rect.bottom + POPOVER_GAP, Math.max(VIEWPORT_PADDING, vh - VIEWPORT_PADDING - popoverHeight))
        : Math.max(VIEWPORT_PADDING, rect.top - POPOVER_GAP - popoverHeight);

    setCoords({ top, left, width });
  }, []);

  const closeAndRestoreFocus = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;

    updatePosition();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeAndRestoreFocus();
      }
    };

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (buttonRef.current?.contains(target) || popoverRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open, updatePosition, closeAndRestoreFocus]);

  if (!entry) {
    return <span>{label ?? id}</span>;
  }

  const handleToggle = () => {
    if (!open) {
      updatePosition();
    }
    setOpen((prev) => !prev);
  };

  const popover =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={popoverRef}
            id={popoverId}
            role="dialog"
            aria-label={`Definición de ${entry.term}`}
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
            }}
            className="z-[60] rounded-lg border border-[#E2DFD7] bg-[#FFFFFF] p-3.5 text-left normal-case tracking-normal shadow-[0_8px_24px_-4px_rgba(24,24,27,0.12)]"
          >
            <div className="mb-2 flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1">
                <span className="font-serif-editorial text-[1.02rem] leading-snug font-semibold text-[#18181B]">
                  {entry.term}
                </span>
                <span className="inline-flex w-fit items-center rounded border border-[#E2DFD7] bg-[#EFECE4] px-1.5 py-0.5 font-mono-quant text-[10px] font-medium tracking-wider text-[#52525B] uppercase">
                  {entry.category}
                </span>
              </div>
              <button
                type="button"
                onClick={closeAndRestoreFocus}
                aria-label="Cerrar definición"
                className="rounded p-1 text-[#5C5C66] transition-colors hover:bg-[#EFECE4] hover:text-[#18181B] focus-visible:outline-2 focus-visible:outline-[#1B4332]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <p className="font-sans-editorial text-[0.84rem] leading-relaxed text-[#52525B]">
              {entry.shortDef}
            </p>

            {entry.formula && (
              <div className="mt-2.5 rounded border border-[#E2DFD7] bg-[#F7F5F0] px-2.5 py-2 text-center text-[0.86rem]">
                <MathFormula latex={entry.formula} display={true} />
              </div>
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
          </div>,
          document.body,
        )
      : null;

  return (
    <span className="inline">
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
      {popover}
    </span>
  );
}
