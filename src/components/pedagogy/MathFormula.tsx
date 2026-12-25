import { useMemo } from 'react';
import katex from 'katex';

export interface MathFormulaProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export function MathFormula({ latex, display = false, className = '' }: MathFormulaProps) {
  const html = useMemo(
    () =>
      katex.renderToString(latex, {
        displayMode: !!display,
        throwOnError: false,
        strict: 'ignore',
      }),
    [latex, display],
  );

  if (display) {
    return (
      <div
        className={`overflow-x-auto py-1 text-[#18181B] ${className}`.trim()}
        aria-label={`Fórmula matemática: ${latex}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={`inline-block align-baseline text-[#18181B] ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
