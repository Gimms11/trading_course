const DEFAULT_REPO = 'tu-usuario/trading_course';
const DEFAULT_BRANCH = 'main';
const VALID_REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

function hasDotSegment(path: string): boolean {
  return path.split('/').some((segment) => segment === '.' || segment === '..');
}

function sanitizeRepo(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) return DEFAULT_REPO;
  const cleaned = trimmed
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/^\/+|\/+$/g, '');
  return VALID_REPO_PATTERN.test(cleaned) && !hasDotSegment(cleaned) ? cleaned : DEFAULT_REPO;
}

function sanitizeBranch(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) return DEFAULT_BRANCH;
  const cleaned = trimmed.replace(/^\/+|\/+$/g, '');
  return cleaned && !hasDotSegment(cleaned) ? cleaned : DEFAULT_BRANCH;
}

function encodePathSegments(path: string): string {
  return path
    .split('/')
    .filter((segment) => segment.length > 0)
    .map((segment) => encodeURIComponent(segment))
    .join('/');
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
  const segments = cleaned.split('/').filter((segment) => segment.length > 0);
  if (segments.some((segment) => segment === '..')) {
    throw new Error(`Invalid notebook path: "${notebook}"`);
  }
  const normalized = segments.join('/');
  return normalized.startsWith(`${REPO_CONFIG.notebooksDir}/`)
    ? normalized
    : `${REPO_CONFIG.notebooksDir}/${normalized}`;
}

export function buildColabUrl(
  notebook: string,
  repo: string = REPO_CONFIG.githubRepo,
  branch: string = REPO_CONFIG.githubBranch,
): string {
  const safeRepo = sanitizeRepo(repo);
  const safeBranch = encodePathSegments(sanitizeBranch(branch));
  const path = encodePathSegments(normalizeNotebookPath(notebook));
  return `https://colab.research.google.com/github/${safeRepo}/blob/${safeBranch}/${path}`;
}

export function buildGitHubNotebookUrl(
  notebook: string,
  repo: string = REPO_CONFIG.githubRepo,
  branch: string = REPO_CONFIG.githubBranch,
): string {
  const safeRepo = sanitizeRepo(repo);
  const safeBranch = encodePathSegments(sanitizeBranch(branch));
  const path = encodePathSegments(normalizeNotebookPath(notebook));
  return `https://github.com/${safeRepo}/blob/${safeBranch}/${path}`;
}
