import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { RichText } from './RichText';

export interface MythVsRealityProps {
  myth: string;
  reality: string;
  mythTitle?: string;
  realityTitle?: string;
}

export function MythVsReality({
  myth,
  reality,
  mythTitle = 'Mito frecuente',
  realityTitle = 'Realidad cuantitativa',
}: MythVsRealityProps) {
  return (
    <div className="my-6 grid grid-cols-1 overflow-hidden rounded-lg border border-[#E2DFD7] bg-[#FFFFFF] shadow-[0_1px_2px_rgba(24,24,27,0.03)] md:grid-cols-2 md:divide-x md:divide-[#E2DFD7]">
      <div className="border-t-[3px] border-t-[#9B2226] p-5">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded border border-[#9B2226]/20 bg-[#FBECEC] px-2.5 py-1 text-[11px] font-semibold tracking-wider text-[#9B2226] uppercase">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{mythTitle}</span>
        </div>
        <p className="font-sans-editorial text-[0.94rem] leading-relaxed text-[#52525B]">
          <RichText text={myth} />
        </p>
      </div>

      <div className="border-t-[3px] border-t-[#1B4332] p-5">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded border border-[#1B4332]/20 bg-[#EAF2EE] px-2.5 py-1 text-[11px] font-semibold tracking-wider text-[#1B4332] uppercase">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{realityTitle}</span>
        </div>
        <p className="font-sans-editorial text-[0.94rem] leading-relaxed text-[#18181B]">
          <RichText text={reality} />
        </p>
      </div>
    </div>
  );
}
