# Quant ETF Lab

Guía editorial interactiva para aprender trading algorítmico cuantitativo sobre ETFs **partiendo desde cero en conceptos de bolsa** (con analogías claras para desarrolladores Python/FastAPI) hasta ejecutar una estrategia de *Paper Trading* idempotente en Google Colab y Alpaca.

## Inicio rápido para estudiantes (60 s)

**Dedicación total realista:** **~6 h** (~1.5 h de lectura en la web + ~4.5 h de práctica en Google Colab), sugerido en **1–2 semanas**.

1. **Leer:** recorre la teoría del módulo (`M0`–`M5`) y abre cualquier término subrayado del glosario para ver su definición y fórmula.
2. **Experimentar en el Lab:** manipula los parámetros del laboratorio interactivo del módulo para confirmar tu intuición antes de programar.
3. **Resolver el cuaderno en Colab:** abre el `.ipynb` del módulo, ejecuta las celdas y completa el micro-reto con verificaciones `assert`.
4. **Apuntar notas y aprobar Checkpoint:** registra tus hipótesis en **Notas de estudio** y responde el quiz conceptual para guardar tu progreso en el navegador (`localStorage`).

## Mapa del curso (M0–M5)

| Módulo | Enfoque | Tiempo estimado (Lectura + Colab) | Laboratorio interactivo | Cuaderno Colab |
| :--- | :--- | :--- | :--- | :--- |
| **M0. Fundamentos** | Bolsa, broker, ticker, acciones, bonos, qué es un ETF, órdenes `Market`/`Limit`, *spread*, interés compuesto y puente FastAPI → `pandas` | ~54 min (`14 min` + `~40 min`) | Simulador de *volatility drag* + `pandas` paso a paso | [`00_fundamentos_mercado_y_pandas.ipynb`](notebooks/00_fundamentos_mercado_y_pandas.ipynb) |
| **M1. ETFs y Series** | Microestructura, splits/dividendos, `Close` vs. `Adj Close`, retornos simples vs. logarítmicos y `yfinance` | ~52 min (`12 min` + `~40 min`) | Comparador de Retornos | [`01_datos_y_retornos.ipynb`](notebooks/01_datos_y_retornos.ipynb) |
| **M2. Métricas de Riesgo** | Volatilidad anualizada, Sharpe, Sortino, Max Drawdown, Calmar y correlación | ~58 min (`13 min` + `~45 min`) | Calculadora de Drawdown y Recuperación | [`02_metricas_riesgo.ipynb`](notebooks/02_metricas_riesgo.ipynb) |
| **M3. Backtesting y Sesgos** | Vectorizado vs. eventos, *look-ahead bias*, *overfitting*, *survivorship bias*, *slippage* y comisiones | ~58 min (`13 min` + `~45 min`) | Simulador de Fricción | [`03_backtest_sesgos.ipynb`](notebooks/03_backtest_sesgos.ipynb) |
| **M4. Rotación Momentum** | Proyecto estrella: **Dual Momentum** en `SPY`, `QQQ`, `EFA`, `TLT`, `GLD` (refugio `SHY`), regla `Top 2 → filtro → SHY` y volatilidad inversa | ~70 min (`15 min` + `~55 min`) | Explorador de Portafolio | [`04_rotacion_momentum.ipynb`](notebooks/04_rotacion_momentum.ipynb) |
| **M5. Paper Trading** | Validación Out-of-Sample, Walk-Forward, ejecución mensual idempotente y API de Alpaca Paper Trading | ~64 min (`14 min` + `~50 min`) | Checklist de Pre-Vuelo | [`05_ejecucion_alpaca.ipynb`](notebooks/05_ejecucion_alpaca.ipynb) |

> **Total:** ~81 min de lectura (~1.5 h) + ~275 min de práctica en Colab (~4.5 h) = **~6 h**.

## Datos reproducibles y fuentes abiertas

Los cuadernos priorizan datos reales y cuentan con respaldo local versionado en [`notebooks/data/`](notebooks/data/) (`DATA_SOURCES.md`, fecha de corte `2026-12-25`) para evitar bloqueos por límites de tasa de `yfinance`.

| Recurso | Ruta / Serie | Cobertura | Uso en el curso |
| :--- | :--- | :--- | :--- |
| Precios ajustados de ETFs | [`notebooks/data/etf_daily_adjusted_2005_2025.csv`](notebooks/data/etf_daily_adjusted_2005_2025.csv) | `2005-01-03` – `2025-12-31` (`5,283` sesiones) | Serie común alineada de `SPY`, `QQQ`, `EFA`, `TLT`, `GLD` y `SHY` (dividendos y splits ajustados) |
| Comparativa `Close` vs. `Adj Close` | [`notebooks/data/etf_close_vs_adj_2005_2025.csv`](notebooks/data/etf_close_vs_adj_2005_2025.csv) | `2005-01-03` – `2025-12-31` (`5,283` sesiones) | Demostración del efecto acumulado de dividendos (`TLT`, `SPY`, `SHY`) |
| Tasas del Tesoro (FRED) | [`notebooks/data/fred_dtb3_dgs20_2005_2025.csv`](notebooks/data/fred_dtb3_dgs20_2005_2025.csv) | `2005-01-03` – `2025-12-31` (`5,253` filas) | Series abiertas de la Fed de St. Louis: `DTB3` (T-Bill 3 meses) y `DGS20` (Tesoro 20 años) |
| Factor Momentum (Kenneth French) | [Kenneth French Data Library](https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html) | `1927+` (histórico mensual) | Evidencia académica de largo plazo sobre el factor *momentum* fuera del periodo ETF |

> **Respaldo Tier 3 (GitHub Raw) en Google Colab:** los cuadernos intentan primero descargar datos en vivo (`yfinance` / FRED), luego buscan `notebooks/data/` en el disco local y, como tercer nivel, recurren a `raw.githubusercontent.com`. Ese respaldo Tier 3 usa por defecto `Gimms11/trading_course` y **requiere un repositorio público**. Si trabajas con tu propia copia, configúrala con:
>
> ```python
> import os
> os.environ["QUANT_ETF_GITHUB_REPO"] = "tu-usuario/tu-repo"
> ```
>
> Si tu repositorio es **privado**, sube o clona la carpeta `notebooks/data/` directamente en el entorno de Colab antes de ejecutar las celdas.

## Desarrollo local y validación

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

5. Verificar los cuadernos sin conexión (Python 3.11+, idealmente en un entorno virtual). Ejecuta los seis `.ipynb` y comprueba que cada micro-reto acepta su solución y rechaza el código sin resolver y errores típicos:

```bash
pip install -r notebooks/tests/requirements.txt
python -m pytest notebooks/tests
```

## Publicar en GitHub y compartir con compañeros

El flujo `.github/workflows/deploy-pages.yml` publica la web automáticamente en GitHub Pages y **configura sola** tanto `VITE_BASE_PATH` como `VITE_GITHUB_REPO` a partir del nombre real de tu repositorio en GitHub.

1. Sube este proyecto a un repositorio de GitHub (público o privado; abrir los `.ipynb` desde repos privados en Colab solo requiere sesión iniciada en GitHub, pero el respaldo CSV Tier 3 por `raw.githubusercontent.com` requiere repo **público** —en repos privados, sube o clona `notebooks/data/` en Colab).
2. En el repositorio, ve a **Settings → Pages → Build and deployment** y elige **Source: GitHub Actions**.
3. Al hacer push a `main`, el workflow ejecuta `typecheck`, `test`, `build` y despliega la app. Los botones **Abrir en Colab** quedarán apuntando automáticamente a `https://colab.research.google.com/github/<tu-usuario>/<tu-repo>/blob/main/notebooks/...`.
4. Si publicas tu propia copia, cambia las direcciones `og:url` y `og:image` de `index.html` por las de tu sitio: definen la vista previa al compartir el enlace.

## Seguridad y descargo educativo

- Todo el contenido tiene fines estrictamente educativos; **no constituye asesoría financiera**.
- El cuaderno `05_ejecucion_alpaca.ipynb` usa `paper=True` y `DRY_RUN = True` por defecto, y lee las credenciales únicamente desde variables de entorno o `google.colab.userdata`. Nunca subas llaves reales al repositorio.
- El progreso, los resultados de quizzes, el checklist y las notas personales se guardan localmente en `localStorage` bajo la clave `quant-etf-guide:v1`.

## Arquitectura del repositorio

```text
quant-etf-guide/
├── .github/workflows/deploy-pages.yml  # CI/CD a GitHub Pages con auto-config Colab
├── notebooks/                          # 6 cuadernos .ipynb (nbformat 4.5)
│   └── data/                           # Instantáneas históricas reales (2005–2025)
├── src/
│   ├── components/
│   │   ├── code/                       # ColabBlock (Prism + Copy + Colab URL)
│   │   ├── labs/                       # 6 laboratorios interactivos (Recharts)
│   │   ├── layout/                     # AppShell, Sidebar, MobileHeader, GlossaryDrawer
│   │   └── pedagogy/                   # RichText, MathFormula, GlossaryTerm, MythVsReality, Quiz, Notes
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
