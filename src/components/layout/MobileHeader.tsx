import { BookOpen, Menu } from 'lucide-react';

export interface MobileHeaderProps {
  activeTitle: string;
  completionPercent: number;
  onOpenMenu: () => void;
  onOpenGlossary: () => void;
}

export function MobileHeader({
  activeTitle,
  completionPercent,
  onOpenMenu,
  onOpenGlossary,
}: MobileHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[#E2DFD7] bg-[#F2EFE8]/95 px-3 py-2.5 backdrop-blur-sm lg:hidden">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Abrir menú de navegación"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E2DFD7] bg-[#FFFFFF] text-[#18181B] transition-colors hover:bg-[#EFECE4] focus-visible:outline-2 focus-visible:outline-[#1B4332] active:scale-[0.98]"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <p className="truncate font-serif-editorial text-[0.96rem] leading-tight font-semibold text-[#18181B]">
            {activeTitle}
          </p>
          <p className="font-mono-quant text-[10px] text-[#5C5C66] tabular-nums">
            Progreso: {completionPercent}%
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenGlossary}
        aria-label="Abrir glosario"
        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E2DFD7] bg-[#FFFFFF] px-2.5 py-1.5 text-[0.76rem] font-medium text-[#1B4332] transition-colors hover:bg-[#EAF2EE] focus-visible:outline-2 focus-visible:outline-[#1B4332] active:scale-[0.98]"
      >
        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Glosario</span>
      </button>
    </header>
  );
}
