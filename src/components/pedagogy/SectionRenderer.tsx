import { AlertTriangle, Info, Lightbulb } from 'lucide-react';
import type { ContentBlock, ModuleSection } from '../../types/course';
import { ColabBlock } from '../code/ColabBlock';
import { MathFormula } from './MathFormula';
import { MythVsReality } from './MythVsReality';
import { RichText } from './RichText';

export interface SectionRendererProps {
  section: ModuleSection;
}

function renderBlock(block: ContentBlock, key: string) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p
          key={key}
          className="font-sans-editorial text-[0.99rem] leading-[1.78] text-[#27272A]"
        >
          <RichText text={block.text} />
        </p>
      );

    case 'bullets': {
      const ListTag = block.ordered ? 'ol' : 'ul';
      const listClasses = block.ordered
        ? 'list-decimal space-y-2.5 pl-6 marker:font-mono-quant marker:text-[0.86rem] marker:text-[#1B4332]'
        : 'list-disc space-y-2.5 pl-5 marker:text-[#1B4332]';
      return (
        <ListTag
          key={key}
          className={`${listClasses} font-sans-editorial text-[0.96rem] leading-[1.72] text-[#27272A]`}
        >
          {block.items.map((item, idx) => (
            <li key={idx} className="pl-1">
              <RichText text={item} />
            </li>
          ))}
        </ListTag>
      );
    }

    case 'formula':
      return (
        <div
          key={key}
          className="my-5 rounded-lg border border-[#E2DFD7] bg-[#FFFFFF] px-5 py-4 shadow-[0_1px_2px_rgba(24,24,27,0.03)]"
        >
          {block.label && (
            <p className="mb-2 font-mono-quant text-[11px] font-medium tracking-[0.04em] text-[#5C5C66] normal-case">
              <RichText text={block.label} />
            </p>
          )}
          <div className="overflow-x-auto py-1 text-center">
            <MathFormula latex={block.latex} display={true} />
          </div>
          {block.explanation && (
            <p className="mt-3 border-t border-[#E2DFD7] pt-3 font-sans-editorial text-[0.88rem] leading-relaxed text-[#52525B]">
              <RichText text={block.explanation} />
            </p>
          )}
        </div>
      );

    case 'callout': {
      const variantConfig = {
        note: {
          container: 'border-[#E2DFD7] border-l-[#475569] bg-[#FAF8F4]',
          titleColor: 'text-[#18181B]',
          iconColor: 'text-[#475569]',
          Icon: Info,
        },
        tip: {
          container: 'border-[#1B4332]/20 border-l-[#1B4332] bg-[#EAF2EE]/55',
          titleColor: 'text-[#143326]',
          iconColor: 'text-[#1B4332]',
          Icon: Lightbulb,
        },
        warning: {
          container: 'border-[#9B2226]/20 border-l-[#9B2226] bg-[#FBECEC]/60',
          titleColor: 'text-[#7A1B1E]',
          iconColor: 'text-[#9B2226]',
          Icon: AlertTriangle,
        },
      }[block.variant];

      const Icon = variantConfig.Icon;

      return (
        <aside
          key={key}
          className={`my-5 rounded-r-lg border border-l-[3px] px-4 py-3.5 ${variantConfig.container}`}
        >
          <div className="flex items-start gap-3">
            <Icon
              className={`mt-0.5 h-4 w-4 shrink-0 ${variantConfig.iconColor}`}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p
                className={`font-sans-editorial text-[0.86rem] font-semibold ${variantConfig.titleColor}`}
              >
                {block.title}
              </p>
              <p className="mt-1 font-sans-editorial text-[0.91rem] leading-relaxed text-[#52525B]">
                <RichText text={block.text} />
              </p>
            </div>
          </div>
        </aside>
      );
    }

    case 'myth-vs-reality':
      return (
        <MythVsReality
          key={key}
          myth={block.myth}
          reality={block.reality}
          mythTitle={block.mythTitle}
          realityTitle={block.realityTitle}
        />
      );

    case 'colab':
      return (
        <ColabBlock
          key={key}
          title={block.title}
          code={block.code}
          notebook={block.notebook}
          language={block.language}
          formula={block.formula}
          theory={block.theory}
          caption={block.caption}
        />
      );

    case 'table':
      return (
        <figure
          key={key}
          className="my-6 overflow-hidden rounded-lg border border-[#E2DFD7] bg-[#FFFFFF]"
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E2DFD7] bg-[#F2EFE8]">
                  {block.headers.map((header, hIndex) => (
                    <th
                      key={hIndex}
                      className="whitespace-nowrap px-4 py-2.5 font-sans-editorial text-[0.78rem] font-semibold tracking-wide text-[#52525B] uppercase"
                    >
                      <RichText text={header} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DFD7]">
                {block.rows.map((row, rIndex) => (
                  <tr
                    key={rIndex}
                    className="transition-colors hover:bg-[#FAF8F4]"
                  >
                    {row.map((cell, cIndex) => (
                      <td
                        key={cIndex}
                        className="px-4 py-2.5 align-top font-sans-editorial text-[0.88rem] leading-relaxed text-[#27272A] tabular-nums"
                      >
                        <RichText text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.caption && (
            <figcaption className="border-t border-[#E2DFD7] bg-[#FAF8F4] px-4 py-2 font-sans-editorial text-[0.78rem] text-[#5C5C66]">
              <RichText text={block.caption} />
            </figcaption>
          )}
        </figure>
      );
  }
}

export function SectionRenderer({ section }: SectionRendererProps) {
  return (
    <section
      id={section.id}
      aria-labelledby={`section-heading-${section.id}`}
      className="scroll-mt-8 py-6"
    >
      <div className="mb-4 flex items-baseline gap-3 border-b border-[#E2DFD7] pb-2.5">
        <span className="font-mono-quant text-[0.82rem] font-medium text-[#1B4332] tabular-nums">
          {section.number}
        </span>
        <h2
          id={`section-heading-${section.id}`}
          className="font-serif-editorial text-[1.6rem] leading-snug font-semibold tracking-[-0.015em] text-[#18181B]"
        >
          {section.title}
        </h2>
      </div>

      <div className="space-y-4">
        {section.blocks.map((block, index) => renderBlock(block, `${section.id}-b-${index}`))}
      </div>
    </section>
  );
}
