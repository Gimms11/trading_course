import type { CourseModule } from '../../types/course';

export const m3BacktestingSesgos: CourseModule = {
  id: 'm3',
  numberLabel: 'Módulo 3',
  shortTitle: 'Backtesting y sesgos',
  title: 'Backtesting riguroso: sesgos mortales y costos reales',
  subtitle:
    'Diferencia entre motores vectorizados y orientados a eventos, los tres errores que arruinan simulaciones y cómo modelar slippage y comisiones en bps.',
  readingMinutes: 13,
  notebook: '03_backtest_sesgos.ipynb',
  objectives: [
    'Elegir adecuadamente entre backtesting vectorizado y orientado a eventos (event-driven).',
    'Detectar y prevenir los tres sesgos clásicos: look-ahead bias, overfitting y survivorship bias.',
    'Corregir en código el error clásico de omitir `.shift(1)` y comprobar su impacto irreal.',
    'Modelar turnover, comisiones por orden y slippage expresado en puntos básicos (bps).',
  ],
  sections: [
    {
      id: 'm3-s1',
      number: '3.1',
      title: 'Backtesting vectorizado vs. orientado a eventos',
      blocks: [
        {
          type: 'paragraph',
          text: 'El [[term:backtesting]] es el laboratorio donde sometemos una hipótesis a datos históricos. Al igual que en arquitectura de software distinguimos procesamiento por lotes (batch) de arquitecturas basadas en eventos, en trading existen dos paradigmas principales:',
        },
        {
          type: 'table',
          caption: 'Comparativa de motores de backtesting',
          headers: ['Criterio', 'Vectorizado (pandas / NumPy)', 'Event-Driven (ej. QuantConnect / Backtrader)'],
          rows: [
            [
              'Velocidad y simplicidad',
              'Muy rápido; ideal para investigación inicial y estrategias mensuales de ETFs.',
              'Más lento y verboso; exige gestionar colas, eventos de barra y fills.',
            ],
            [
              'Fidelidad de ejecución',
              'Aproximada; asume precios de cierre o apertura con costos agregados.',
              'Alta; permite simular órdenes Limit, parciales, márgenes y efectivo exacto.',
            ],
            [
              'Riesgo de [[term:look-ahead-bias|look-ahead bias]]',
              'Alto si olvidas `.shift(1)` o normalizas toda la columna con `.mean()` global.',
              'Menor por diseño si el broker simulado solo entrega la barra actual.',
            ],
            [
              'Uso en este curso',
              'Prototipado y validación en M3–M4 (rebalanceo mensual sobre ETFs líquidos).',
              'Arquitectura de transición hacia Paper Trading en M5 (`alpaca-py`).',
            ],
          ],
        },
      ],
    },
    {
      id: 'm3-s2',
      number: '3.2',
      title: 'Los tres asesinos silenciosos del backtesting',
      blocks: [
        {
          type: 'paragraph',
          text: 'Casi cualquier estrategia que se ve extraordinaria en internet falla en producción por al menos uno de estos tres errores metodológicos:',
        },
        {
          type: 'bullets',
          items: [
            '**1. [[term:look-ahead-bias|Look-ahead Bias (Sesgo de anticipación)]]**: usar datos futuros en la decisión actual. Ocurre al omitir `.shift(1)`, al rellenar con `.bfill()`, al calcular un `z-score` (`(precio - media) / desviación estándar`) con la media de todo el historial o al elegir los tickers ganadores de la década sabiendo ya qué subió.',
            '**2. [[term:overfitting|Overfitting (Sobreajuste)]]**: probar cientos de combinaciones de ventanas (por ejemplo, `SMA(173)` frente a `SMA(191)`) hasta que la curva se vea perfecta en el pasado. No estás descubriendo una ventaja real del mercado: estás memorizando ruido histórico.',
            '**3. [[term:survivorship-bias|Survivorship Bias (Sesgo de supervivencia)]]**: probar un modelo sobre los componentes actuales del S&P 500 de 2010 a 2025. Estás ignorando las empresas quebradas o expulsadas del índice. En ETFs amplios (`SPY`, `EFA`, `TLT`, `GLD`, `SHY`) este sesgo es mucho menor que en acciones individuales.',
          ],
        },
        {
          type: 'myth-vs-reality',
          myth: 'Optimizar los parámetros hasta maximizar el Sharpe histórico produce la versión más robusta de mi estrategia.',
          reality:
            'El máximo puntual de una grilla de parámetros casi siempre corresponde a ruido estadístico. Busca **mesetas estables**: reglas simples que funcionen de forma razonable tanto con 180, 200 o 220 días (o 6, 9 y 12 meses).',
        },
      ],
    },
    {
      id: 'm3-s3',
      number: '3.3',
      title: 'Anatomía de un bug: omitir .shift(1) frente a la versión honesta',
      blocks: [
        {
          type: 'paragraph',
          text: 'Una sola línea olvidada puede convertir una estrategia normal en un espejismo multimillonario. Observa el contraste exacto en Python:',
        },
        {
          type: 'colab',
          title: 'Comparación directa: backtest con look-ahead bias vs. ejecución válida',
          notebook: '03_backtest_sesgos.ipynb',
          formula: 'r_{\\text{net}, t} = w_{t-1} \\cdot r_t - c \\cdot |w_{t-1} - w_{t-2}|',
          theory:
            'El peso efectivo `w_{t-1}` se calcula exclusivamente con datos cerrados hasta `t-1` y paga costos `c` cuando cambia respecto al período previo.',
          code: `import pandas as pd

def evaluar_cruce_sma(precios: pd.Series, ventana: int = 200, costo_bps: float = 5.0):
    retornos = precios.pct_change().fillna(0.0)
    sma = precios.rolling(ventana).mean()
    senal = (precios > sma).astype(float)

    # ❌ BUG CRÍTICO: usar la señal de hoy sobre el retorno de hoy (look-ahead)
    ret_con_sesgo = senal * retornos

    # ✅ VERSIÓN HONESTA: la señal del cierre de ayer opera el retorno de hoy
    peso_ejecutado = senal.shift(1).fillna(0.0)
    turnover_diario = peso_ejecutado.diff().abs().fillna(0.0)
    costo = turnover_diario * (costo_bps / 10_000.0)
    ret_honesto = peso_ejecutado * retornos - costo

    return {
        "equity_sesgada": (1 + ret_con_sesgo).cumprod(),
        "equity_honesta": (1 + ret_honesto).cumprod(),
        "turnover_anual": turnover_diario.sum() / (len(precios) / 252.0),
    }`,
          caption:
            'En estrategias de cruce diario de media móvil, basta un solo día sin `.shift(1)` para inflar artificialmente el CAGR en varios puntos porcentuales al año.',
        },
      ],
    },
    {
      id: 'm3-s4',
      number: '3.4',
      title: 'Fricción real: slippage, comisiones y turnover en bps',
      blocks: [
        {
          type: 'paragraph',
          text: 'Una operación real nunca es gratis. Incluso en brokers que anuncian "$0 de comisión", existen tres fuentes reales de costo que modelamos en [[term:bps|puntos básicos (bps)]] (`1 bps = 0.01% = 0.0001`):',
        },
        {
          type: 'bullets',
          items: [
            '**[[term:bid-ask-spread|Bid-Ask Spread]]**: pagar la mitad del spread al entrar y la mitad al salir.',
            '**[[term:slippage|Slippage]]**: desviación entre el precio usado por el modelo y el precio real llenado (impacto de mercado o saltos en la apertura).',
            '**[[term:turnover|Turnover]]**: cada rebalanceo completo multiplica el costo por operación. Una estrategia diaria con 5 bps de fricción por lado puede perder más de 2%–5% anual únicamente en costos; una estrategia mensual con bajo turnover suele pagar una fracción mínima. Para evitar confusiones de cálculo, distinguimos el **turnover one-way** (`½ Σ|Δw|`, capital neto reasignado en una dirección) del **volumen bruto operado de dos piernas** (`Σ|Δw|`, suma de ventas más compras sobre la cual se aplica el costo unilateral por pierna).',
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'Regla prudente de modelado para ETFs líquidos',
          text: 'Aunque `SPY`, `QQQ` y `SHY` suelen cotizar con spreads menores a 1–2 bps, es recomendable ejecutar tus backtests con **5 a 10 bps por transacción** (incluyendo spread + slippage) y comprobar si la ventaja sobrevive bajo estrés con **15 bps**.',
        },
      ],
    },
  ],
  lab: {
    id: 'm3-friction-simulator',
    eyebrow: 'Laboratorio interactivo 3',
    title: 'Simulador de Fricción',
    description:
      'Ajusta [[term:slippage]] en bps, frecuencia de rebalanceo y comisión por orden para observar cómo el [[term:turnover]] erosiona la curva de capital neta y el Sharpe.',
  },
  quiz: [
    {
      id: 'm3-q1',
      prompt:
        '¿Cuál de las siguientes expresiones de `pandas` aplicadas sobre todo el historial 2005–2025 introduce look-ahead bias sutil en un backtest?',
      options: [
        '`sma = precios.rolling(200).mean()` seguido de `.shift(1)` en la señal.',
        '`z = (ret - ret.mean()) / ret.std()` calculando la media y desviación con toda la columna completa antes de simular.',
        '`vol = ret.rolling(60).std(ddof=1).shift(1)`',
        '`mom = precios.pct_change(126).shift(1)`',
      ],
      correctIndex: 1,
      explanation:
        'Calcular `ret.mean()` y `ret.std()` sobre la serie completa usa información de precios futuros (hasta 2025) para normalizar un día de 2006. Para evitar look-ahead bias debes usar ventanas móviles (`.rolling()`) o expansivas (`.expanding()`) desplazadas con `.shift(1)`.',
    },
    {
      id: 'm3-q2',
      prompt: 'Si tu estrategia realiza un rebalanceo mensual con turnover unidireccional (one-way) de 0.50 (vende 50% y compra 50% del capital) y un costo unilateral por pierna de 10 bps (0.10%), ¿cuál es el costo aproximado sobre el portafolio ese mes?',
      options: [
        '0.05% (5 bps)',
        '0.10% (10 bps)',
        '0.50% (50 bps)',
        '1.00% (100 bps)',
      ],
      correctIndex: 1,
      explanation:
        'Con turnover one-way de 0.50, el volumen bruto operado (dos piernas: venta + compra) es Σ|Δw| = 2 × 0.50 = 1.00. Multiplicado por 10 bps (0.10%) por pierna equivale a 1.00 × 0.0010 = 0.0010, es decir, 0.10% (10 bps) del capital total en ese rebalanceo.',
    },
    {
      id: 'm3-q3',
      prompt:
        'Al revisar una grilla de ventanas para el filtro de tendencia, ves que `SMA(173)` logra un Sharpe histórico de 1.38 mientras sus vecinas `SMA(170)` y `SMA(176)` se quedan en 0.88; de hecho, todo el rango `SMA(160..220)` (salvo ese pico) se mantiene cerca de 0.85–0.92. ¿Qué decisión es más rigurosa?',
      options: [
        'Elegir `SMA(173)` porque tuvo el Sharpe máximo absoluto en la muestra.',
        'Elegir una ventana redonda dentro de la meseta estable (como `SMA(200)`), porque el pico aislado de `SMA(173)` probablemente refleja ruido sobreajustado.',
        'Promediar `SMA(173)` con otros 10 indicadores hasta superar Sharpe 2.0.',
        'Eliminar `.shift(1)` para confirmar si `SMA(173)` mejora aún más.',
      ],
      correctIndex: 1,
      explanation:
        'Un parámetro que solo funciona en un valor exacto y se derrumba al moverlo unos pocos días es un síntoma clásico de overfitting. Una meseta estable (como `SMA(200)` dentro de `160..220`) ofrece mayor probabilidad de sobrevivir fuera de muestra.',
    },
  ],
  sources: [
    {
      title: 'Backtesting and Common Biases',
      author: 'QuantStart',
      url: 'https://www.quantstart.com/articles/Successful-Backtesting-of-Algorithmic-Trading-Strategies-Part-I/',
      note: 'Catálogo detallado de sesgos de anticipación, optimización y supervivencia.',
    },
    {
      title: 'Research & Backtesting Environment Documentation',
      author: 'QuantConnect',
      url: 'https://www.quantconnect.com/docs/v2/',
      note: 'Comparativa práctica entre análisis vectorizado y ejecución orientada a eventos.',
    },
    {
      title: 'Quantitative Research & Trading Principles',
      author: 'Robot Wealth',
      url: 'https://robotwealth.com/',
      note: 'Artículos rigurosos sobre costos reales, slippage, overfitting y validación estadística.',
    },
    {
      title: 'CS 7646: Machine Learning for Trading',
      author: 'Georgia Tech OMSCS',
      url: 'https://omscs.gatech.edu/cs-7646-machine-learning-trading',
      note: 'Buenas prácticas de simulación de portafolios y modelado de impacto de mercado.',
    },
  ],
};
