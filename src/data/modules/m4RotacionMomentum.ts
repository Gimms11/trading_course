import type { CourseModule } from '../../types/course';

export const m4RotacionMomentum: CourseModule = {
  id: 'm4',
  numberLabel: 'Módulo 4',
  shortTitle: 'Rotación Dual Momentum',
  title: 'Estrategia insignia: Rotación Dual Momentum con Control de Volatilidad',
  subtitle:
    'Construcción completa sobre SPY, QQQ, EFA, TLT y GLD con refugio defensivo en SHY, filtro SMA 200 y ponderación por volatilidad inversa.',
  readingMinutes: 15,
  notebook: '04_rotacion_momentum.ipynb',
  objectives: [
    'Entender la evidencia empírica y conductual detrás del momentum (Jegadeesh & Titman, Antonacci y Faber).',
    'Combinar momentum relativo, momentum absoluto frente a `SHY` y filtro de tendencia `SMA 200` (o proxy mensual de 10 meses).',
    'Dimensionar posiciones con volatilidad inversa para equilibrar la contribución al riesgo de cada ETF.',
    'Implementar el backtest mensual completo con `.shift(1)` estricto y compararlo frente a Buy & Hold `SPY` en la ventana real `2005–2025` (evaluación `2006–2025`).',
  ],
  sections: [
    {
      id: 'm4-s1',
      number: '4.1',
      title: 'Fundamento económico y conductual del momentum',
      blocks: [
        {
          type: 'paragraph',
          text: 'El [[term:momentum]] es una de las anomalías empíricas más documentadas en finanzas modernas (Jegadeesh y Titman, 1993). Consiste en que los activos con mayor fortaleza relativa en los últimos **3 a 12 meses** suelen mantener inercia en el corto y mediano plazo. Nuestra estrategia opera exclusivamente en largo (sin [[term:venta-en-corto|venta en corto]] ni [[term:apalancamiento|apalancamiento]]).',
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Convención académica 12-1 en acciones frente a 6m–12m en ETFs',
          text: 'En acciones individuales, Jegadeesh y Titman (y la biblioteca de factores de Kenneth French, incluida como contexto opcional en `04_rotacion_momentum.ipynb`) usan la convención `12-1` (retornos de los últimos 12 meses excluyendo el mes más reciente) para evitar reversiones de corto plazo. En ETFs amplios de clases de activos, donde esa reversión mensual es mucho menor, las ventanas simples de `6m` o `12m` mantienen reglas más directas y menor rotación.',
        },
        {
          type: 'bullets',
          items: [
            '**Subreacción inicial**: los inversores y comités institucionales actualizan lentamente sus carteras ante nueva información macroeconómica o de resultados.',
            '**Flujos de capital persistentes**: fondos indexados, fondos de pensiones y asignadores tácticos tardan meses en rotar desde sectores rezagados hacia clases de activos líderes.',
            '**Ventaja de operar a nivel de clase de activo**: al aplicar [[term:dual-momentum|Dual Momentum]] sobre ETFs amplios (`SPY`, `QQQ`, `EFA`, `TLT`, `GLD`), capturamos grandes ciclos macroeconómicos con bajo [[term:turnover]] y mínimo riesgo específico.',
          ],
        },
        {
          type: 'myth-vs-reality',
          myth: 'El momentum consiste en comprar cualquier cosa que acaba de subir ayer e intentar adivinar el máximo exacto.',
          reality:
            'El momentum cuantitativo sistemático mide tendencias intermedias (3–12 meses), opera con reglas fijas de [[term:rebalanceo]] mensual y no intenta adivinar techos: reacciona con disciplina cuando el liderazgo cambia o se rompe la tendencia.',
        },
      ],
    },
    {
      id: 'm4-s2',
      number: '4.2',
      title: 'Reglas exactas del universo y de la estrategia',
      blocks: [
        {
          type: 'paragraph',
          text: 'Nuestra estrategia insignia combina tres capas complementarias inspiradas en Gary Antonacci (Dual Momentum) y Meb Faber (Tactical Asset Allocation):',
        },
        {
          type: 'table',
          caption: 'Especificación completa de Rotación Dual Momentum con Control de Volatilidad',
          headers: ['Componente', 'Regla matemática', 'Propósito'],
          rows: [
            [
              'Universo riesgoso (5 ETFs)',
              '`SPY`, `QQQ`, `EFA`, `TLT`, `GLD`',
              'Cubre acciones EE. UU., tecnología, desarrollados internacionales, bonos largos y oro.',
            ],
            [
              'Activo defensivo (refugio)',
              '`SHY` (bonos del Tesoro 1–3 años)',
              'Estacionamiento de bajo riesgo cuando el entorno macro es desfavorable.',
            ],
            [
              '1. Momentum relativo',
              'Calcular [[math:M_i^{(L)} = \\frac{P_{i,t}}{P_{i,t-L}} - 1]] y elegir los **Top 2** activos.',
              'Concentrar capital en las dos tendencias más fuertes del momento.',
            ],
            [
              '2. Momentum absoluto',
              'Exigir [[math:M_i^{(L)} > M_{\\text{SHY}}^{(L)}]]',
              'Evitar comprar activos que solo "caen menos" que sus pares durante un mercado bajista.',
            ],
            [
              '3. Filtro de tendencia',
              'Exigir [[math:P_{i,t} > \\text{SMA}_{200,i,t}]] (o 10 meses en datos mensuales).',
              'Reducción adicional de drawdowns profundos; si no cumple, esa mitad pasa a `SHY`.',
            ],
            [
              '4. Control de volatilidad',
              'Ponderación por [[term:volatilidad-inversa|volatilidad inversa]]: ventana de 60 días hábiles (~3 meses) en el notebook y 6 observaciones mensuales en el explorador interactivo.',
              'Dar menos peso al activo más turbulento (ej. `QQQ`) para suavizar la curva de capital.',
            ],
          ],
        },
        {
          type: 'formula',
          latex: 'w_i = \\frac{1 / \\sigma_i}{\\sum_{j \\in \\text{seleccionados}} 1 / \\sigma_j}',
          label: 'Asignación por [[term:volatilidad-inversa|volatilidad inversa]]',
          explanation:
            'Si los 2 ETFs seleccionados pasan ambos filtros, pero `QQQ` tiene volatilidad de 24% y `TLT` de 12%, el modelo asigna el doble de capital a `TLT` (66.7%) que a `QQQ` (33.3%), equilibrando su riesgo.',
        },
      ],
    },
    {
      id: 'm4-s3',
      number: '4.3',
      title: 'Implementación vectorizada mensual con .shift(1) estricto',
      blocks: [
        {
          type: 'paragraph',
          text: 'Al trabajar con cierres de fin de mes (`resample("ME").last()`), cada señal se calcula con los datos disponibles hasta el último día hábil del mes `t` y se aplica exclusivamente al retorno del mes siguiente `t + 1` mediante `.shift(1)`.',
        },
        {
          type: 'colab',
          title: 'Motor completo de Rotación Dual Momentum + Volatilidad Inversa',
          notebook: '04_rotacion_momentum.ipynb',
          formula: 'r_{p, t} = \\sum_i w_{i, t-1} r_{i, t} - c \\cdot \\sum_i |w_{i, t-1} - w_{i, t-2}|',
          theory:
            'Cada fila de `pesos_objetivo` se desplaza una posición (`shift(1)`) antes de multiplicarse por los retornos mensuales futuros. El costo unilateral `c` por pierna se aplica al volumen bruto operado `Σ|Δw| = 2 × turnover one-way`.',
          code: `import numpy as np
import pandas as pd

RISKY = ["SPY", "QQQ", "EFA", "TLT", "GLD"]
DEFENSIVE = "SHY"

def backtest_dual_momentum(
    precios_diarios: pd.DataFrame,
    lookback_meses: int = 6,
    top_n: int = 2,
    vol_dias: int = 60,
    costo_bps: float = 5.0,
) -> pd.DataFrame:
    # Cierres mensuales y retornos
    m_precios = precios_diarios.resample("ME").last()
    m_ret = m_precios.pct_change().fillna(0.0)

    # Indicadores observables únicamente al cierre del mes t
    mom = m_precios.pct_change(lookback_meses)
    sma_200 = precios_diarios.rolling(200).mean().resample("ME").last()
    vol_60d = (
        precios_diarios.pct_change()
        .rolling(vol_dias)
        .std(ddof=1)
        .resample("ME")
        .last()
        * np.sqrt(252)
    )

    pesos = pd.DataFrame(0.0, index=m_precios.index, columns=RISKY + [DEFENSIVE])

    for dt in m_precios.index:
        scores = mom.loc[dt, RISKY].dropna()
        shy_mom = mom.loc[dt, DEFENSIVE]
        if len(scores) < top_n or pd.isna(shy_mom):
            pesos.loc[dt, DEFENSIVE] = 1.0
            continue

        top_candidates = scores.nlargest(top_n).index.tolist()
        elegidos = [
            t for t in top_candidates
            if (scores[t] > shy_mom) and (m_precios.loc[dt, t] > sma_200.loc[dt, t])
        ]

        # Cada slot rechazado se refugia automáticamente en SHY
        peso_slot = 1.0 / top_n
        if not elegidos:
            pesos.loc[dt, DEFENSIVE] = 1.0
            continue

        frac_riesgo = len(elegidos) * peso_slot
        inv_vol = (1.0 / vol_60d.loc[dt, elegidos]).replace([np.inf, -np.inf], np.nan).dropna()
        if inv_vol.empty or inv_vol.sum() == 0:
            pesos.loc[dt, DEFENSIVE] = 1.0
            continue

        w_norm = (inv_vol / inv_vol.sum()) * frac_riesgo
        pesos.loc[dt, w_norm.index] = w_norm
        pesos.loc[dt, DEFENSIVE] = 1.0 - frac_riesgo

    # REGLA ANTI-FUTURO: los pesos decididos en cierre t operan en el mes t+1
    pesos_activos = pesos.shift(1).fillna(0.0)
    leg_turnover = pesos_activos.diff().abs().sum(axis=1).fillna(0.0)
    turnover = 0.5 * leg_turnover  # Turnover one-way para reporte
    ret_bruto = (pesos_activos * m_ret).sum(axis=1)
    ret_neto = ret_bruto - leg_turnover * (costo_bps / 10_000.0)

    return pd.DataFrame({
        "ret_neto": ret_neto,
        "equity_estrategia": (1 + ret_neto).cumprod(),
        "equity_spy": (1 + m_ret["SPY"]).cumprod(),
        "turnover": turnover,
    })`,
          caption:
            'El código separa explícitamente `pesos` (calculados al cierre `t`) de `pesos_activos` (`pesos.shift(1)`), garantizando cero look-ahead bias.',
        },
        {
          type: 'callout',
          variant: 'warning',
          title: 'Por qué esta estrategia NO supera a Buy & Hold SPY todos los años',
          text: 'En mercados alcistas rápidos (como 2019), mantener parte del capital en `TLT`, `GLD` o `SHY` puede quedar rezagado frente a [[term:buy-and-hold|Buy & Hold]] `SPY` puro. Su objetivo no es maximizar el retorno bruto en euforias, sino **proteger el capital en mercados bajistas severos** y mejorar el Sharpe y el drawdown.',
        },
        {
          type: 'table',
          caption: 'Síntesis de comportamiento por régimen en la ventana real 2005–2025 (evaluación 2006–2025; primer año usado como calentamiento de SMA 200 y lookback)',
          headers: ['Régimen histórico', 'Qué ocurrió en el mercado', 'Resultado del Dual Momentum en el backtest (neto de costos)'],
          rows: [
            [
              '**2008 GFC**',
              'Crisis financiera global (`SPY` cayó -55.19% pico a valle entre 2007-10 y 2009-06).',
              'Los filtros de momentum absoluto y `SMA 200` desplazan el capital hacia `TLT`, `GLD` y `SHY`: **+3.8%** frente a -48.2% de `SPY` (cierres mensuales, 2008-01 a 2009-02).',
            ],
            [
              '**2020 COVID**',
              'Choque súbito en febrero–marzo seguido de rebote histórico en V.',
              'Rota parte del capital hacia `GLD` y `TLT`: **+2.2%** frente a -9.2% de `SPY` (febrero a abril). El costo es la latencia: en abril ya no tenía acciones y se perdió buena parte del rebote.',
            ],
            [
              '**2022 Tasas/Inflación**',
              'Acciones y bonos largos cayeron simultáneamente (`TLT` registró un drawdown de -34.93% en el año).',
              '**-18.2%**, igual que `SPY` (-18.2%) y algo mejor que un 60/40 `SPY`/`TLT` (-23.3%). El refugio en `SHY` llegó tarde: la mayor parte de la pérdida ocurrió entre enero y abril, antes de que los filtros vaciaran la cartera de riesgo.',
            ],
            [
              '**2017 / 2019 Alcista**',
              'Años alcistas con puntos de partida opuestos: 2017 fue una tendencia continua; 2019, un rebote tras la caída de fines de 2018.',
              'En 2017 capturó la tendencia: **+24.3%** frente a +21.7% de `SPY`. En 2019 pasó buena parte del año en `TLT` y `GLD` y quedó muy atrás de [[term:buy-and-hold|Buy & Hold]]: **+1.6%** frente a +31.2%.',
            ],
          ],
        },
      ],
    },
  ],
  lab: {
    id: 'm4-portfolio-explorer',
    eyebrow: 'Laboratorio interactivo 4',
    title: 'Explorador de Portafolio',
    description:
      'Alterna ventanas de [[term:momentum]] (3m, 6m, 12m), activa el filtro [[term:sma-200|SMA 200]] y la [[term:volatilidad-inversa|volatilidad inversa]] sobre un dataset estilizado precalculado sin look-ahead bias.',
  },
  quiz: [
    {
      id: 'm4-q1',
      prompt:
        'Al cierre de un mes en 2022 obtienes estos retornos de momentum 6m: `SPY` -14.2%, `QQQ` -21.5%, `EFA` -12.8%, `TLT` -18.4%, `GLD` -5.1% y `SHY` -1.4%. Con la regla `Top 2 → filtro → SHY`, ¿cómo queda asignado el portafolio para el mes siguiente?',
      options: [
        '50% `GLD` y 50% `EFA`, porque son los dos mejores del ranking relativo.',
        '100% `SHY`, porque ningún ETF del universo riesgoso supera el momentum absoluto de `SHY` (-1.4%).',
        '50% `SHY` y 50% `GLD`, porque `GLD` cayó menos que las acciones.',
        '100% `SPY`, para promediar a la baja en el benchmark.',
      ],
      correctIndex: 1,
      explanation:
        'Los dos candidatos relativos (`GLD` -5.1% y `EFA` -12.8%) son peores que `SHY` (-1.4%). Al fallar el filtro de momentum absoluto en ambos slots, el 100% del capital se resguarda en `SHY`.',
    },
    {
      id: 'm4-q2',
      prompt: 'Si los dos activos seleccionados son `QQQ` (volatilidad 28%) y `GLD` (volatilidad 14%), ¿qué hace la ponderación por volatilidad inversa?',
      options: [
        'Asigna 100% a `QQQ` porque es el más volátil.',
        'Asigna exactamente 50% a cada uno sin mirar el riesgo.',
        'Asigna el doble de peso a `GLD` (≈66.7%) que a `QQQ` (≈33.3%) para equilibrar su contribución al riesgo.',
        'Vende en corto `QQQ` automáticamente.',
      ],
      correctIndex: 2,
      explanation:
        'El inverso de la volatilidad (1/14 vs. 1/28) asigna proporcionalmente más capital al activo más estable para evitar que un activo turbulento domine el riesgo del portafolio.',
    },
    {
      id: 'm4-q3',
      prompt:
        'Al cierre de un mes, el ranking de momentum 6m es: #1 `SPY` (+11%, sobre `SMA 200`, supera a `SHY`), #2 `QQQ` (+8%, supera a `SHY` pero está **por debajo** de su `SMA 200`), y #3 `GLD` (+6%, sobre `SMA 200`, supera a `SHY`). Bajo nuestra regla unificada (`Top 2 → filtro → SHY`), ¿qué asigna el modelo?',
      options: [
        '50% `SPY` y 50% `GLD`, promoviendo al #3 para no dejar efectivo sin invertir.',
        '100% `SPY`, concentrando todo el riesgo en el único ganador del Top 2.',
        '50% `SPY` y 50% `SHY`: el slot del #2 rechazado pasa a `SHY` y nunca se promueve al #3.',
        '33.3% en `SPY`, `QQQ` y `GLD` por partes iguales.',
      ],
      correctIndex: 2,
      explanation:
        'Cada slot del Top 2 (`peso_slot = 1 / 2 = 50%`) se evalúa de forma independiente: `SPY` pasa ambos filtros y conserva su 50%, mientras `QQQ` falla `SMA 200` y su 50% pasa directamente a `SHY`. Nunca se promueve un tercero del ranking.',
    },
  ],
  sources: [
    {
      title: 'Risk Premia Harvesting Through Dual Momentum',
      author: 'Gary Antonacci — SSRN',
      url: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=2042750',
      note: 'Paper fundacional sobre la combinación de momentum relativo y absoluto.',
    },
    {
      title: 'Returns to Buying Winners and Selling Losers',
      author: 'Narasimhan Jegadeesh & Sheridan Titman — SSRN / Journal of Finance',
      url: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=299107',
      note: 'Evidencia académica clásica sobre persistencia del momentum transversal.',
    },
    {
      title: 'A Quantitative Approach to Tactical Asset Allocation',
      author: 'Mebane T. Faber — SSRN',
      url: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=962461',
      note: 'Base empírica del filtro de media móvil de 10 meses / 200 días sobre clases de activos.',
    },
    {
      title: 'Quantpedia — Encyclopedia of Quantitative Trading Strategies',
      author: 'Quantpedia',
      url: 'https://quantpedia.com/',
      note: 'Referencia académica y variaciones documentadas de rotación de ETFs.',
    },
  ],
};
