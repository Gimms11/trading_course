import { Check, NotebookPen } from 'lucide-react';
import type { ModuleId } from '../../types/course';

export interface ModuleNotesProps {
  moduleId: ModuleId;
  value: string;
  onChange: (value: string) => void;
}

export function ModuleNotes({ moduleId, value, onChange }: ModuleNotesProps) {
  const textareaId = `module-notes-${moduleId}`;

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

        <span className="inline-flex items-center gap-1.5 font-sans-editorial text-[0.76rem] text-[#5C5C66]">
          <Check className="h-3.5 w-3.5 text-[#1B4332]" aria-hidden="true" />
          Guardado automáticamente en este navegador
        </span>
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
