import React from 'react';
import { GlossaryTerm } from './GlossaryTerm';
import { MathFormula } from './MathFormula';

export interface RichTextProps {
  text: string;
  className?: string;
}

/**
 * Find the closing `]]` index starting from `from`, respecting single `[` `]`
 * pairs inside LaTeX expressions such as `[[math:E[R_t]]]`.
 */
function findTokenEnd(input: string, from: number): number {
  let bracketDepth = 0;
  for (let i = from; i < input.length - 1; i++) {
    const ch = input[i];
    if (ch === '[') {
      bracketDepth += 1;
    } else if (ch === ']') {
      if (bracketDepth > 0) {
        bracketDepth -= 1;
      } else if (input[i + 1] === ']') {
        return i;
      }
    }
  }
  return -1;
}

function renderInlineNodes(input: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  let tokenIndex = 0;

  while (cursor < input.length) {
    const nextTerm = input.indexOf('[[term:', cursor);
    const nextMath = input.indexOf('[[math:', cursor);
    const nextBold = input.indexOf('**', cursor);
    const nextCode = input.indexOf('`', cursor);

    const candidates: Array<{ pos: number; kind: 'term' | 'math' | 'bold' | 'code' }> = [];
    if (nextTerm !== -1) candidates.push({ pos: nextTerm, kind: 'term' });
    if (nextMath !== -1) candidates.push({ pos: nextMath, kind: 'math' });
    if (nextBold !== -1) candidates.push({ pos: nextBold, kind: 'bold' });
    if (nextCode !== -1) candidates.push({ pos: nextCode, kind: 'code' });

    if (candidates.length === 0) {
      nodes.push(input.slice(cursor));
      break;
    }

    candidates.sort((a, b) => a.pos - b.pos);
    const earliest = candidates[0];

    if (earliest.pos > cursor) {
      nodes.push(input.slice(cursor, earliest.pos));
    }

    const key = `${keyPrefix}-${tokenIndex++}`;

    if (earliest.kind === 'term') {
      const contentStart = earliest.pos + '[[term:'.length;
      const end = input.indexOf(']]', contentStart);
      if (end === -1) {
        nodes.push(input.slice(earliest.pos));
        break;
      }
      const raw = input.slice(contentStart, end);
      const pipeIndex = raw.indexOf('|');
      const id = (pipeIndex === -1 ? raw : raw.slice(0, pipeIndex)).trim();
      const label = pipeIndex === -1 ? undefined : raw.slice(pipeIndex + 1).trim();
      if (id) {
        nodes.push(<GlossaryTerm key={key} id={id} label={label || undefined} />);
      } else {
        nodes.push(input.slice(earliest.pos, end + 2));
      }
      cursor = end + 2;
      continue;
    }

    if (earliest.kind === 'math') {
      const contentStart = earliest.pos + '[[math:'.length;
      const end = findTokenEnd(input, contentStart);
      if (end === -1) {
        nodes.push(input.slice(earliest.pos));
        break;
      }
      const latex = input.slice(contentStart, end).trim();
      if (latex) {
        nodes.push(<MathFormula key={key} latex={latex} display={false} />);
      } else {
        nodes.push(input.slice(earliest.pos, end + 2));
      }
      cursor = end + 2;
      continue;
    }

    if (earliest.kind === 'bold') {
      const contentStart = earliest.pos + 2;
      const end = input.indexOf('**', contentStart);
      if (end === -1) {
        nodes.push(input.slice(earliest.pos, contentStart));
        cursor = contentStart;
        continue;
      }
      const inner = input.slice(contentStart, end);
      nodes.push(
        <strong key={key} className="font-semibold text-[#18181B]">
          {renderInlineNodes(inner, `${key}-b`)}
        </strong>,
      );
      cursor = end + 2;
      continue;
    }

    // Inline code
    const contentStart = earliest.pos + 1;
    const end = input.indexOf('`', contentStart);
    if (end === -1) {
      nodes.push(input.slice(earliest.pos, contentStart));
      cursor = contentStart;
      continue;
    }
    const codeText = input.slice(contentStart, end);
    nodes.push(
      <code
        key={key}
        className="font-mono-quant rounded border border-[#E2DFD7] bg-[#EFECE4] px-1.5 py-0.5 text-[0.86em] text-[#18181B]"
      >
        {codeText}
      </code>,
    );
    cursor = end + 1;
  }

  return nodes;
}

export function RichText({ text, className }: RichTextProps) {
  const nodes = renderInlineNodes(text, 'rt');
  if (className) {
    return <span className={className}>{nodes}</span>;
  }
  return <>{nodes}</>;
}
