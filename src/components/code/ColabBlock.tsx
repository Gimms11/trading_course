import { useEffect, useRef, useState } from 'react';
import { Highlight, type PrismTheme } from 'prism-react-renderer';
import { Check, Code2, Copy, ExternalLink, Sigma } from 'lucide-react';
import { buildColabUrl } from '../../config/repo';
import { MathFormula } from '../pedagogy/MathFormula';
import { RichText } from '../pedagogy/RichText';

export interface ColabBlockProps {
  title: string;
  code: string;
  notebook: string;
  language?: string;
  formula?: string;
  theory?: string;
  caption?: string;
}

const EDITORIAL_QUANT_PRISM_THEME: PrismTheme = {
  plain: {
    color: '#18181B',
    backgroundColor: '#FFFFFF',
  },
  styles: [
    {
      types: ['comment', 'prolog', 'doctype', 'cdata'],
      style: { color: '#71717A', fontStyle: 'italic' },
    },
    {
      types: ['punctuation', 'operator'],
      style: { color: '#475569' },
    },
    {
      types: ['keyword', 'control', 'directive', 'unit', 'statement', 'atrule'],
      style: { color: '#1B4332', fontWeight: '600' },
    },
    {
      types: ['function', 'method', 'class-name'],
      style: { color: '#143326', fontWeight: '500' },
    },
    {
      types: ['string', 'char', 'attr-value', 'template-string'],
      style: { color: '#8C6D46' },
    },
    {
      types: ['number', 'boolean', 'constant', 'symbol', 'builtin', 'decorator'],
      style: { color: '#9B2226' },
    },
    {
      types: ['variable', 'property', 'parameter'],
      style: { color: '#18181B' },
    },
  ],
};

type ActiveTab = 'code' | 'theory';

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea fallback
  }

  let textarea: HTMLTextAreaElement | null = null;
  try {
    textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    return Boolean(document.execCommand('copy'));
  } catch {
    return false;
  } finally {
    textarea?.remove();
  }
}

export function ColabBlock({
  title,
  code,
  notebook,
  language = 'python',
  formula,
  theory,
  caption,
}: ColabBlockProps) {
  const hasTheory = Boolean(formula || theory);
  const [activeTab, setActiveTab] = useState<ActiveTab>('code');
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyTextSafely(code);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 2000);
  };

  const colabUrl = buildColabUrl(notebook);
  const normalizedLanguage = language.toLowerCase();

  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-[#E2DFD7] bg-[#FFFFFF] shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DFD7] bg-[#F2EFE8] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-sans-editorial text-[0.84rem] font-semibold text-[#18181B]">
            {title}
          </span>
          <span className="shrink-0 rounded border border-[#E2DFD7] bg-[#FFFFFF] px-1.5 py-0.5 font-mono-quant text-[10px] tracking-wider text-[#52525B] uppercase">
            {normalizedLanguage}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded border border-[#E2DFD7] bg-[#FFFFFF] px-2.5 py-1 text-[0.76rem] font-medium text-[#18181B] transition-colors hover:border-[#1B4332]/40 hover:bg-[#EAF2EE] hover:text-[#1B4332] focus-visible:outline-2 focus-visible:outline-[#1B4332] active:scale-[0.98]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#1B4332]" aria-hidden="true" />
                <span className="text-[#1B4332]">Copiado</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#52525B]" aria-hidden="true" />
                <span>Copiar</span>
              </>
            )}
          </button>

          <a
            href={colabUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded border border-[#1B4332] bg-[#1B4332] px-2.5 py-1 text-[0.76rem] font-medium text-[#FFFFFF] transition-colors hover:bg-[#143326] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] active:scale-[0.98]"
          >
            <span>Abrir en Colab</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {hasTheory && (
        <div
          role="tablist"
          aria-label={`Vistas para ${title}`}
          className="flex border-b border-[#E2DFD7] bg-[#FAF8F4] px-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'code'}
            onClick={() => setActiveTab('code')}
            className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-[0.78rem] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#1B4332] ${
              activeTab === 'code'
                ? 'border-[#1B4332] text-[#1B4332]'
                : 'border-transparent text-[#71717A] hover:text-[#18181B]'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            Python
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'theory'}
            onClick={() => setActiveTab('theory')}
            className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-[0.78rem] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#1B4332] ${
              activeTab === 'theory'
                ? 'border-[#1B4332] text-[#1B4332]'
                : 'border-transparent text-[#71717A] hover:text-[#18181B]'
            }`}
          >
            <Sigma className="h-3.5 w-3.5" aria-hidden="true" />
            Teoría y Fórmula
          </button>
        </div>
      )}

      {activeTab === 'code' ? (
        <div className="overflow-x-auto bg-[#FFFFFF]">
          <Highlight
            theme={EDITORIAL_QUANT_PRISM_THEME}
            code={code.trimEnd()}
            language={normalizedLanguage}
          >
            {({ className, style, tokens, getLineProps, getTokenProps }) => (
              <pre
                className={`${className} font-mono-quant m-0 min-w-full p-4 text-[0.82rem] leading-6`}
                style={{ ...style, backgroundColor: '#FFFFFF' }}
              >
                {tokens.map((line, lineIndex) => {
                  const lineProps = getLineProps({ line });
                  return (
                    <div key={lineIndex} {...lineProps} className="table-row">
                      <span
                        aria-hidden="true"
                        className="table-cell w-9 pr-4 text-right text-[0.74rem] text-[#A1A1AA] select-none tabular-nums"
                      >
                        {lineIndex + 1}
                      </span>
                      <span className="table-cell whitespace-pre">
                        {line.map((token, tokenIndex) => (
                          <span key={tokenIndex} {...getTokenProps({ token })} />
                        ))}
                      </span>
                    </div>
                  );
                })}
              </pre>
            )}
          </Highlight>
        </div>
      ) : (
        <div className="space-y-3 bg-[#FFFFFF] p-5">
          {formula && (
            <div className="overflow-x-auto rounded-md border border-[#E2DFD7] bg-[#F7F5F0] px-4 py-3 text-center">
              <MathFormula latex={formula} display={true} />
            </div>
          )}
          {theory && (
            <p className="font-sans-editorial text-[0.92rem] leading-relaxed text-[#52525B]">
              <RichText text={theory} />
            </p>
          )}
        </div>
      )}

      {caption && (
        <figcaption className="border-t border-[#E2DFD7] bg-[#FAF8F4] px-4 py-2 font-sans-editorial text-[0.78rem] text-[#71717A]">
          <RichText text={caption} />
        </figcaption>
      )}
    </figure>
  );
}
