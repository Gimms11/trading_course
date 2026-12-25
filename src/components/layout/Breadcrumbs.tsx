import { CheckCircle2, ChevronRight } from 'lucide-react';

export interface BreadcrumbsProps {
  moduleNumber: string;
  moduleTitle: string;
  isCompleted: boolean;
}

export function Breadcrumbs({ moduleNumber, moduleTitle, isCompleted }: BreadcrumbsProps) {
  return (
    <nav
      aria-label="Ruta de navegación"
      className="mb-6 flex flex-wrap items-center justify-between gap-2 text-[0.8rem]"
    >
      <ol className="flex min-w-0 items-center gap-1.5 text-[#5C5C66]">
        <li className="shrink-0 font-sans-editorial">Quant ETF Lab</li>
        <li aria-hidden="true" className="shrink-0 text-[#A1A1AA]">
          <ChevronRight className="h-3.5 w-3.5" />
        </li>
        <li className="font-mono-quant shrink-0 font-medium text-[#1B4332]">
          {moduleNumber}
        </li>
        <li aria-hidden="true" className="shrink-0 text-[#A1A1AA]">
          <ChevronRight className="h-3.5 w-3.5" />
        </li>
        <li className="truncate font-sans-editorial font-medium text-[#18181B]">
          {moduleTitle}
        </li>
      </ol>

      {isCompleted && (
        <span className="inline-flex shrink-0 items-center gap-1 rounded border border-[#1B4332]/25 bg-[#EAF2EE] px-2 py-0.5 font-sans-editorial text-[0.74rem] font-medium text-[#1B4332]">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Completado
        </span>
      )}
    </nav>
  );
}
