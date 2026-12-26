import type { CourseModule } from '../../types/course';

export const m1EtfsSeries: CourseModule = {
  id: 'm1',
  numberLabel: 'Módulo 1',
  shortTitle: 'ETFs y series temporales',
  title: 'Microestructura de ETFs y limpieza de series temporales',
  subtitle:
    'Cómo funcionan los precios ajustados, splits y dividendos, cuándo elegir retornos simples o logarítmicos y cómo descargar datos limpios con yfinance.',
  readingMinutes: 12,
  notebook: '01_datos_y_retornos.ipynb',
  objectives: [
    'Comprender la microestructura básica de un ETF: liquidez, spread y tracking error.',
    'Diferenciar `Close` de `Adj Close` y entender por qué dividendos y splits distorsionan series sin ajustar.',
    'Comparar retornos simples y logarítmicos con criterio matemático.',
    'Descargar y alinear múltiples ETFs con `yfinance` (`auto_adjust=True`) manejando columnas MultiIndex y valores faltantes.',
  ],
  sections: [
    {
      id: 'm1-s1',
      number: '1.1',
      title: 'Microestructura práctica de un ETF',
      blocks: [
        {
          type: 'paragraph',
          text: 'No todos los ETFs cuestan lo mismo al operarlos. Más allá del [[term:expense-ratio|expense ratio]] publicado por el emisor, el costo real depende de tres factores de microestructura:',
        },
        {
          type: 'bullets',
          items: [
            '**[[term:bid-ask-spread|Bid-Ask Spread]]**: en ETFs masivos como `SPY` o `QQQ` suele rondar 1 [[term:bps]] o menos en horario regular. En fondos temáticos pequeños puede superar 20–50 bps.',
            '**[[term:tracking-error|Tracking Error]]**: desviación entre el rendimiento diario del ETF y el de su índice subyacente. Se origina por costos de gestión, retenciones fiscales sobre dividendos y fricciones de replicación.',
            '**Liquidez en la primera y última media hora**: el spread tiende a ampliarse en la apertura (09:30–09:45 ET) mientras los [[term:creador-de-mercado|creadores de mercado]] fijan precios sobre los activos subyacentes.',
          ],
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Por qué el precio de un ETF no se dispara lejos de su canasta (creación y rescate)',
          text: 'Cada ETF tiene un valor real diario de su canasta subyacente conocido como NAV (Net Asset Value, o valor por participación). Si el precio en bolsa sube por encima del NAV, los participantes autorizados y [[term:creador-de-mercado|creadores de mercado]] compran los activos de la canasta, entregan ese bloque al emisor para **crear** nuevas participaciones del ETF y las venden hasta cerrar la brecha. Cuando el ETF cotiza por debajo del NAV ocurre el proceso inverso (**rescate**), manteniendo su precio firmemente anclado al valor real de los activos.',
        },
        {
          type: 'myth-vs-reality',
          myth: 'Un ETF con expense ratio de 0.03% siempre es más barato que uno de 0.09%, sin importar cuánto se opere.',
          reality:
            'Para estrategias con [[term:rebalanceo]] frecuente, un spread amplio de 15 bps en cada compra y venta puede costar mucho más al año que una diferencia de 0.06% en la comisión anual de gestión.',
        },
      ],
    },
    {
      id: 'm1-s2',
      number: '1.2',
      title: 'Splits, dividendos y el peligro de usar Close sin ajustar',
      blocks: [
        {
          type: 'paragraph',
          text: 'Si descargas una serie histórica sin ajustar, dos eventos corporativos normales parecerán errores o caídas violentas en tus datos:',
        },
        {
          type: 'bullets',
          items: [
            '**[[term:split|Split (desdoblamiento)]]**: si un ETF cotiza a $400 y ejecuta un split 4-por-1, el precio nominal pasa de $400 a $100 de un día para otro, pero cada tenedor recibe 4 participaciones en lugar de 1. Tu patrimonio no cambió, aunque un `Close` sin ajustar mostraría un desplome falso de -75%.',
            '**[[term:dividendo|Dividendos]]**: cuando un ETF reparte $2 en efectivo por participación, el precio de mercado se ajusta hacia abajo aproximadamente $2 en la [[term:fecha-ex-dividendo|fecha ex-dividendo]]. En un portafolio real ese efectivo permanece en tu cuenta.',
          ],
        },
        {
          type: 'paragraph',
          text: 'Por esa razón, en backtesting cuantitativo siempre trabajamos con [[term:precio-ajustado|precios ajustados]] (`auto_adjust=True` en `yfinance`), que reconstruyen el **retorno total** asumiendo que dividendos y splits se ajustan de forma consistente a lo largo de la historia.',
        },
        {
          type: 'callout',
          variant: 'warning',
          title: 'Por qué los bonos (TLT, SHY) requieren especialmente precio ajustado',
          text: 'Gran parte del retorno histórico de los ETFs de renta fija como `TLT` y `SHY` proviene de sus distribuciones mensuales de intereses, no de la subida del precio nominal. En nuestro snapshot real del `2005-01-03` (`notebooks/data/etf_close_vs_adj_2005_2025.csv`), `TLT` cerró en **$88.74** sin ajustar frente a **$43.01** (`43.0101`) en `Adj Close`: el precio ajustado es **menor** en fechas pasadas porque se ancla al precio actual y se descuenta hacia atrás por cada dividendo o split histórico para que la variación porcentual refleje el retorno total. Ignorar esa diferencia arruinaría el [[term:dual-momentum|Dual Momentum]].',
        },
      ],
    },
    {
      id: 'm1-s3',
      number: '1.3',
      title: 'Retornos simples vs. retornos logarítmicos',
      blocks: [
        {
          type: 'paragraph',
          text: 'En finanzas cuantitativas rara vez modelamos precios directamente porque carecen de [[term:estacionariedad|estacionariedad]] (un nivel de $50 en 2010 no tiene la misma escala ni dispersión absoluta que $550 hoy; en términos simples, su promedio cambia con el tiempo). Convertimos los precios en retornos mediante una de estas dos definiciones:',
        },
        {
          type: 'formula',
          latex: 'r_t = \\frac{P_t - P_{t-1}}{P_{t-1}} = \\frac{P_t}{P_{t-1}} - 1',
          label: '[[term:retorno-simple|Retorno simple]]',
          explanation:
            'Aditivo entre activos en una misma fecha (portafolios), multiplicativo a lo largo del tiempo.',
        },
        {
          type: 'formula',
          latex: 'r_t^{\\log} = \\ln\\left(\\frac{P_t}{P_{t-1}}\\right) = \\ln(1 + r_t)',
          label: '[[term:retorno-logaritmico|Retorno logarítmico]]',
          explanation:
            'Aditivo a lo largo del tiempo y simétrico: pasar de 100 a 125 (+22.3% log) y volver a 100 (-22.3% log) suma exactamente 0.',
        },
        {
          type: 'table',
          caption: 'Cuándo utilizar cada tipo de retorno en un pipeline cuantitativo',
          headers: ['Propiedad', 'Retorno simple', 'Retorno logarítmico'],
          rows: [
            [
              'Suma entre activos del portafolio (misma fecha)',
              'Exacta: [[math:r_p = \\sum w_i r_i]]',
              'No exacta (solo aproximación para cambios pequeños)',
            ],
            [
              'Combinación en el tiempo (varios días/meses)',
              'Multiplicativa: [[math:\\prod(1 + r_t) - 1]]',
              'Aditiva exacta: [[math:\\sum r_t^{\\log}]]',
            ],
            [
              'Simetría ante subidas/bajadas',
              'Asimétrica (-50% requiere +100%)',
              'Simétrica ([[math:-\\ln(1+x)]] cancela [[math:+\\ln(1+x)]])',
            ],
            [
              'Uso recomendado en este curso',
              'Simulación de portafolios y equity curves en M3–M4',
              'Diagnósticos estadísticos, volatilidad teórica y agregación temporal',
            ],
          ],
        },
      ],
    },
    {
      id: 'm1-s4',
      number: '1.4',
      title: 'Descarga limpia con yfinance y alineación de calendarios',
      blocks: [
        {
          type: 'paragraph',
          text: 'Las versiones recientes de `yfinance` (`>= 0.2.50`) suelen devolver columnas `MultiIndex` incluso al pedir un solo campo como `Close`, y además establecen `auto_adjust=True` como estándar. En producción educativa conviene escribir una pequeña función normalizadora para evitar errores de formato.',
        },
        {
          type: 'colab',
          title: 'Helper robusto para descargar y alinear los 6 ETFs del curso',
          notebook: '01_datos_y_retornos.ipynb',
          formula: 'r_{\\text{cum}, T} = \\exp\\!\\left(\\sum_{t=1}^{T} r_t^{\\log}\\right) - 1',
          theory:
            'Validamos que todos los tickers compartan exactamente el mismo `DatetimeIndex` antes de calcular retornos, eliminando huecos asimétricos o duplicados.',
          code: `import numpy as np
import pandas as pd
import yfinance as yf

TICKERS = ["SPY", "QQQ", "EFA", "TLT", "GLD", "SHY"]

def descargar_cierres_ajustados(tickers: list[str], start: str) -> pd.DataFrame:
    raw = yf.download(
        tickers=tickers,
        start=start,
        auto_adjust=True,
        progress=False,
    )
    if isinstance(raw.columns, pd.MultiIndex):
        cierres = raw["Close"].copy()
    else:
        cierres = raw[["Close"]].rename(columns={"Close": tickers[0]})

    cierres.index = pd.to_datetime(cierres.index).tz_localize(None)
    cierres = cierres.sort_index().ffill().dropna()
    return cierres[tickers]

precios = descargar_cierres_ajustados(TICKERS, start="2005-01-01")
ret_simple = precios.pct_change().dropna()
ret_log = np.log(precios / precios.shift(1)).dropna()

print("Rango:", precios.index.min().date(), "->", precios.index.max().date())
print("Filas alineadas:", len(ret_simple))`,
          caption:
            'Usamos `ffill()` solo para huecos técnicos puntuales y luego `dropna()` al inicio para que todos los ETFs arranquen en la misma fecha.',
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Auditoría de calidad de datos y respaldo CSV reproducible (2005–2025)',
          text: 'Siguiendo la disciplina de limpieza de Stefan Jansen y Georgia Tech CS 7646, el cuaderno `01_datos_y_retornos.ipynb` verifica tres controles antes de calcular cualquier métrica: ausencia de valores nulos (`isna().sum()`), fechas duplicadas (`index.duplicated().sum()`) y saltos diarios extremos (`abs(r) > 0.15`, que pueden revelar splits mal ajustados). Si `yfinance` falla por límites HTTP 429 o falta de red, el loader usa un respaldo de 3 niveles leyendo `notebooks/data/etf_daily_adjusted_2005_2025.csv` y `notebooks/data/etf_close_vs_adj_2005_2025.csv` (5,283 sesiones reales de `2005-01-03` a `2025-12-31`).',
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Cuidado con la interpolación hacia atrás (bfill)',
          text: 'Nunca rellenes precios faltantes usando `bfill()` (backward fill) en un backtest: estarías copiando un precio futuro hacia el pasado e introduciendo [[term:look-ahead-bias|look-ahead bias]] silenciosamente.',
        },
      ],
    },
  ],
  lab: {
    id: 'm1-returns-comparator',
    eyebrow: 'Laboratorio interactivo 1',
    title: 'Comparador de Retornos',
    description:
      'Introduce dos variaciones consecutivas y contrasta la suma ingenua, el retorno compuesto real y la suma exacta de [[term:retorno-logaritmico|retornos logarítmicos]].',
  },
  quiz: [
    {
      id: 'm1-q1',
      prompt:
        'Posees 1 participación de un ETF que cierra en $100.00 el día previo. Al día siguiente, en la fecha ex-dividendo, reparte $2.00 en efectivo y su precio en bolsa abre y cierra en $98.00 (sin movimiento real de mercado). ¿Cuál es tu retorno total real ese día y qué mostraría un `Close` sin ajustar?',
      options: [
        'Retorno real -2.0% y `Close` sin ajustar -2.0%, porque el dividendo se pierde.',
        'Retorno real 0.0% ($98 en ETF + $2 en efectivo), mientras que `Close` sin ajustar mostraría falsamente -2.0%.',
        'Retorno real +2.0%, mientras que `Close` sin ajustar mostraría 0.0%.',
        'Ambos mostrarían 0.0% porque las bolsas ocultan automáticamente los dividendos del precio.',
      ],
      correctIndex: 1,
      explanation:
        'Tu patrimonio total pasa de $100 a $98 en acciones más $2 en efectivo = $100 (0.0% de retorno real). El precio ajustado corrige este salto mecánico de la fecha ex-dividendo para que el backtest no registre una pérdida inexistente.',
    },
    {
      id: 'm1-q2',
      prompt:
        'En un mismo mes tienes un portafolio con 50% en `SPY` y 50% en `TLT`. Si ese mes `SPY` gana +10% y `TLT` cae -4%, ¿cuál es el retorno exacto del portafolio usando retornos simples?',
      options: [
        '+3.00% exacto (0.50 × 10% + 0.50 × (-4%)).',
        '+6.00% exacto (sumando ambos retornos).',
        'No puede calcularse sin convertir primero a retornos logarítmicos.',
        '+2.80% debido al volatility drag dentro del mismo mes.',
      ],
      correctIndex: 0,
      explanation:
        'Los retornos simples son exactamente lineales en la sección transversal (entre activos en la misma fecha): el retorno del portafolio es el promedio ponderado `0.50 × 0.10 + 0.50 × (-0.04) = +0.03` (+3.00%).',
    },
    {
      id: 'm1-q3',
      prompt:
        'Descargas precios desde 2005 para un ETF antiguo (`SPY`) y uno que recién salió al mercado en 2015. Si aplicas `precios.bfill()` para eliminar los `NaN` iniciales entre 2005 y 2014, ¿qué distorsión grave introduces?',
      options: [
        'Ninguna, porque el precio de lanzamiento de 2015 es una buena aproximación del pasado.',
        'Creas un activo artificial que no existía en 2005–2014, copiando su precio futuro de 2015 con volatilidad cero (look-ahead bias) y alterando sus señales y correlaciones.',
        'Duplicas el número de dividendos registrados en `SPY`.',
        'Conviertes automáticamente el ETF de 2015 en un bono del Tesoro.',
      ],
      correctIndex: 1,
      explanation:
        'Usar `.bfill()` inventa un historial plano igual al primer precio futuro disponible: introduce información que no existía en el mercado y genera retornos falsos de 0% con volatilidad artificialmente nula.',
    },
  ],
  sources: [
    {
      title: 'Machine Learning for Algorithmic Trading — Data & Market Microstructure',
      author: 'Stefan Jansen',
      url: 'https://github.com/stefan-jansen/machine-learning-for-trading',
      note: 'Capítulos y notebooks abiertos sobre manejo de series temporales, splits y datos ajustados.',
    },
    {
      title: 'Asset Pricing and Returns',
      author: 'QuantEcon',
      url: 'https://python.quantecon.org/',
      note: 'Fundamentos de retornos discretos, logarítmicos y simulación numérica en Python.',
    },
    {
      title: 'Exchange-Traded Funds: Costs and Tracking Difference',
      author: 'U.S. SEC — Investor.gov',
      url: 'https://www.investor.gov/introduction-investing/investing-basics/investment-products/mutual-funds-and-exchange-traded-1',
      note: 'Referencia sobre expense ratio, liquidez y diferencias de seguimiento.',
    },
    {
      title: 'CS 7646: Machine Learning for Trading',
      author: 'Georgia Tech OMSCS',
      url: 'https://omscs.gatech.edu/cs-7646-machine-learning-trading',
      note: 'Enfoque estructurado en precios ajustados, alineación de calendarios y análisis de portafolios.',
    },
  ],
};
