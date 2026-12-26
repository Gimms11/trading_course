# Feature: `quant-etf-guide` — Editorial Quant Learning Web App (M0–M5)
Objective: Build a minimalist, GitHub-ready React 19 + Vite + TypeScript + Tailwind v4 web application teaching quantitative ETF algorithmic trading from absolute zero stock market knowledge (M0 tailored for FastAPI Python developers) through Paper Trading (M5), with 6 interactive labs, 6 valid Colab notebooks, localStorage persistence, and multi-agent QA.
Branch: `feat/quant-etf-guide` | Delivery strategy: `single-pr` (local commits only; no remote push) | Test runner: `npx vitest run`, `npx tsc --noEmit`, `npm run build`, Python AST check on `notebooks/*.ipynb`.

## Specs

- **S1 — Tech Stack & Persistence**:
  - Verbatim requirements: `"Stack base: React 19 + Vite + TypeScript + Tailwind CSS (o CSS Modules)."`, `"shiki o prism-react-renderer con botón de copiado rápido"`, `"recharts o lightweight-charts"`, `"KaTeX"`, `"localStorage para guardar lecciones completadas, respuestas de quizzes y notas personales."`
  - Acceptance criteria: React 19, Vite, TypeScript, Tailwind v4, `prism-react-renderer`, `recharts`, `katex`, `lucide-react`. Safe `localStorage` hook under `quant-etf-guide:v1`.

- **S2 — Editorial Quant Visual Direction**:
  - Verbatim requirements: `"Fondo principal papel cálido (#F7F5F0), superficie de tarjetas (#FFFFFF) con bordes finos de 1px (#E2DFD7), texto tinta profunda (#18181B), acento principal verde bosque institucional (#1B4332) para ganancias/acciones y terracota (#9B2226) para drawdowns/alertas."`, `"Serifa editorial (Newsreader o Instrument Serif)"`, `"Sans-serif limpia de alta legibilidad (Inter o Plus Jakarta Sans)"`, `"Monoespaciada (JetBrains Mono) con font-variant-numeric: tabular-nums"`, `"Sidebar izquierdo fijo (260px)"`, `"columna central de lectura acotada (max-width: 740px)"`, `"mantengamos lo minimalista pero con las herramientas didacticas que se mencionan."`
  - Acceptance criteria: Editorial paper palette, Newsreader + Plus Jakarta Sans + JetBrains Mono, tabular-nums on metrics/tables, fixed 260px desktop sidebar / mobile drawer, 740px reading column, zero neon/AI-purple slop.

- **S3 — Module 0 (From Absolute Zero Stock Market Concepts + FastAPI Bridge)**:
  - Verbatim requirements: `"necesitamos un repaso por conceptos previos como un modulo 0 antes de ir de lleno al trading algoritmico ya que no sé mucho la verdad."`, `"manejo python a nivel de creación de backend en fastAPI, pero hasta ahí nomás."`, `"con conceptos de la bolsa nada estoy en 0, ni siquiera sé que es un etf..."`
  - Acceptance criteria: Neutral Spanish M0 starting from absolute zero (exchange, broker, ticker, stock, bond, what an ETF is with basket analogy and table of all 6 course ETFs, bid/ask/spread, market vs limit orders, compounding & volatility drag, vectorized NumPy/pandas primitives `.pct_change()`, `.rolling()`, `.shift(1)` with clean FastAPI developer analogies).

- **S4 — Modules M1–M5 & Flagship Strategy**:
  - Verbatim requirements: `"Rotación Dual Momentum en ETFs con Control de Volatilidad."`, `"SPY (acciones EE. UU.), QQQ (tecnología), EFA (mercados desarrollados ex-EE. UU.), TLT (bonos del tesoro 20+ años) y GLD (oro)."`, `"efectivo/bonos cortos (SHY)"`, covering M1 (ETFs & time series), M2 (risk metrics), M3 (backtesting & biases), M4 (Dual Momentum rotation), M5 (Out-of-Sample, Walk-Forward, Alpaca Paper Trading).
  - Acceptance criteria: All 6 modules M0–M5 written in neutral, professional Spanish with primary/authoritative sources (no low-rigor Medium links), strict anti-look-ahead discipline (`.shift(1)`), and 3 conceptual quiz questions each.

- **S5 — 4 Reusable Pedagogical Components**:
  - Verbatim requirements: `<GlossaryTerm id="sharpe"/>`, `<MythVsReality/>`, `<ColabBlock/>`, `<CheckpointQuiz/>`.
  - Acceptance criteria: Plus `MathFormula`, `RichText` (using `[[term:id|label]]`, `[[math:LaTeX]]`, `**bold**`, `` `code` `` so currency `$10,000` never collides with math), `ModuleNotes`, and live glossary search in Sidebar / Drawer.

- **S6 — 6 Interactive Didactic Labs**:
  - Verbatim requirements: M0 compounding & pandas primitive visualizer, M1 `"Comparador de Retornos"`, M2 `"Calculadora de Drawdown y Recuperación"`, M3 `"Simulador de Fricción"`, M4 `"Explorador de Portafolio"` (3m/6m/12m momentum, precalculated stylized dataset with zero look-ahead bias, clearly disclosed), M5 `"Checklist de Pre-Vuelo"` (persisted in `localStorage`).
  - Acceptance criteria: All 6 labs reuse `src/lib/quantMath.ts`, render cleanly in Editorial Quant Recharts styling, and are covered by unit/component tests.

- **S7 — 6 Google Colab Notebooks**:
  - Verbatim requirements: `notebooks/00_fundamentos_mercado_y_pandas.ipynb` through `05_ejecucion_alpaca.ipynb` linked via `https://colab.research.google.com/github/<tu-usuario>/<tu-repo>/blob/main/notebooks/...`.
  - Acceptance criteria: Valid nbformat 4.5 JSON, alternating Spanish markdown and executable Python cells, `auto_adjust=True` in `yfinance`, strict `.shift(1)` in M3–M5, and `paper=True` + `DRY_RUN=True` + env/Colab secrets only in `05_ejecucion_alpaca.ipynb`. Every non-magic Python cell passes `ast.parse`.

- **S8 — GitHub Repository & Sharing Readiness**:
  - Verbatim requirements: `"así mismo preparar la web para subirla a un repo de github y compartirla con compañeros que quisieran aprender tambien :)"`
  - Acceptance criteria: `.gitignore`, `.env.example`, `README.md` (neutral Spanish, cognitive-doc-design), `.github/workflows/deploy-pages.yml` auto-configuring `VITE_BASE_PATH` and `VITE_GITHUB_REPO` from `github.repository`, clean Conventional Commits without `Co-Authored-By`, NO remote push.

- **S9 — Multi-Agent Debugging & Verification**:
  - Verbatim requirements: `"hacer multiples depuraciones utilizando multiagentes para eso"`
  - Acceptance criteria: Blind dual review (`jd-judge-a` + `jd-judge-b`), live Chrome browser QA (`browser` subagent) across desktop 1280x800 and mobile 375x812, surgical fixes via `jd-fix-agent` for confirmed defects, scoped re-verification, and passing `tsc`, `vitest`, `vite build`, and Python AST notebook checks.

## Tasks

| ID | Linked Specs | Route | Status | Description & Evidence |
|---|---|---|---|---|
| T1 | S1, S2, S8 | inline | done | Repo init (`5765950`), scaffold Vite/React 19/Tailwind v4/Vitest, `types/course.ts`, `config/repo.ts`, `quantMath.ts`, `useProgress.ts`, `.env.example`, `deploy-pages.yml` (`tsc --noEmit` 0 errors, `vitest run` 10/10 passed) |
| T2 | S2, S5 | delegated (Worker A) | done | Commit `287b613`: 14 UI/pedagogy files + `pedagogy.test.tsx` (9/9 passed) |
| T3 | S6 | delegated (Worker B) | done | Commit `fdc5d66`: `portfolioSeries.ts` + 6 labs + `labs.test.tsx` (9/9 passed) |
| T4 | S3, S4, S7 | delegated (Worker C) | done | Commit `54d7732`: `glossary.ts` (45 terms), M0–M5, 6 `.ipynb` notebooks (AST OK: 6), `curriculumIntegrity.test.ts` (9/9 passed) |
| T5 | S1, S2, S8 | inline | done | Commit `13ae8a5`: `App.tsx`, `main.tsx`, `README.md`; seam check: `tsc --noEmit` 0 errors, `vitest run` 37/37 passed, `vite build` OK |
| T6 | S9 | delegated (`jd-judge-a` + `jd-judge-b`) | done | Dual blind review on `13ae8a5` found 6 CRITICAL (`C1`–`C6`) + 12 WARNING (`W1`–`W12`); scoped re-judgment on `3b09e91`: both judges `JUDGMENT: APPROVED` (18/18 RESOLVED, 0 blocking regressions) |
| T7 | S9 | delegated (`browser`) | done | Live Chrome QA on `127.0.0.1:9222` (1280×800 + 375×812): all M0–M5 & Labs 0–5, portaled popovers, Colab copy/links, quiz/notes/checklist persistence, and reset flow PASSED; 0 React errors/warnings, 0 KaTeX errors, 0 raw tokens, 0 overflow (`1265/1280` desktop, `375/375` mobile). Caught & fixed missing favicon 404, Lab 3 `"Año 5"` clip, sidebar glossary fold spacing, and Lab 0 `aria-pressed`; targeted re-check: **4/4 PASS, 0 console errors** |
| T8 | S9 | delegated (`quant-worker` × 2 + inline) | done | Commit `3b09e91` (`C1`–`C6`, `W1`–`W12` + `src/__tests__/App.test.tsx`); `tsc --noEmit` 0 errors, `vitest run` 6/6 files (45/45 tests), `vite build` clean (5.10s), Python AST `AST OK: 6`. Risk: none (isolated local greenfield app; no remote push) |
| T9 | S3, S4, S7 | inline | done | Downloaded real 2005–2025 ETF (`5,283` rows, Yahoo v8) + FRED `DTB3`/`DGS20` (`5,253` rows) CSVs to `notebooks/data/` (`SPY` 2007–2009 MDD `-55.19%`, `TLT` 2022 MDD `-34.93%`, `TLT` 2005 Close `88.74` vs AdjClose `43.0101`); locked 13 new glossary IDs and unified M4 rule (`Top 2 → filtro → SHY`) |
| T10 | S7 | delegated (Worker A) | done | Upgraded `notebooks/00..05.ipynb` (nbformat 4.5): 3-tier resilient loader, QuantStats, FRED `DTB3`/`DGS20`, 2005–2025 + regimes + K. French, OOS/Walk-Forward, `LimitOrderRequest`, POE + micro-challenges with `assert` + `<details>`; AST & offline CSV fallback verified |
| T11 | S3, S4, S5 | delegated (Worker B) | done | Expanded `glossary.ts` to 58 terms (13 locked new IDs + 6 circular defs fixed), closed M0–M5 concept gaps, mined primary sources, upgraded 14/18 quiz questions to transfer scenarios; `curriculumIntegrity.test.ts` 11/11 passed |
| T12 | S6 | delegated (Worker C) | done | Aligned `portfolioSeries.ts` to `Top 2 → filtro → SHY` (never promoting #3), fixed Lab 0 `.shift(1)` binary signal demo, Lab 1 to `+100%`, Lab 2 historical anchors, Lab 3 wording, Lab 5 verification hints, `"Experimenta en 60 segundos"` prompts; `labs.test.tsx` 11/11 passed |
| T13 | S8 | delegated (Worker D) | done | Reordered `README.md` for learners, added M0 `<details>` study loop & Web→Colab strip in `App.tsx`, `X/6 · YY%` + micro-legend in `Sidebar.tsx`, `"Copiar Markdown"` in `ModuleNotes.tsx`; `pedagogy.test.tsx` 13/13 & `App.test.tsx` 1/1 passed |
| T14 | S9 | inline | done | Full seam check passed: `tsc --noEmit` 0 errors, `vitest run` 6/6 files (48/48 tests, 0 console errors/warnings), `vite build` clean (5.03s), Python AST/nbformat 4.5/POE/`assert`/`<details>` OK on all 6 notebooks, offline CSV fallback proof OK (`adj=5283 cv=5283 fred=5253 SPY08=-55.19% TLT22=-34.93%`) |
| T15 | S3–S9 | delegated (`quant-worker` × 2 + inline) | done | Dual Learner + Professor closure pass: resolved 4 blockers (`03` downward shock + `iloc[:corte+1]`, `04` 240-month equity alignment + synthetic 3-ETF micro-challenge assert, Lab 2 numeric `XAxis` for `−34%` `ReferenceDot`, Colab Tier-3 public-repo fallback docs), 8 medium, and 6 polish fixes. Verified: `tsc` 0 errors, `vitest` 48/48 passed, `vite build` clean (7.55s), `NOTEBOOKS FINAL CHECK OK: 6` |

## Log

- **L1 (verbatim user request #1)**: Blueprint specification for `quant-etf-guide` asking: `"Que tan bien ves esta guía para aprender? necesitamos un repaso por conceptos previos como un modulo 0 antes de ir de lleno al trading algoritmico ya que no sé mucho la verdad."` with full stack, Editorial Quant visual direction, Dual Momentum ETF project (`SPY`, `QQQ`, `EFA`, `TLT`, `GLD`, fallback `SHY`), M1–M5 table, 4 pedagogical components, and Colab URL format.
- **L2 (verbatim user request #2)**: `"manejo python a nivel de creación de backend en fastAPI, pero hasta ahí nomás. Hoy vamos a tirar con todo con la web, y hacer multiples depuraciones utilizando multiagentes para eso así que me gustrai darle con todo, así mismo preparar la web para subirla a un repo de github y compartirla con compañeros que quisieran aprender tambien :) mantengamos lo minimalista pero con las herramientas didacticas que se mencionan."`
- **L3 (verbatim user request #3)**: `"con conceptos de la bolsa nada estoy en 0, ni siquiera sé que es un etf..."`
- **L4 (environment note)**: Verified Node `v24.12.0`, npm `11.6.2`, Git `2.50.1.windows.1`, Python `3.11.9`. Language contract: English code/identifiers/commits; neutral professional Spanish educational/UI copy; warm Rioplatense Spanish chat replies.
- **L5 (Engram mirror note)**: Attempted `mem_save` for `odd/quant-etf-guide/tasks` under project `trading_course`; Engram returned `unknown_project` (brand-new directory not yet registered in store). Mirror marked pending; local logbook is authoritative.
- **L6 (final verification)**: Dual blind review + surgical fix round complete (`3b09e91`). Live Chrome QA completed and passed after 4 polish fixes (`public/favicon.svg`, `index.html`, `FrictionSimulatorLab.tsx`, `CompoundAndPandasLab.tsx`, `Sidebar.tsx`): **0 console errors, 0 React warnings, 0 404s, 0 overflow**. Recording saved at `C:\Users\lordm\.gemini\antigravity\brain\0da0accf-6567-4d73-95fa-a04aad6ff1ba\recording.mp4`. Non-blocking follow-ups from dual review: case-insensitive `.github.io` check in `deploy-pages.yml`, rare month-end market holiday edge case for `BMonthEnd(0)` in `05_ejecucion_alpaca.ipynb`, single-segment `..` guard in `repo.ts`, and remaining `#71717A` literals in a few lab/code components outside the W5 list.
- **L7 (verbatim user request #4 — P0+P1+P2 pedagogical upgrade)**: `"Okay, ejecuta el paquete completo **P0 + P1 + P2** con los **4 workers en paralelo**. Reglas rápidas durante la ejecución: 1. **Contratos alineados antes de despachar:** Fija los nuevos IDs de glossary.ts, la ruta y esquema del CSV real en notebooks/data/, la regla unificada de M4 (Top 2 → filtro → SHY) y la ventana 2005-01-01 para evitar desajustes entre workers. 2. **Datos reales en P0.2:** Descarga los precios históricos reales con Python (documentando origen y fecha de corte), nunca datos sintéticos. 3. **Cero regresiones y seam check completo:** Preserva intactas todas las mejoras previas (C1–C6, W1–W12, QA de Chrome, español neutro tú y reglas anti-look-ahead) y valida al final con npx tsc --noEmit, npx vitest run, npm run build, validación AST de los 6 .ipynb y prueba del fallback CSV sin red."`
- **L8 (P0–P2 completion note)**: All 4 parallel workers completed cleanly inside disjoint surfaces; full seam verification green (`48/48` tests, `tsc`, `vite build`, 6/6 nbformat 4.5 + AST, offline CSV fallback proof). Local Python lacks `pandas`, so runtime cell execution of `pandas`/`yfinance`/`quantstats`/`alpaca-py` remains Colab-only.
- **L9 (dual learner-professor closure)**: User authorized closure pass (`"Aplicalo."`) resolving all 4 blockers, 8 medium, and 6 polish findings from independent Learner + Professor audits. All prior fixes (`C1`–`C6`, `W1`–`W12`, Chrome QA, `P0`–`P2`) verified preserved and green.
