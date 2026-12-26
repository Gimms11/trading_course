import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { GLOSSARY, GLOSSARY_MAP } from '../glossary';
import { MODULES } from '../modules';
import type { ContentBlock, CourseModule } from '../../types/course';

interface NodeFsSubset {
  existsSync: (path: string) => boolean;
  readFileSync: (path: string, encoding: 'utf-8') => string;
}

interface NodePathSubset {
  resolve: (...segments: string[]) => string;
}

async function loadNodeModules(): Promise<{ fs: NodeFsSubset; path: NodePathSubset; cwd: string }> {
  const fsId = 'node:fs';
  const pathId = 'node:path';
  const fs = (await import(/* @vite-ignore */ fsId)) as NodeFsSubset;
  const path = (await import(/* @vite-ignore */ pathId)) as NodePathSubset;
  const cwd = (globalThis as { process?: { cwd: () => string } }).process?.cwd() ?? '.';
  return { fs, path, cwd };
}

const TERM_TOKEN_RE = /\[\[term:([^\]|]+)(?:\|[^\]]+)?\]\]/g;
const MATH_TOKEN_RE = /\[\[math:([^\]]+)\]\]/g;

function extractStringsFromBlock(block: ContentBlock): string[] {
  switch (block.type) {
    case 'paragraph':
      return [block.text];
    case 'bullets':
      return block.items;
    case 'formula':
      return [block.label ?? '', block.explanation ?? ''].filter(Boolean);
    case 'callout':
      return [block.title, block.text];
    case 'myth-vs-reality':
      return [block.mythTitle ?? '', block.myth, block.realityTitle ?? '', block.reality].filter(
        Boolean,
      );
    case 'colab':
      return [block.title, block.theory ?? '', block.caption ?? ''].filter(Boolean);
    case 'table':
      return [
        block.caption ?? '',
        ...block.headers,
        ...block.rows.flatMap((row) => row),
      ].filter(Boolean);
  }
}

function collectModuleText(mod: CourseModule): string[] {
  const texts: string[] = [
    mod.title,
    mod.subtitle,
    ...mod.objectives,
    mod.lab.title,
    mod.lab.eyebrow,
    mod.lab.description,
    ...mod.quiz.flatMap((q) => [q.prompt, q.explanation, ...q.options]),
    ...mod.sources.flatMap((s) => [s.title, s.note]),
  ];

  for (const section of mod.sections) {
    texts.push(section.title);
    for (const block of section.blocks) {
      texts.push(...extractStringsFromBlock(block));
    }
  }

  return texts;
}

function collectModuleMath(mod: CourseModule): Array<{ source: string; latex: string }> {
  const items: Array<{ source: string; latex: string }> = [];

  for (const section of mod.sections) {
    for (const block of section.blocks) {
      if (block.type === 'formula') {
        items.push({ source: `${mod.id}/${section.id} formula block`, latex: block.latex });
      } else if (block.type === 'colab' && block.formula) {
        items.push({ source: `${mod.id}/${section.id} colab formula`, latex: block.formula });
      }
    }
  }

  for (const text of collectModuleText(mod)) {
    for (const match of text.matchAll(MATH_TOKEN_RE)) {
      items.push({ source: `${mod.id} inline math`, latex: match[1] });
    }
  }

  return items;
}

describe('curriculum integrity', () => {
  it('defines modules m0 through m5 in exact sequential order', () => {
    expect(MODULES.map((m) => m.id)).toEqual(['m0', 'm1', 'm2', 'm3', 'm4', 'm5']);
  });

  it('provides at least 58 unique glossary entries including all 13 locked new IDs', () => {
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(58);
    expect(Object.keys(GLOSSARY_MAP).length).toBe(GLOSSARY.length);

    const lockedNewIds = [
      'indice',
      'renta-variable-fija',
      'duracion',
      'libro-de-ordenes',
      'curva-de-capital',
      'creador-de-mercado',
      'fecha-ex-dividendo',
      'estacionariedad',
      'tasa-libre-de-riesgo',
      'colas-pesadas',
      'buy-and-hold',
      'venta-en-corto',
      'apalancamiento',
    ];

    for (const id of lockedNewIds) {
      expect(GLOSSARY_MAP[id], `Missing locked glossary ID: ${id}`).toBeDefined();
    }
  });

  it('resolves every [[term:id]] token in all modules to a valid glossary entry', () => {
    const missing: string[] = [];

    for (const mod of MODULES) {
      for (const text of collectModuleText(mod)) {
        for (const match of text.matchAll(TERM_TOKEN_RE)) {
          const id = match[1].trim();
          if (!GLOSSARY_MAP[id]) {
            missing.push(`${mod.id}: unknown term "${id}"`);
          }
        }
      }
    }

    expect(missing).toEqual([]);
  });

  it('compiles every KaTeX formula in modules and glossary without errors', () => {
    const failures: string[] = [];

    for (const entry of GLOSSARY) {
      if (!entry.formula) continue;
      try {
        katex.renderToString(entry.formula, { throwOnError: true });
      } catch (err) {
        failures.push(`glossary/${entry.id}: ${(err as Error).message}`);
      }
    }

    for (const mod of MODULES) {
      for (const item of collectModuleMath(mod)) {
        try {
          katex.renderToString(item.latex, { throwOnError: true });
        } catch (err) {
          failures.push(`${item.source} (${item.latex}): ${(err as Error).message}`);
        }
      }
    }

    expect(failures).toEqual([]);
  });

  it('never uses $$ display-math delimiters inside educational prose', () => {
    const hits: string[] = [];
    for (const mod of MODULES) {
      for (const text of collectModuleText(mod)) {
        if (text.includes('$$')) {
          hits.push(`${mod.id}: ${text.slice(0, 60)}`);
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it('never leaves stray single-asterisk markdown italics in educational prose', () => {
    const strayItalicRe = /(?<!\*)\*(?!\s)([^*\n]+?)(?<!\s)\*(?!\*)/g;
    const hits: string[] = [];

    for (const mod of MODULES) {
      for (const text of collectModuleText(mod)) {
        const cleaned = text
          .replace(/\[\[math:[^\]]+\]\]/g, '')
          .replace(/`[^`]*`/g, '')
          .replace(/\*\*[^*]+\*\*/g, '');
        for (const match of cleaned.matchAll(strayItalicRe)) {
          hits.push(`${mod.id}: ${match[0]}`);
        }
      }
    }

    expect(hits).toEqual([]);
  });

  it('provides 3 valid conceptual quiz questions per module', () => {
    for (const mod of MODULES) {
      expect(mod.quiz).toHaveLength(3);
      const ids = new Set<string>();
      for (const q of mod.quiz) {
        expect(ids.has(q.id)).toBe(false);
        ids.add(q.id);
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.explanation.trim().length).toBeGreaterThan(20);
      }
    }
  });

  it('does not cite Medium links in authoritative sources', () => {
    for (const mod of MODULES) {
      expect(mod.sources.length).toBeGreaterThanOrEqual(3);
      for (const source of mod.sources) {
        expect(source.url).not.toMatch(/medium\.com/i);
        expect(source.url).toMatch(/^https:\/\//);
      }
    }
  });

  it('references valid nbformat 4 notebooks with markdown and code cells', async () => {
    const { fs, path, cwd } = await loadNodeModules();
    const notebooks = new Set<string>();
    for (const mod of MODULES) {
      notebooks.add(mod.notebook);
      for (const section of mod.sections) {
        for (const block of section.blocks) {
          if (block.type === 'colab') {
            notebooks.add(block.notebook);
          }
        }
      }
    }

    expect(notebooks.size).toBe(6);

    for (const nbName of notebooks) {
      const fullPath = path.resolve(cwd, 'notebooks', nbName);
      expect(fs.existsSync(fullPath), `Missing notebook: ${nbName}`).toBe(true);

      const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf-8')) as {
        nbformat: number;
        nbformat_minor: number;
        metadata?: { kernelspec?: { name?: string }; language_info?: { name?: string } };
        cells: Array<{ cell_type: string; source: string[] }>;
      };

      expect(parsed.nbformat).toBe(4);
      expect(parsed.nbformat_minor).toBeGreaterThanOrEqual(5);
      expect(parsed.metadata?.kernelspec?.name).toBe('python3');
      expect(parsed.metadata?.language_info?.name).toBe('python');

      const mdCells = parsed.cells.filter((c) => c.cell_type === 'markdown');
      const codeCells = parsed.cells.filter((c) => c.cell_type === 'code');

      expect(mdCells.length).toBeGreaterThanOrEqual(2);
      expect(codeCells.length).toBeGreaterThanOrEqual(2);

      for (const cell of parsed.cells) {
        expect(cell.source.join('').trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('enforces safe paper-trading defaults in notebook 05', async () => {
    const { fs, path, cwd } = await loadNodeModules();
    const nbPath = path.resolve(cwd, 'notebooks', '05_ejecucion_alpaca.ipynb');
    const content = fs.readFileSync(nbPath, 'utf-8');
    expect(content).toContain('DRY_RUN = True');
    expect(content).toContain('paper=USE_PAPER');
    expect(content).toContain('APCA_API_KEY_ID');
    expect(content).toContain('APCA_API_SECRET_KEY');
    expect(content).toContain('google.colab');
  });

  it('includes all 3 real historical CSV snapshots in notebooks/data', async () => {
    const { fs, path, cwd } = await loadNodeModules();
    const csvFiles = [
      'etf_daily_adjusted_2005_2025.csv',
      'etf_close_vs_adj_2005_2025.csv',
      'fred_dtb3_dgs20_2005_2025.csv',
    ];

    for (const csvFile of csvFiles) {
      const fullPath = path.resolve(cwd, 'notebooks', 'data', csvFile);
      expect(fs.existsSync(fullPath), `Missing dataset snapshot: ${csvFile}`).toBe(true);
    }
  });
});
