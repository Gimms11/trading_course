import { useEffect, useRef, useState } from 'react';
import { Check, Copy, NotebookPen } from 'lucide-react';
import type { ModuleId } from '../../types/course';

export interface ModuleNotesProps {
  moduleId: ModuleId;
  value: string;
  onChange: (value: string) => void;
}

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

export function ModuleNotes({ moduleId, value, onChange }: ModuleNotesProps) {
  const textareaId = `module-notes-${moduleId}`;
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const trimmedValue = value.trim();
  const isEmpty = trimmedValue.length === 0;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyMarkdown = async () => {
    if (isEmpty) return;
    const markdown = `# Notas · ${moduleId.toUpperCase()}\n\n${trimmedValue}`;
    const ok = await copyTextSafely(markdown);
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

  return (
    <section
      aria-labelledby={`${textareaId}-label`}
      className="mt-8 rounded-lg border border-[#E2DFD7] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(24,24,27,0.03)]"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <label
          id={`${textareaId}-label`}
          htmlFor={textareaId}
          className="inline-flex items-center gap-2 font-serif-editorial text-[1.22rem] font-semibold text-[#18181B]"
        >
          <NotebookPen className="h-4 w-4 text-[#1B4332]" aria-hidden="true" />
          Notas de estudio
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-sans-editorial text-[0.76rem] text-[#5C5C66]">
            <Check className="h-3.5 w-3.5 text-[#1B4332]" aria-hidden="true" />
            Guardado automáticamente en este navegador
          </span>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            disabled={isEmpty}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded border border-[#E2DFD7] bg-[#FFFFFF] px-2.5 py-1 text-[0.75rem] font-medium text-[#18181B] transition-colors hover:border-[#1B4332]/40 hover:bg-[#EAF2EE] hover:text-[#1B4332] focus-visible:outline-2 focus-visible:outline-[#1B4332] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-[#E2DFD7] disabled:hover:bg-[#FFFFFF] disabled:hover:text-[#18181B]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#1B4332]" aria-hidden="true" />
                <span className="text-[#1B4332]">Copiado</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#5C5C66]" aria-hidden="true" />
                <span>Copiar Markdown</span>
              </>
            )}
          </button>
        </div>
      </div>

      <textarea
        id={textareaId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={5}
        placeholder="Escribe dudas, hipótesis para probar en Colab o conclusiones clave de este módulo..."
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent 0, transparent 27px, rgba(226, 223, 215, 0.55) 27px, rgba(226, 223, 215, 0.55) 28px)',
          lineHeight: '28px',
        }}
        className="w-full resize-y rounded-md border border-[#E2DFD7] bg-[#FAF8F4] px-3.5 py-2 font-sans-editorial text-[0.92rem] text-[#18181B] placeholder:text-[#5C5C66]/80 focus:border-[#1B4332] focus:bg-[#FFFFFF] focus:outline-none"
      />
    </section>
  );
}
