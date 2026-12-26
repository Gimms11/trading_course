import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  ExternalLink,
  FlaskConical,
  Info,
  X,
} from 'lucide-react';
import { AppShell } from './components/layout/AppShell';
import { Breadcrumbs } from './components/layout/Breadcrumbs';
import { GlossaryDrawer } from './components/layout/GlossaryDrawer';
import { MobileHeader } from './components/layout/MobileHeader';
import { Sidebar } from './components/layout/Sidebar';
import { LabRenderer } from './components/labs/LabRenderer';
import { CheckpointQuiz } from './components/pedagogy/CheckpointQuiz';
import { GlossaryProvider } from './components/pedagogy/GlossaryTerm';
import { ModuleNotes } from './components/pedagogy/ModuleNotes';
import { RichText } from './components/pedagogy/RichText';
import { SectionRenderer } from './components/pedagogy/SectionRenderer';
import { buildColabUrl, isPlaceholderRepo, REPO_CONFIG } from './config/repo';
import { GLOSSARY } from './data/glossary';
import { MODULES } from './data/modules';
import { useProgress } from './hooks/useProgress';
import type { GlossaryEntry, ModuleId } from './types/course';

const VALID_MODULE_IDS = new Set<ModuleId>(MODULES.map((m) => m.id));

function readModuleFromHash(): ModuleId {
  if (typeof window === 'undefined') return 'm0';
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (VALID_MODULE_IDS.has(raw as ModuleId)) {
    return raw as ModuleId;
  }
  return 'm0';
}

export default function App() {
  const [activeModuleId, setActiveModuleId] = useState<ModuleId>(() => readModuleFromHash());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [selectedGlossaryId, setSelectedGlossaryId] = useState<string | null>(null);
  const [dismissedRepoBanner, setDismissedRepoBanner] = useState(false);

  const {
    progress,
    recordQuizAnswer,
    resetModuleQuiz,
    setModuleNote,
    toggleChecklistItem,
    resetProgress,
    isModuleCompleted,
    completionPercent,
  } = useProgress();

  const showRepoBanner = isPlaceholderRepo() && !dismissedRepoBanner;

  useEffect(() => {
    const handleHashChange = () => {
      setActiveModuleId(readModuleFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const selectModule = useCallback((id: ModuleId) => {
    setActiveModuleId(id);
    if (typeof window !== 'undefined') {
      const nextHash = `#${id}`;
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  }, []);

  const openGlossary = useCallback((query = '', termId?: string) => {
    setGlossaryQuery(query);
    setSelectedGlossaryId(termId ?? null);
    setGlossaryOpen(true);
    setMobileMenuOpen(false);
  }, []);

  const handleSelectGlossaryTerm = useCallback(
    (entry: GlossaryEntry) => {
      openGlossary('', entry.id);
    },
    [openGlossary],
  );

  const sidebarModules = useMemo(
    () =>
      MODULES.map((m) => ({
        id: m.id,
        numberLabel: m.numberLabel,
        shortTitle: m.shortTitle,
        readingMinutes: m.readingMinutes,
      })),
    [],
  );

  const activeIndex = MODULES.findIndex((m) => m.id === activeModuleId);
  const activeModule = MODULES[activeIndex >= 0 ? activeIndex : 0];
  const prevModule = activeIndex > 0 ? MODULES[activeIndex - 1] : null;
  const nextModule = activeIndex >= 0 && activeIndex < MODULES.length - 1 ? MODULES[activeIndex + 1] : null;
  const activeCompleted = isModuleCompleted(activeModule.id);

  const handleQuizAnswer = useCallback(
    (
      questionId: string,
      selectedIndex: number,
      totalQuestions: number,
      correctMap: Record<string, number>,
    ) => {
      recordQuizAnswer(activeModule.id, questionId, selectedIndex, totalQuestions, correctMap);
    },
    [activeModule.id, recordQuizAnswer],
  );

  const handleQuizReset = useCallback(() => {
    resetModuleQuiz(activeModule.id);
  }, [activeModule.id, resetModuleQuiz]);

  const handleNoteChange = useCallback(
    (note: string) => {
      setModuleNote(activeModule.id, note);
    },
    [activeModule.id, setModuleNote],
  );

  const sidebar = (
    <Sidebar
      modules={sidebarModules}
      activeModuleId={activeModule.id}
      completedModules={progress.completedModules}
      completionPercent={completionPercent}
      glossaryEntries={GLOSSARY}
      onSelectModule={selectModule}
      onOpenGlossary={openGlossary}
      onResetProgress={resetProgress}
      mobileOpen={mobileMenuOpen}
      onCloseMobile={() => setMobileMenuOpen(false)}
    />
  );

  const mobileHeader = (
    <MobileHeader
      activeTitle={`${activeModule.numberLabel} · ${activeModule.shortTitle}`}
      completionPercent={completionPercent}
      onOpenMenu={() => setMobileMenuOpen(true)}
      onOpenGlossary={() => openGlossary()}
    />
  );

  return (
    <GlossaryProvider entries={GLOSSARY} onSelectTerm={handleSelectGlossaryTerm}>
      <AppShell sidebar={sidebar} mobileHeader={mobileHeader}>
        {showRepoBanner && (
          <div
            role="status"
            className="mb-8 flex items-start justify-between gap-3 rounded-xl border border-[#D8D3C6] bg-[#F2EFE8] px-4 py-3 text-xs leading-relaxed text-[#52525B]"
          >
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8C6D46]" aria-hidden="true" />
              <p>
                Los enlaces a Google Colab usan actualmente el marcador{' '}
                <code className="font-mono-quant rounded bg-white/80 px-1.5 py-0.5 text-[11px] text-[#18181B]">
                  {REPO_CONFIG.githubRepo}
                </code>
                . Al publicar este proyecto en GitHub Pages, el workflow configura tu repositorio real
                automáticamente; en local puedes definir{' '}
                <code className="font-mono-quant rounded bg-white/80 px-1.5 py-0.5 text-[11px] text-[#18181B]">
                  VITE_GITHUB_REPO
                </code>{' '}
                en un archivo <code className="font-mono-quant text-[11px]">.env</code>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDismissedRepoBanner(true)}
              aria-label="Ocultar aviso de configuración de repositorio"
              className="shrink-0 rounded-md p-1 text-[#5C5C66] transition-colors hover:bg-white/70 hover:text-[#18181B] active:scale-[0.98]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <article key={activeModule.id} className="space-y-10">
          <header className="border-b border-[#E2DFD7] pb-8">
            <Breadcrumbs
              moduleNumber={activeModule.numberLabel}
              moduleTitle={activeModule.shortTitle}
              isCompleted={activeCompleted}
            />

            <h1 className="font-serif-editorial mt-4 text-3xl font-medium tracking-tight text-[#18181B] leading-[1.12] sm:text-4xl">
              {activeModule.title}
            </h1>

            <p className="mt-3 text-[16px] leading-relaxed text-[#52525B]">
              {activeModule.subtitle}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-[#52525B]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2DFD7] bg-white px-3 py-1 font-mono-quant tabular-nums">
                <Clock className="h-3.5 w-3.5 text-[#5C5C66]" aria-hidden="true" />
                {activeModule.readingMinutes} min de lectura
              </span>

              <a
                href={buildColabUrl(activeModule.notebook)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#1B4332]/25 bg-[#EAF2EE] px-3 py-1 font-medium text-[#1B4332] transition-colors hover:border-[#1B4332]/45 hover:bg-[#DFECE6] active:scale-[0.98]"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Abrir cuaderno {activeModule.numberLabel} en Colab
                <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-6 rounded-xl border border-[#E2DFD7] bg-white p-5">
              <p className="font-mono-quant text-[11px] font-medium uppercase tracking-[0.12em] text-[#5C5C66]">
                Objetivos del módulo
              </p>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#3F3F46]">
                {activeModule.objectives.map((objective, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1B4332]"
                    />
                    <RichText text={objective} />
                  </li>
                ))}
              </ul>
            </div>

            {activeModule.id === 'm0' && (
              <details className="group mt-4 rounded-xl border border-[#E2DFD7] bg-[#F2EFE8]/65 px-5 py-3.5 text-sm text-[#3F3F46]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-[#18181B] marker:content-none focus-visible:outline-2 focus-visible:outline-[#1B4332]">
                  <span>Cómo aprovechar esta guía (~6 h totales)</span>
                  <span
                    aria-hidden="true"
                    className="font-mono-quant text-[11px] text-[#5C5C66] transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <ol className="mt-3 grid gap-2.5 border-t border-[#E2DFD7] pt-3 text-[13px] leading-relaxed text-[#52525B] sm:grid-cols-2">
                  <li>
                    <span className="font-semibold text-[#18181B]">1. Leer:</span> avanza por las
                    secciones y abre los términos subrayados para revisar definiciones y fórmulas.
                  </li>
                  <li>
                    <span className="font-semibold text-[#18181B]">2. Experimentar en el Lab:</span>{' '}
                    ajusta los controles interactivos para validar tu intuición antes de programar.
                  </li>
                  <li>
                    <span className="font-semibold text-[#18181B]">
                      3. Resolver el cuaderno en Colab:
                    </span>{' '}
                    ejecuta las celdas reales y completa el micro-reto con verificaciones{' '}
                    <code className="font-mono-quant rounded bg-white/80 px-1 py-0.5 text-[11px] text-[#18181B]">
                      assert
                    </code>
                    .
                  </li>
                  <li>
                    <span className="font-semibold text-[#18181B]">
                      4. Apuntar notas y aprobar Checkpoint:
                    </span>{' '}
                    guarda tus hipótesis locales y completa el quiz conceptual de cada módulo.
                  </li>
                </ol>
                <p className="mt-3 text-xs text-[#5C5C66]">
                  Dedicación estimada: ~1.5 h de lectura en la web + ~4.5 h de práctica en Google
                  Colab (ritmo sugerido: 1–2 semanas).
                </p>
              </details>
            )}
          </header>

          <div className="space-y-12">
            {activeModule.sections.map((section) => (
              <SectionRenderer key={section.id} section={section} />
            ))}
          </div>

          <section
            id={`lab-${activeModule.lab.id}`}
            aria-labelledby={`lab-heading-${activeModule.lab.id}`}
            className="scroll-mt-20 lg:scroll-mt-8 rounded-2xl border border-[#E2DFD7] bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] sm:p-6"
          >
            <div className="mb-5 border-b border-[#EFECE4] pb-4">
              <div className="inline-flex items-center gap-1.5 font-mono-quant text-[11px] font-medium uppercase tracking-[0.12em] text-[#1B4332]">
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                {activeModule.lab.eyebrow}
              </div>
              <h2
                id={`lab-heading-${activeModule.lab.id}`}
                className="font-serif-editorial mt-1.5 text-2xl font-medium tracking-tight text-[#18181B]"
              >
                {activeModule.lab.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#52525B]">
                <RichText text={activeModule.lab.description} />
              </p>
            </div>

            <LabRenderer
              labId={activeModule.lab.id}
              checklist={progress.checklist}
              onToggleChecklist={toggleChecklistItem}
            />
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2DFD7] bg-[#F2EFE8]/70 px-4 py-3 text-[13px] text-[#52525B]">
            <p className="leading-snug">
              Siguiente paso: ejecuta el cuaderno y el micro-reto de{' '}
              <span className="font-medium text-[#18181B]">{activeModule.numberLabel}</span> en
              Colab antes de resolver el Checkpoint Quiz.
            </p>
            <a
              href={buildColabUrl(activeModule.notebook)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-medium text-[#1B4332] underline decoration-[#1B4332]/35 underline-offset-4 transition-colors hover:decoration-[#1B4332]"
            >
              <span>Abrir cuaderno en Colab</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <section aria-label="Notas personales del módulo">
            <ModuleNotes
              moduleId={activeModule.id}
              value={progress.notes[activeModule.id] ?? ''}
              onChange={handleNoteChange}
            />
          </section>

          <section aria-label="Evaluación rápida del módulo">
            <CheckpointQuiz
              moduleId={activeModule.id}
              questions={activeModule.quiz}
              savedAnswers={progress.quizAnswers[activeModule.id] ?? {}}
              isCompleted={activeCompleted}
              onAnswer={handleQuizAnswer}
              onReset={handleQuizReset}
            />
          </section>

          <section
            aria-labelledby={`sources-${activeModule.id}`}
            className="rounded-xl border border-[#E2DFD7] bg-[#F2EFE8]/60 p-5"
          >
            <h2
              id={`sources-${activeModule.id}`}
              className="font-mono-quant text-[11px] font-medium uppercase tracking-[0.12em] text-[#5C5C66]"
            >
              Fuentes primarias y lectura recomendada
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              {activeModule.sources.map((source) => (
                <li key={source.url} className="leading-relaxed">
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-baseline gap-1 font-medium text-[#1B4332] underline decoration-[#1B4332]/30 underline-offset-4 transition-colors hover:decoration-[#1B4332]"
                  >
                    <span>{source.title}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 self-center" aria-hidden="true" />
                  </a>
                  {source.author && (
                    <span className="text-[#52525B]"> — {source.author}</span>
                  )}
                  <p className="text-xs leading-relaxed text-[#5C5C66]">{source.note}</p>
                </li>
              ))}
            </ul>
          </section>

          <nav
            aria-label="Navegación entre módulos"
            className="flex flex-col gap-3 border-t border-[#E2DFD7] pt-6 sm:flex-row sm:items-stretch sm:justify-between"
          >
            {prevModule ? (
              <button
                type="button"
                onClick={() => selectModule(prevModule.id)}
                className="group flex flex-1 items-center gap-3 rounded-xl border border-[#E2DFD7] bg-white px-4 py-3 text-left transition-colors hover:border-[#1B4332]/40 hover:bg-[#FAF9F6] active:scale-[0.98]"
              >
                <ArrowLeft
                  className="h-4 w-4 shrink-0 text-[#5C5C66] transition-transform group-hover:-translate-x-0.5 group-hover:text-[#1B4332]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-mono-quant text-[11px] uppercase tracking-wider text-[#5C5C66]">
                    Anterior · {prevModule.numberLabel}
                  </p>
                  <p className="truncate text-sm font-medium text-[#18181B]">
                    {prevModule.shortTitle}
                  </p>
                </div>
              </button>
            ) : (
              <div className="hidden flex-1 sm:block" />
            )}

            {nextModule && (
              <button
                type="button"
                onClick={() => selectModule(nextModule.id)}
                className="group flex flex-1 items-center justify-end gap-3 rounded-xl border border-[#1B4332] bg-[#1B4332] px-4 py-3 text-right text-white transition-colors hover:bg-[#143326] active:scale-[0.98]"
              >
                <div className="min-w-0">
                  <p className="font-mono-quant text-[11px] uppercase tracking-wider text-white/75">
                    Siguiente · {nextModule.numberLabel}
                  </p>
                  <p className="truncate text-sm font-medium">{nextModule.shortTitle}</p>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            )}
          </nav>

          <footer className="pb-6 pt-2 text-center text-xs leading-relaxed text-[#5C5C66]">
            Material estrictamente educativo sobre finanzas cuantitativas y programación en Python.
            No constituye asesoría financiera ni recomendación de inversión.
          </footer>
        </article>
      </AppShell>

      <GlossaryDrawer
        open={glossaryOpen}
        entries={GLOSSARY}
        initialQuery={glossaryQuery}
        selectedId={selectedGlossaryId}
        onClose={() => setGlossaryOpen(false)}
      />
    </GlossaryProvider>
  );
}
