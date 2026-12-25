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
            '**Liquidez en la primera y última media hora**: el spread tiende a ampliarse en la apertura (09:30–09:45 ET) mientras los creadores de mercado fijan precios sobre los activos subyacentes.',
          ],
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
            '**[[term:dividendo|Dividendos]]**: cuando un ETF reparte $2 en efectivo por participación, el precio de mercado se ajusta hacia abajo aproximadamente $2 en la fecha ex-dividendo. En un portafolio real ese efectivo permanece en tu cuenta.',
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
          text: 'Gran parte del retorno histórico de los ETFs de renta fija como `TLT` y `SHY` proviene de sus distribuciones mensuales de intereses, no de la subida del precio nominal. Evaluar `SHY` sin precios ajustados arrojaría un retorno cercano a cero y distorsionaría por completo el [[term:dual-momentum|Dual Momentum]].',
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
          text: 'En finanzas cuantitativas rara vez modelamos precios directamente porque sus niveles no son estacionarios (un precio de $50 en 2010 no es comparable en escala absoluta con $550 hoy). Convertimos los precios en retornos mediante una de estas dos definiciones:',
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

precios = descargar_cierres_ajustados(TICKERS, start="2015-01-01")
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
      prompt: '¿Qué ocurre si calculas el retorno de `TLT` o `SHY` usando `Close` sin ajustar en lugar de precios ajustados?',
      options: [
        'Obtienes un retorno idéntico porque los bonos no reparten efectivo.',
        'Subestimas significativamente el retorno total porque ignoras las distribuciones periódicas de dividendos/intereses.',
        'Se duplica automáticamente la volatilidad del ETF.',
        'Se elimina el bid-ask spread de la serie histórica.',
      ],
      correctIndex: 1,
      explanation:
        'En ETFs de renta fija, la mayor parte del retorno proviene de sus distribuciones periódicas; usar precios sin ajustar pierde esa fuente clave de rendimiento.',
    },
    {
      id: 'm1-q2',
      prompt: '¿Cuál es la ventaja matemática clave del retorno simple frente al logarítmico al construir un portafolio?',
      options: [
        'El retorno simple es estrictamente aditivo a lo largo de varios días.',
        'El retorno simple nunca puede ser negativo.',
        'El retorno simple de un portafolio en una fecha dada es exactamente el promedio ponderado de los retornos simples de sus activos.',
        'El retorno simple no requiere dividir por el precio anterior.',
      ],
      correctIndex: 2,
      explanation:
        'Los retornos simples son lineales en la sección transversal (activos del portafolio en la misma fecha), mientras que los logarítmicos son lineales en la dimensión temporal.',
    },
    {
      id: 'm1-q3',
      prompt: 'Al alinear series descargadas con `yfinance`, ¿por qué debemos evitar `.bfill()`?',
      options: [
        'Porque `bfill()` borra la columna de fechas.',
        'Porque copia precios futuros hacia el pasado, contaminando el historial con look-ahead bias.',
        'Porque solo funciona con datos intradía de 1 minuto.',
        'Porque transforma el DataFrame en una lista de Python.',
      ],
      correctIndex: 1,
      explanation:
        'Rellenar hacia atrás propaga información futura hacia fechas donde ese precio no era conocido; en finanzas solo se permite `ffill()` (forward fill) con precaución.',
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
