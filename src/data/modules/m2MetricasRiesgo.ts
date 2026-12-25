import type { CourseModule } from '../../types/course';

export const m2MetricasRiesgo: CourseModule = {
  id: 'm2',
  numberLabel: 'Módulo 2',
  shortTitle: 'Métricas de riesgo',
  title: 'Métricas cuantitativas de riesgo y diversificación real',
  subtitle:
    'Volatilidad anualizada, Sharpe, Sortino, Maximum Drawdown, Calmar, matriz de correlación y reportes automatizados con QuantStats.',
  readingMinutes: 13,
  notebook: '02_metricas_riesgo.ipynb',
  objectives: [
    'Calcular manualmente volatilidad anualizada, CAGR, Sharpe, Sortino, Drawdown y Calmar en NumPy/pandas.',
    'Comprender la asimetría matemática entre una caída desde máximos y la ganancia necesaria para recuperarse.',
    'Interpretar la matriz de correlación entre `SPY`, `QQQ`, `EFA`, `TLT` y `GLD`.',
    'Generar un tear sheet profesional con `QuantStats` sin depender de cajas negras.',
  ],
  sections: [
    {
      id: 'm2-s1',
      number: '2.1',
      title: '¿Por qué el retorno total sin riesgo engaña?',
      blocks: [
        {
          type: 'paragraph',
          text: 'Comparar dos estrategias únicamente por cuánto ganaron es equivalente a evaluar un servidor solo por su throughput ignorando la latencia p99 y la tasa de errores. Un sistema que genera +18% anual sufriendo caídas de -60% en el camino suele ser emocional e institucionalmente inviable.',
        },
        {
          type: 'paragraph',
          text: 'Para medir el desempeño ajustado por riesgo comenzamos escalando la dispersión diaria a un horizonte anual de **252 días bursátiles** (la [[term:volatilidad|volatilidad anualizada]]):',
        },
        {
          type: 'formula',
          latex: '\\sigma_{\\text{anual}} = \\sigma_{\\text{diaria}} \\times \\sqrt{252}',
          label: 'Escalamiento raíz cuadrada del tiempo',
          explanation:
            'Bajo el supuesto de retornos independientes, la varianza crece linealmente con el tiempo (×252) y la desviación estándar crece con su raíz (√252 ≈ 15.87).',
        },
        {
          type: 'formula',
          latex: '\\text{CAGR} = \\left(\\frac{C_T}{C_0}\\right)^{\\frac{1}{n}} - 1',
          label: '[[term:cagr|CAGR]] — Tasa de crecimiento anual compuesta',
          explanation:
            'Resume el crecimiento geométrico real durante `n` años, incorporando automáticamente el arrastre por volatilidad.',
        },
      ],
    },
    {
      id: 'm2-s2',
      number: '2.2',
      title: 'Sharpe, Sortino, Drawdown y Calmar',
      blocks: [
        {
          type: 'paragraph',
          text: 'Las cuatro métricas estándar de cualquier comité cuantitativo combinan retorno, dispersión y pérdidas extremas:',
        },
        {
          type: 'formula',
          latex: 'S = \\frac{\\mu_{\\text{diaria}} - r_{f,\\text{diaria}}}{\\sigma_{\\text{diaria}}} \\times \\sqrt{252}, \\qquad So = \\frac{\\mu_{\\text{diaria}} - r_{f,\\text{diaria}}}{\\sigma_{\\text{downside}}} \\times \\sqrt{252}',
          label: '[[term:sharpe|Ratio de Sharpe]] y [[term:sortino|Ratio de Sortino]]',
          explanation:
            'Sharpe penaliza toda la volatilidad por igual; Sortino penaliza únicamente las caídas por debajo del umbral objetivo.',
        },
        {
          type: 'formula',
          latex: 'DD_t = \\frac{C_t - \\max_{s \\le t} C_s}{\\max_{s \\le t} C_s}, \\qquad \\text{Calmar} = \\frac{\\text{CAGR}}{|\\min_t DD_t|}',
          label: '[[term:drawdown|Drawdown]] y [[term:calmar|Ratio de Calmar]]',
          explanation:
            'El gráfico de `DD_t` (underwater curve) muestra cuánto tiempo y cuán profundo estuvo sumergido el portafolio bajo su máximo previo.',
        },
        {
          type: 'table',
          caption: 'Guía rápida de interpretación (valores orientativos para estrategias sistemáticas de ETFs)',
          headers: ['Métrica', 'Pregunta que responde', 'Referencia prudente'],
          rows: [
            ['Sharpe anualizado', '¿Cuánto exceso de retorno recibo por cada unidad de volatilidad?', '0.5–0.8 sólido; >1.0 sobresaliente (sospecha si >2.5 en diario)'],
            ['Sortino anualizado', '¿Cuánto gano por unidad de volatilidad negativa?', 'Habitualmente superior al Sharpe si los saltos son alcistas'],
            ['Maximum Drawdown', '¿Cuál fue la peor caída de pico a valle?', 'Renta variable pura ~-34% a -55%; defensiva busca < -20%'],
            ['Calmar Ratio', '¿Cuántos puntos de CAGR obtengo por cada punto de peor caída?', '>0.5 razonable; >0.8–1.0 muy atractivo en largo plazo'],
          ],
        },
        {
          type: 'myth-vs-reality',
          myth: 'Un Sharpe de 3.0 en un backtest de ETFs diarios significa que encontré una máquina infalible de hacer dinero.',
          reality:
            'En estrategias diarias de baja frecuencia sobre ETFs líquidos, un Sharpe histórico superior a 1.5–2.0 suele ser señal de [[term:look-ahead-bias|look-ahead bias]], [[term:overfitting|overfitting]] o costos de transacción omitidos.',
        },
      ],
    },
    {
      id: 'm2-s3',
      number: '2.3',
      title: 'Correlación entre clases de activos',
      blocks: [
        {
          type: 'paragraph',
          text: 'La verdadera diversificación no consiste en tener muchos tickers distintos, sino en combinar activos que **no caigan al mismo tiempo**. La [[term:correlacion|correlación]] mide ese co-movimiento lineal entre -1 y +1.',
        },
        {
          type: 'bullets',
          items: [
            '**`SPY` vs. `QQQ`**: correlación muy alta (frecuentemente > 0.85) porque ambos concentran grandes tecnológicas estadounidenses. Tener 50% en cada uno casi no reduce el riesgo de mercado.',
            '**`SPY` vs. `EFA`**: correlación elevada (0.70–0.85), aunque ciclos monetarios y cambiarios permiten alternancia de liderazgo.',
            '**`SPY` vs. `TLT` y `GLD`**: correlación históricamente baja, cercana a cero o incluso negativa en distintos regímenes (en 2022 subieron las tasas y ambos cayeron juntos; de ahí la importancia de añadir un filtro de tendencia y no confiar ciegamente en correlaciones estáticas).',
          ],
        },
        {
          type: 'callout',
          variant: 'warning',
          title: 'Las correlaciones cambian de régimen',
          text: 'En pánicos agudos de liquidez (como marzo de 2020), las correlaciones entre activos de riesgo tienden a acercarse a 1. Por eso el [[term:dual-momentum|Dual Momentum]] incorpora un refugio de corto plazo (`SHY`) cuando ningún activo riesgoso supera el filtro.',
        },
      ],
    },
    {
      id: 'm2-s4',
      number: '2.4',
      title: 'Implementación manual en pandas y vistazo a QuantStats',
      blocks: [
        {
          type: 'paragraph',
          text: 'Antes de usar librerías de alto nivel como `quantstats`, conviene escribir las fórmulas una vez a mano para saber exactamente qué denominador y qué tasa libre de riesgo (`rf`) emplea cada métrica.',
        },
        {
          type: 'colab',
          title: 'Cálculo manual de riesgo y comparación con QuantStats',
          notebook: '02_metricas_riesgo.ipynb',
          formula: 'DD_t = \\frac{C_t}{\\max_{s \\le t} C_s} - 1',
          theory:
            'Validar la implementación propia contra `quantstats` garantiza que no existan discrepancias por usar desviación estándar poblacional (`ddof=0`) en lugar de muestral (`ddof=1`).',
          code: `import numpy as np
import pandas as pd

def resumen_riesgo(retornos: pd.Series, rf_anual: float = 0.02, ppy: int = 252) -> dict:
    r = retornos.dropna()
    curva = (1 + r).cumprod()
    anios = len(r) / ppy

    cagr = curva.iloc[-1] ** (1 / anios) - 1
    vol_anual = r.std(ddof=1) * np.sqrt(ppy)
    rf_periodo = rf_anual / ppy

    exceso = r - rf_periodo
    sharpe = (exceso.mean() / r.std(ddof=1)) * np.sqrt(ppy)

    downside = np.minimum(exceso, 0.0)
    downside_std = np.sqrt((downside ** 2).mean())
    sortino = (exceso.mean() / downside_std) * np.sqrt(ppy) if downside_std > 0 else np.nan

    drawdown = curva / curva.cummax() - 1
    mdd = drawdown.min()
    calmar = cagr / abs(mdd) if mdd < 0 else np.nan

    return {
        "CAGR (%)": round(cagr * 100, 2),
        "Volatilidad (%)": round(vol_anual * 100, 2),
        "Sharpe": round(sharpe, 2),
        "Sortino": round(sortino, 2),
        "Max Drawdown (%)": round(mdd * 100, 2),
        "Calmar": round(calmar, 2),
    }

# En Colab también puedes generar un reporte HTML completo con QuantStats:
# import quantstats as qs
# qs.reports.metrics(ret_spy, mode="basic", rf=0.02)`,
          caption:
            'Observa que `downside_std` utiliza todos los períodos (reemplazando ganancias por 0) para mantener un estimador estable y coherente con el estándar institucional.',
        },
      ],
    },
  ],
  lab: {
    id: 'm2-drawdown-recovery',
    eyebrow: 'Laboratorio interactivo 2',
    title: 'Calculadora de Drawdown y Recuperación',
    description:
      'Explora cómo crece exponencialmente la ganancia necesaria para volver a máximos tras un [[term:drawdown]] y cuántos años tarda a 8% o 12% anual.',
  },
  quiz: [
    {
      id: 'm2-q1',
      prompt: '¿Qué diferencia principal existe entre el Ratio de Sharpe y el Ratio de Sortino?',
      options: [
        'Sortino ignora la tasa libre de riesgo mientras Sharpe siempre usa 5%.',
        'Sortino penaliza únicamente la volatilidad negativa (caídas), mientras Sharpe penaliza tanto volatilidad alcista como bajista.',
        'Sharpe solo sirve para bonos y Sortino solo para oro.',
        'Sortino se calcula con precios sin ajustar.',
      ],
      correctIndex: 1,
      explanation:
        'Una estrategia con fuertes saltos positivos tendrá mayor desviación estándar total (menor Sharpe), pero no debe ser castigada por ganar más rápido de lo esperado: eso mide Sortino.',
    },
    {
      id: 'm2-q2',
      prompt: 'Si una cartera sufre un Maximum Drawdown de -40%, ¿qué ganancia porcentual exacta requiere para volver a su máximo histórico?',
      options: [
        '+40.0%',
        '+50.0%',
        '+66.7%',
        '+80.0%',
      ],
      correctIndex: 2,
      explanation:
        'Tras caer -40%, el capital restante es 0.60. Para regresar a 1.00 hace falta ganar 0.40 / 0.60 = 0.6667, es decir, +66.67%.',
    },
    {
      id: 'm2-q3',
      prompt: '¿Por qué combinar `SPY` (50%) y `QQQ` (50%) ofrece mucha menos diversificación que combinar `SPY` con `TLT` o `GLD`?',
      options: [
        'Porque `QQQ` tiene un expense ratio demasiado bajo.',
        'Porque `SPY` y `QQQ` tienen una correlación históricamente muy alta y comparten gran exposición al mismo riesgo bursátil estadounidense.',
        'Porque `TLT` nunca puede bajar de precio.',
        'Porque los bonos no utilizan DatetimeIndex.',
      ],
      correctIndex: 1,
      explanation:
        'La reducción de volatilidad requiere activos con correlación baja o negativa. `SPY` y `QQQ` se mueven de forma muy similar en la mayoría de los regímenes de mercado.',
    },
  ],
  sources: [
    {
      title: '15.401 Finance Theory I — Risk, Return & Portfolio Choice',
      author: 'MIT OpenCourseWare',
      url: 'https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/',
      note: 'Fundamentos académicos de varianza de portafolio, covarianza y Ratio de Sharpe.',
    },
    {
      title: 'Machine Learning for Algorithmic Trading — Performance Evaluation',
      author: 'Stefan Jansen',
      url: 'https://github.com/stefan-jansen/machine-learning-for-trading',
      note: 'Implementación reproducible de Sharpe, Sortino, drawdown y matrices de correlación.',
    },
    {
      title: 'Successful Backtesting of Algorithmic Trading Strategies',
      author: 'QuantStart',
      url: 'https://www.quantstart.com/articles/Successful-Backtesting-of-Algorithmic-Trading-Strategies-Part-I/',
      note: 'Análisis riguroso sobre métricas de evaluación y comparación contra benchmarks.',
    },
  ],
};
