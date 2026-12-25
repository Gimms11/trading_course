/**
 * Shared domain contracts for the quant-etf-guide application.
 *
 * Inline RichText token syntax used in educational copy:
 * - Glossary term: `[[term:id]]` or `[[term:id|Custom Label]]` -> renders `<GlossaryTerm />`
 * - Inline LaTeX:  `[[math:LaTeX]]` -> renders inline `<MathFormula />`
 *   (Never use `$...$` delimiters so currency strings like `$10,000` remain completely safe.)
 * - Bold text:     `**text**`
 * - Inline code:   `` `code` ``
 */

export type ModuleId = 'm0' | 'm1' | 'm2' | 'm3' | 'm4' | 'm5';

export type LabId =
  | 'm0-compound-pandas'
  | 'm1-returns-comparator'
  | 'm2-drawdown-recovery'
  | 'm3-friction-simulator'
  | 'm4-portfolio-explorer'
  | 'm5-preflight-checklist';

export type GlossaryCategory =
  | 'Mercado'
  | 'Matemática'
  | 'Riesgo'
  | 'Backtesting'
  | 'Estrategia'
  | 'Ejecución';

export interface GlossaryEntry {
  id: string;
  term: string;
  category: GlossaryCategory;
  shortDef: string;
  formula?: string;
  moduleId: ModuleId;
}

export interface ParagraphBlock {
  type: 'paragraph';
  text: string;
}

export interface BulletsBlock {
  type: 'bullets';
  items: string[];
  ordered?: boolean;
}

export interface FormulaBlock {
  type: 'formula';
  latex: string;
  label?: string;
  explanation?: string;
}

export interface CalloutBlock {
  type: 'callout';
  variant: 'note' | 'tip' | 'warning';
  title: string;
  text: string;
}

export interface MythVsRealityBlock {
  type: 'myth-vs-reality';
  myth: string;
  reality: string;
  mythTitle?: string;
  realityTitle?: string;
}

export interface ColabCodeBlock {
  type: 'colab';
  title: string;
  code: string;
  notebook: string;
  language?: string;
  formula?: string;
  theory?: string;
  caption?: string;
}

export interface TableBlock {
  type: 'table';
  caption?: string;
  headers: string[];
  rows: string[][];
}

export type ContentBlock =
  | ParagraphBlock
  | BulletsBlock
  | FormulaBlock
  | CalloutBlock
  | MythVsRealityBlock
  | ColabCodeBlock
  | TableBlock;

export interface ModuleSection {
  id: string;
  number: string;
  title: string;
  blocks: ContentBlock[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SourceReference {
  title: string;
  author?: string;
  url: string;
  note: string;
}

export interface ModuleLabConfig {
  id: LabId;
  eyebrow: string;
  title: string;
  description: string;
}

export interface CourseModule {
  id: ModuleId;
  numberLabel: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  readingMinutes: number;
  notebook: string;
  objectives: string[];
  sections: ModuleSection[];
  lab: ModuleLabConfig;
  quiz: QuizQuestion[];
  sources: SourceReference[];
}

export interface ProgressState {
  version: 1;
  completedModules: ModuleId[];
  quizAnswers: Partial<Record<ModuleId, Record<string, number>>>;
  notes: Partial<Record<ModuleId, string>>;
  checklist: Record<string, boolean>;
}
