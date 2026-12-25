# Quant ETF Lab

Guía editorial interactiva para aprender trading algorítmico cuantitativo sobre ETFs **partiendo desde cero en conceptos de bolsa** (diseñada con analogías claras para desarrolladores Python/FastAPI) hasta llegar a un flujo de *Paper Trading* idempotente en Google Colab y Alpaca.

Incluye 6 módulos progresivos (`M0`–`M5`), glosario interactivo con definiciones y fórmulas en KaTeX, 6 laboratorios interactivos, quizzes de verificación con persistencia local y 6 cuadernos `.ipynb` listos para ejecutar en Google Colab.

## Ruta rápida

1. Instalar dependencias y levantar la web en modo desarrollo:

```bash
npm install
npm run dev
```

2. Abrir la URL local que muestre Vite (normalmente `http://localhost:5173`).
3. Para apuntar los botones **Abrir en Colab** a tu propio repositorio de GitHub en local, copia `.env.example` a `.env` y ajusta `VITE_GITHUB_REPO`:

```bash
cp .env.example .env
# VITE_GITHUB_REPO=tu-usuario/tu-repo
# VITE_GITHUB_BRANCH=main
```

4. Ejecutar validación completa:

```bash
npm run typecheck
npm test
npm run build
```

## Estructura del curso (M0–M5)

| Módulo | Enfoque | Laboratorio interactivo | Cuaderno Colab |
| :--- | :--- | :--- | :--- |
| **M0. Fundamentos** | Bolsa, broker, ticker, acciones, bonos, qué es un ETF, órdenes `Market`/`Limit`, *spread*, interés compuesto y puente FastAPI → `pandas` | Simulador de *volatility drag* + `pandas` paso a paso | `00_fundamentos_mercado_y_pandas.ipynb` |
| **M1. ETFs y Series** | Microestructura, splits/dividendos, `Close` vs. `Adj Close`, retornos simples vs. logarítmicos y `yfinance` | Comparador de Retornos | `01_datos_y_retornos.ipynb` |
| **M2. Métricas de Riesgo** | Volatilidad anualizada, Sharpe, Sortino, Max Drawdown, Calmar y correlación | Calculadora de Drawdown y Recuperación | `02_metricas_riesgo.ipynb` |
| **M3. Backtesting y Sesgos** | Vectorizado vs. eventos, *look-ahead bias*, *overfitting*, *survivorship bias*, *slippage* y comisiones | Simulador de Fricción | `03_backtest_sesgos.ipynb` |
| **M4. Rotación Momentum** | Proyecto estrella: **Dual Momentum** en `SPY`, `QQQ`, `EFA`, `TLT`, `GLD` (refugio `SHY`), filtro `SMA 200` y volatilidad inversa | Explorador de Portafolio | `04_rotacion_momentum.ipynb` |
| **M5. Paper Trading** | Validación Out-of-Sample, Walk-Forward, ejecución mensual idempotente y API de Alpaca Paper Trading | Checklist de Pre-Vuelo | `05_ejecucion_alpaca.ipynb` |

## Publicar en GitHub y compartir con compañeros

El flujo `.github/workflows/deploy-pages.yml` publica la web automáticamente en GitHub Pages y **configura sola** tanto `VITE_BASE_PATH` como `VITE_GITHUB_REPO` a partir del nombre real de tu repositorio en GitHub.

1. Sube este proyecto a un repositorio de GitHub (público o privado; para Colab con repos privados solo se requiere tener sesión iniciada en GitHub).
2. En el repositorio, ve a **Settings → Pages → Build and deployment** y elige **Source: GitHub Actions**.
3. Al hacer push a `main`, el workflow ejecuta `typecheck`, `test`, `build` y despliega la app. Los botones **Abrir en Colab** quedarán apuntando automáticamente a `https://colab.research.google.com/github/<tu-usuario>/<tu-repo>/blob/main/notebooks/...`.

## Seguridad y descargo educativo

- Todo el contenido tiene fines estrictamente educativos; **no constituye asesoría financiera**.
- El cuaderno `05_ejecucion_alpaca.ipynb` usa `paper=True` y `DRY_RUN = True` por defecto, y lee las credenciales únicamente desde variables de entorno o `google.colab.userdata`. Nunca subas llaves reales al repositorio.
- El progreso, los resultados de quizzes, el checklist y las notas personales se guardan localmente en `localStorage` bajo la clave `quant-etf-guide:v1`.

## Arquitectura del repositorio

```text
quant-etf-guide/
├── .github/workflows/deploy-pages.yml  # CI/CD a GitHub Pages con auto-config Colab
├── notebooks/                          # 6 cuadernos .ipynb (nbformat 4.5)
├── src/
│   ├── components/
│   │   ├── code/                       # ColabBlock (Prism + Copy + Colab URL)
│   │   ├── labs/                       # 6 laboratorios interactivos (Recharts)
│   │   ├── layout/                     # AppShell, Sidebar, MobileHeader, GlossaryDrawer
│   │   └── pedagogy/                   # RichText, MathFormula, GlossaryTerm, MythVsReality, Quiz
│   ├── config/repo.ts                  # Generación dinámica de URLs a Colab/GitHub
│   ├── data/
│   │   ├── glossary.ts                 # Diccionario central de términos y fórmulas
│   │   ├── portfolioSeries.ts          # Serie estilizada 2015–2024 sin look-ahead bias
│   │   └── modules/                    # Contenidos desacoplados M0–M5
│   ├── hooks/useProgress.ts            # Persistencia en localStorage
│   ├── lib/quantMath.ts                # Funciones financieras puras
│   └── types/course.ts                 # Contratos TypeScript compartidos
└── .env.example
```
