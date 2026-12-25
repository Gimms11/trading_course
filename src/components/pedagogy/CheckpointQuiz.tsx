import { useMemo } from 'react';
import { CheckCircle2, RotateCcw, XCircle, Award } from 'lucide-react';
import type { ModuleId, QuizQuestion } from '../../types/course';
import { RichText } from './RichText';

export interface CheckpointQuizProps {
  moduleId: ModuleId;
  questions: QuizQuestion[];
  savedAnswers: Record<string, number>;
  isCompleted: boolean;
  onAnswer: (
    questionId: string,
    selectedIndex: number,
    totalQuestions: number,
    correctMap: Record<string, number>,
  ) => void;
  onReset: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function CheckpointQuiz({
  moduleId,
  questions,
  savedAnswers,
  isCompleted,
  onAnswer,
  onReset,
}: CheckpointQuizProps) {
  const correctMap = useMemo<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const q of questions) {
      map[q.id] = q.correctIndex;
    }
    return map;
  }, [questions]);

  const answeredCount = questions.filter((q) => savedAnswers[q.id] !== undefined).length;
  const correctCount = questions.filter((q) => savedAnswers[q.id] === q.correctIndex).length;
  const allCorrect = questions.length > 0 && correctCount === questions.length;
  const showCompletedBanner = isCompleted || allCorrect;

  return (
    <section
      aria-labelledby={`quiz-heading-${moduleId}`}
      className="mt-12 rounded-lg border border-[#E2DFD7] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(24,24,27,0.03)] sm:p-7"
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[#E2DFD7] pb-4">
        <div>
          <p className="font-mono-quant text-[11px] font-medium tracking-[0.14em] text-[#1B4332] uppercase">
            Verificación conceptual
          </p>
          <h3
            id={`quiz-heading-${moduleId}`}
            className="font-serif-editorial mt-1 text-[1.5rem] leading-tight font-semibold text-[#18181B]"
          >
            Checkpoint de comprensión
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono-quant rounded border border-[#E2DFD7] bg-[#F7F5F0] px-2.5 py-1 text-[0.78rem] font-medium text-[#52525B] tabular-nums">
            {correctCount}/{questions.length} correctas
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded border border-[#E2DFD7] bg-[#FFFFFF] px-2.5 py-1 text-[0.78rem] font-medium text-[#52525B] transition-colors hover:border-[#18181B]/30 hover:bg-[#EFECE4] hover:text-[#18181B] focus-visible:outline-2 focus-visible:outline-[#1B4332] active:scale-[0.98]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reiniciar quiz
            </button>
          )}
        </div>
      </div>

      {showCompletedBanner && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-md border border-[#1B4332]/25 bg-[#EAF2EE] px-4 py-3.5 text-[#1B4332]"
        >
          <Award className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-sans-editorial text-[0.9rem] font-semibold">
              Módulo completado con éxito
            </p>
            <p className="mt-0.5 font-sans-editorial text-[0.84rem] text-[#143326]">
              Has respondido correctamente todas las preguntas conceptuales. Tu progreso quedó
              guardado en este navegador.
            </p>
          </div>
        </div>
      )}

      <div className="space-y-8">
        {questions.map((question, qIndex) => {
          const selectedIndex = savedAnswers[question.id];
          const hasAnswered = selectedIndex !== undefined;
          const isQuestionCorrect = hasAnswered && selectedIndex === question.correctIndex;

          return (
            <fieldset key={question.id} className="space-y-3">
              <legend className="font-sans-editorial text-[0.98rem] leading-relaxed font-semibold text-[#18181B]">
                <span className="font-mono-quant mr-2 text-[0.85rem] text-[#5C5C66] tabular-nums">
                  0{qIndex + 1}.
                </span>
                <RichText text={question.prompt} />
              </legend>

              <div className="space-y-2 pt-1">
                {question.options.map((option, optionIndex) => {
                  const isSelected = selectedIndex === optionIndex;
                  const isCorrectOption = optionIndex === question.correctIndex;

                  let containerClasses =
                    'border-[#E2DFD7] bg-[#F7F5F0]/55 text-[#18181B] hover:border-[#1B4332]/40 hover:bg-[#EAF2EE]/45';
                  let badgeClasses = 'border-[#E2DFD7] bg-[#FFFFFF] text-[#52525B]';

                  if (isSelected && isCorrectOption) {
                    containerClasses = 'border-[#1B4332] bg-[#EAF2EE] text-[#143326]';
                    badgeClasses = 'border-[#1B4332] bg-[#1B4332] text-[#FFFFFF]';
                  } else if (isSelected && !isCorrectOption) {
                    containerClasses = 'border-[#9B2226] bg-[#FBECEC] text-[#7A1B1E]';
                    badgeClasses = 'border-[#9B2226] bg-[#9B2226] text-[#FFFFFF]';
                  } else if (hasAnswered && isCorrectOption) {
                    containerClasses = 'border-[#1B4332]/45 bg-[#EAF2EE]/45 text-[#18181B]';
                    badgeClasses = 'border-[#1B4332]/50 bg-[#FFFFFF] text-[#1B4332]';
                  }

                  return (
                    <button
                      key={optionIndex}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        onAnswer(question.id, optionIndex, questions.length, correctMap)
                      }
                      className={`flex w-full cursor-pointer items-start gap-3 rounded-md border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1B4332] active:scale-[0.99] ${containerClasses}`}
                    >
                      <span
                        className={`font-mono-quant mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border text-[0.74rem] font-semibold ${badgeClasses}`}
                      >
                        {OPTION_LETTERS[optionIndex] ?? optionIndex + 1}
                      </span>
                      <span className="font-sans-editorial flex-1 text-[0.91rem] leading-relaxed">
                        <RichText text={option} />
                      </span>
                      {isSelected && isCorrectOption && (
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]"
                          aria-hidden="true"
                        />
                      )}
                      {isSelected && !isCorrectOption && (
                        <XCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#9B2226]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasAnswered && (
                <div
                  role="note"
                  className={`mt-2 rounded-md border px-4 py-3 text-[0.87rem] leading-relaxed ${
                    isQuestionCorrect
                      ? 'border-[#1B4332]/25 bg-[#EAF2EE]/60 text-[#143326]'
                      : 'border-[#9B2226]/25 bg-[#FBECEC]/70 text-[#52525B]'
                  }`}
                >
                  <p
                    className={`mb-1 font-sans-editorial text-[0.78rem] font-semibold tracking-wide uppercase ${
                      isQuestionCorrect ? 'text-[#1B4332]' : 'text-[#9B2226]'
                    }`}
                  >
                    {isQuestionCorrect ? 'Correcto' : 'Revisa este concepto'}
                  </p>
                  <p className="font-sans-editorial">
                    <RichText text={question.explanation} />
                  </p>
                </div>
              )}
            </fieldset>
          );
        })}
      </div>
    </section>
  );
}
