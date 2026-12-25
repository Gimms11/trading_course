const DEFAULT_REPO = 'tu-usuario/trading_course';
const DEFAULT_BRANCH = 'main';

function sanitizeRepo(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) return DEFAULT_REPO;
  return trimmed.replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '') || DEFAULT_REPO;
}

function sanitizeBranch(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) return DEFAULT_BRANCH;
  return trimmed.replace(/^\/+|\/+$/g, '') || DEFAULT_BRANCH;
}

export const REPO_CONFIG = {
  githubRepo: sanitizeRepo(import.meta.env.VITE_GITHUB_REPO as string | undefined),
  githubBranch: sanitizeBranch(import.meta.env.VITE_GITHUB_BRANCH as string | undefined),
  notebooksDir: 'notebooks',
} as const;

export function isPlaceholderRepo(repo: string = REPO_CONFIG.githubRepo): boolean {
  return repo === DEFAULT_REPO || repo.includes('<tu-usuario>') || repo.includes('tu-usuario/');
}

function normalizeNotebookPath(notebook: string): string {
  const cleaned = notebook.trim().replace(/^\/+/, '');
  return cleaned.startsWith(`${REPO_CONFIG.notebooksDir}/`)
    ? cleaned
    : `${REPO_CONFIG.notebooksDir}/${cleaned}`;
}

export function buildColabUrl(
  notebook: string,
  repo: string = REPO_CONFIG.githubRepo,
  branch: string = REPO_CONFIG.githubBranch,
): string {
  const path = normalizeNotebookPath(notebook);
  return `https://colab.research.google.com/github/${repo}/blob/${branch}/${path}`;
}

export function buildGitHubNotebookUrl(
  notebook: string,
  repo: string = REPO_CONFIG.githubRepo,
  branch: string = REPO_CONFIG.githubBranch,
): string {
  const path = normalizeNotebookPath(notebook);
  return `https://github.com/${repo}/blob/${branch}/${path}`;
}
