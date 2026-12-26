import { describe, expect, it } from 'vitest';
import { buildColabUrl, buildGitHubNotebookUrl } from '../repo';

const NOTEBOOK = '00_fundamentos_mercado_y_pandas.ipynb';
const FALLBACK = `https://colab.research.google.com/github/tu-usuario/trading_course/blob/main/notebooks/${NOTEBOOK}`;

describe('repo URLs', () => {
  it('accepts regular repositories, dotted names, and nested branches', () => {
    expect(buildColabUrl(NOTEBOOK, 'Owner/owner.github.io', 'feat/a.b')).toBe(
      `https://colab.research.google.com/github/Owner/owner.github.io/blob/feat/a.b/notebooks/${NOTEBOOK}`,
    );
  });

  it.each(['../..', 'owner/..', '../repo', './repo', 'owner/.'])(
    'falls back to the default repository for %s',
    (repo) => {
      expect(buildColabUrl(NOTEBOOK, repo, 'main')).toBe(FALLBACK);
    },
  );

  it.each(['..', '../../other', 'feat/../../x', './main'])(
    'falls back to the default branch for %s',
    (branch) => {
      expect(buildGitHubNotebookUrl(NOTEBOOK, 'owner/repo', branch)).toBe(
        `https://github.com/owner/repo/blob/main/notebooks/${NOTEBOOK}`,
      );
    },
  );
});
