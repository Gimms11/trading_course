import type { GlossaryEntry } from '../types/course';

export const GLOSSARY: GlossaryEntry[] = [
  // Module 0: Market & Python fundamentals
  {
    id: 'bolsa',
    term: 'Bolsa de valores (Exchange)',
    category: 'Mercado',
    shortDef:
      'Mercado regulado donde compradores y vendedores intercambian activos financieros mediante un motor de emparejamiento electrónico (matching engine) que cruza órdenes según precio y prioridad temporal.',
    moduleId: 'm0',
  },
  {
    id: 'broker',
    term: 'Broker',
    category: 'Mercado',
    shortDef:
      'Intermediario financiero autorizado que conecta tus órdenes con la bolsa, custodia tus activos y expone APIs o plataformas de ejecución. En términos de software, actúa como tu gateway autenticado hacia el mercado.',
    moduleId: 'm0',
  },
  {
    id: 'ticker',
    term: 'Ticker',
    category: 'Mercado',
    shortDef:
      'Identificador alfanumérico único de un activo en una bolsa (por ejemplo, SPY, QQQ o TLT). Funciona de forma análoga a un ID único o clave primaria en una API REST.',
    moduleId: 'm0',
  },
  {
    id: 'accion',
    term: 'Acción (Equity)',
    category: 'Mercado',
    shortDef:
      'Título que representa una fracción de propiedad sobre una empresa. Su titular participa en la apreciación o depreciación del capital y, cuando la empresa lo decide, en el reparto de dividendos.',
    moduleId: 'm0',
  },
  {
    id: 'bono',
    term: 'Bono (Fixed Income)',
    category: 'Mercado',
    shortDef:
      'Instrumento de deuda emitido por un gobierno o empresa. El inversor presta capital a cambio de pagos periódicos de interés (cupón) y la devolución del principal al vencimiento.',
    moduleId: 'm0',
  },
  {
    id: 'etf',
    term: 'ETF (Exchange-Traded Fund)',
    category: 'Mercado',
    shortDef:
      'Fondo cotizado en bolsa que agrupa una canasta de decenas o cientos de activos (acciones, bonos o materias primas) bajo un único ticker. Permite diversificación inmediata con la misma facilidad de compra que una sola acción.',
    moduleId: 'm0',
  },
  {
    id: 'expense-ratio',
    term: 'Expense Ratio (Comisión anual de gestión)',
    category: 'Mercado',
    shortDef:
      'Porcentaje anual que descuenta el emisor del ETF por administrarlo y replicar su índice. Se descuenta día a día directamente del precio interno de cada participación del fondo, no como un cargo separado en tu cuenta.',
    formula: '\\text{Costo anual} \\approx \\text{Capital} \\times \\text{Expense Ratio}',
    moduleId: 'm0',
  },
  {
    id: 'dividendo',
    term: 'Dividendo',
    category: 'Mercado',
    shortDef:
      'Distribución periódica de efectivo que una empresa o ETF reparte entre sus tenedores. En series históricas para análisis cuantitativo debe reinvertirse mediante precios ajustados para medir el retorno total.',
    moduleId: 'm0',
  },
  {
    id: 'liquidez',
    term: 'Liquidez',
    category: 'Mercado',
    shortDef:
      'Facilidad con la que un activo puede comprarse o venderse rápidamente sin alterar significativamente su precio. Los ETFs amplios como SPY operan con alta liquidez y diferenciales mínimos.',
    moduleId: 'm0',
  },
  {
    id: 'bid-ask-spread',
    term: 'Bid-Ask Spread',
    category: 'Mercado',
    shortDef:
      'Diferencia entre el precio más alto que un comprador está dispuesto a pagar (bid) y el precio más bajo al que un vendedor acepta vender (ask). Constituye un costo implícito inmediato en cada operación.',
    formula: '\\text{Spread}_{\\text{rel}} = \\frac{\\text{Ask} - \\text{Bid}}{\\frac{\\text{Ask} + \\text{Bid}}{2}}',
    moduleId: 'm0',
  },
  {
    id: 'market-order',
    term: 'Orden de mercado (Market Order)',
    category: 'Ejecución',
    shortDef:
      'Instrucción para comprar o vender de inmediato al mejor precio disponible en el libro de órdenes. Prioriza la certeza de ejecución sobre la certeza del precio final.',
    moduleId: 'm0',
  },
  {
    id: 'limit-order',
    term: 'Orden limitada (Limit Order)',
    category: 'Ejecución',
    shortDef:
      'Instrucción para operar únicamente a un precio específico o mejor (no pagar más del límite al comprar ni recibir menos al vender). Protege el precio, pero no garantiza la ejecución inmediata.',
    moduleId: 'm0',
  },
  {
    id: 'ohlc',
    term: 'OHLC (Open, High, Low, Close)',
    category: 'Mercado',
    shortDef:
      'Resumen estándar de precios para un intervalo temporal (por ejemplo, una sesión diaria): apertura (Open), máximo (High), mínimo (Low) y cierre (Close). Suele acompañarse del volumen operado (OHLCV).',
    moduleId: 'm0',
  },
  {
    id: 'interes-compuesto',
    term: 'Interés compuesto',
    category: 'Matemática',
    shortDef:
      'Proceso por el cual las ganancias generadas en un período se reinvierten y pasan a generar nuevos retornos en los períodos siguientes, produciendo crecimiento exponencial a largo plazo.',
    formula: 'C_T = C_0 \\prod_{t=1}^{T}(1 + r_t)',
    moduleId: 'm0',
  },
  {
    id: 'volatility-drag',
    term: 'Volatility Drag (Arrastre por volatilidad)',
    category: 'Matemática',
    shortDef:
      'Brecha negativa entre el retorno promedio simple (μ) y el retorno compuesto real (g) provocada por la asimetría porcentual entre pérdidas y ganancias. Cuanto mayor es la volatilidad o dispersión anual de los retornos (σ), mayor es la pérdida de crecimiento efectivo.',
    formula: 'g \\approx \\mu - \\frac{\\sigma^2}{2}',
    moduleId: 'm0',
  },
  {
    id: 'dataframe',
    term: 'DataFrame (pandas)',
    category: 'Matemática',
    shortDef:
      'Estructura tabular bidimensional de la librería pandas con columnas tipadas y un índice compartido (en finanzas, un DatetimeIndex ordenado cronológicamente). Es equivalente en memoria a una tabla indexada por fecha.',
    moduleId: 'm0',
  },
  {
    id: 'vectorizacion',
    term: 'Vectorización',
    category: 'Matemática',
    shortDef:
      'Técnica que aplica operaciones matemáticas sobre arreglos o series completas en código compilado (C/NumPy) en lugar de iterar fila por fila con bucles for de Python, logrando mayor velocidad y legibilidad.',
    moduleId: 'm0',
  },
  {
    id: 'indice',
    term: 'Índice de referencia (Benchmark)',
    category: 'Mercado',
    shortDef:
      'Canasta teórica y reglada de activos (como el S&P 500) cuyo valor resume la evolución de un mercado o segmento. No se compra directamente: sirve como vara de medición y como objetivo que replican ETFs como SPY.',
    moduleId: 'm0',
  },
  {
    id: 'renta-variable-fija',
    term: 'Renta variable vs. renta fija',
    category: 'Mercado',
    shortDef:
      'Las acciones son renta variable porque su retorno depende de ganancias futuras inciertas y no prometen un pago fijo. Los bonos son renta fija porque establecen de antemano cupones periódicos y una fecha de vencimiento para devolver el principal, aunque su precio de mercado también fluctúa.',
    moduleId: 'm0',
  },
  {
    id: 'duracion',
    term: 'Duración (de un bono o ETF de bonos)',
    category: 'Riesgo',
    shortDef:
      'Sensibilidad aproximada del precio de un bono ante cambios en las tasas de interés. Cuando las tasas suben 1 punto porcentual, un ETF de bonos con duración efectiva de 17 años (como TLT en ciertos períodos) puede caer aproximadamente 17% en precio.',
    formula: '\\frac{\\Delta P}{P} \\approx -D \\cdot \\Delta y',
    moduleId: 'm0',
  },
  {
    id: 'libro-de-ordenes',
    term: 'Libro de órdenes (Order Book)',
    category: 'Mercado',
    shortDef:
      'Registro en tiempo real mantenido por la bolsa que lista todas las órdenes de compra pendientes (lado Bid, ordenadas de mayor a menor precio) y las órdenes de venta pendientes (lado Ask, ordenadas de menor a mayor precio), junto con el volumen disponible en cada nivel.',
    moduleId: 'm0',
  },
  {
    id: 'curva-de-capital',
    term: 'Curva de capital (Equity Curve)',
    category: 'Matemática',
    shortDef:
      'Serie temporal que grafica cómo evoluciona el valor total de tu cuenta (por ejemplo, partiendo de $10,000) a medida que se acumulan los retornos de cada período.',
    formula: 'C_t = C_0 \\prod_{s=1}^{t}(1 + r_s)',
    moduleId: 'm0',
  },

  // Module 1: ETFs & time series
  {
    id: 'precio-ajustado',
    term: 'Precio ajustado (Adj Close)',
    category: 'Mercado',
    shortDef:
      'Serie histórica de cierres modificada retroactivamente para reflejar el impacto de dividendos reinvertidos y splits. Permite calcular retornos totales sin saltos artificiales en los datos.',
    moduleId: 'm1',
  },
  {
    id: 'split',
    term: 'Split (Desdoblamiento)',
    category: 'Mercado',
    shortDef:
      'Operación corporativa que divide cada acción existente en múltiples títulos de menor precio unitario sin alterar el valor total del inversor (ejemplo: un split 2-por-1 duplica las acciones y divide el precio por 2).',
    moduleId: 'm1',
  },
  {
    id: 'tracking-error',
    term: 'Tracking Error',
    category: 'Mercado',
    shortDef:
      'Desviación estándar de la diferencia entre el retorno de un ETF y el retorno de su índice de referencia. Mide qué tan fielmente replica el fondo al índice.',
    formula: 'TE = \\operatorname{std}(r_{\\text{ETF}} - r_{\\text{índice}}) \\times \\sqrt{252}',
    moduleId: 'm1',
  },
  {
    id: 'retorno-simple',
    term: 'Retorno simple',
    category: 'Matemática',
    shortDef:
      'Variación porcentual lineal del precio entre dos instantes consecutivos. Es aditivo entre activos de un portafolio en la misma fecha, pero se combina de forma multiplicativa a lo largo del tiempo.',
    formula: 'r_t = \\frac{P_t - P_{t-1}}{P_{t-1}} = \\frac{P_t}{P_{t-1}} - 1',
    moduleId: 'm1',
  },
  {
    id: 'retorno-logaritmico',
    term: 'Retorno logarítmico',
    category: 'Matemática',
    shortDef:
      'Logaritmo natural del cociente entre precios consecutivos. Es simétrico para subidas y bajadas equivalentes y estrictamente aditivo a lo largo del tiempo.',
    formula: 'r_t^{\\log} = \\ln\\left(\\frac{P_t}{P_{t-1}}\\right)',
    moduleId: 'm1',
  },
  {
    id: 'creador-de-mercado',
    term: 'Creador de mercado (Market Maker)',
    category: 'Mercado',
    shortDef:
      'Participante institucional que publica cotizaciones continuas de compra (Bid) y venta (Ask) para proveer liquidez. En los ETFs, los participantes autorizados pueden crear o rescatar bloques de participaciones para mantener el precio de mercado muy cerca del valor real de la canasta subyacente.',
    moduleId: 'm1',
  },
  {
    id: 'fecha-ex-dividendo',
    term: 'Fecha ex-dividendo',
    category: 'Mercado',
    shortDef:
      'Primer día hábil en que un ETF o acción cotiza sin derecho a cobrar el dividendo recién anunciado. Por esa razón, su precio de apertura suele ajustarse a la baja en un monto aproximado al dividendo repartido.',
    moduleId: 'm1',
  },
  {
    id: 'estacionariedad',
    term: 'Estacionariedad',
    category: 'Matemática',
    shortDef:
      'Propiedad estadística de una serie temporal cuyas características (como media y dispersión) no cambian drásticamente con el paso del tiempo. Los precios nominales rara vez son estacionarios; los retornos porcentuales permiten comparar períodos distintos en una misma escala.',
    moduleId: 'm1',
  },

  // Module 2: Risk metrics
  {
    id: 'volatilidad',
    term: 'Volatilidad anualizada',
    category: 'Riesgo',
    shortDef:
      'Medida estadística de dispersión de los retornos (desviación estándar) escalada al año mediante la raíz cuadrada del número de períodos hábiles (252 días bursátiles).',
    formula: '\\sigma_{\\text{anual}} = \\sigma_{\\text{diaria}} \\times \\sqrt{252}',
    moduleId: 'm2',
  },
  {
    id: 'sharpe',
    term: 'Ratio de Sharpe',
    category: 'Riesgo',
    shortDef:
      'Retorno en exceso obtenido por encima de la tasa libre de riesgo (Rf, el rendimiento que ofrece un bono del Tesoro muy corto como referencia sin asumir riesgo bursátil) por cada unidad de volatilidad total asumida. Permite comparar estrategias con distintos niveles de riesgo en una misma escala.',
    formula: 'S = \\frac{\\mu - R_f}{\\sigma}',
    moduleId: 'm2',
  },
  {
    id: 'sortino',
    term: 'Ratio de Sortino',
    category: 'Riesgo',
    shortDef:
      'Variante del Ratio de Sharpe que únicamente penaliza la volatilidad negativa (retornos por debajo del umbral objetivo), evitando castigar las subidas fuertes.',
    formula: 'So = \\frac{\\mu - R_f}{\\sigma_{\\text{downside}}}',
    moduleId: 'm2',
  },
  {
    id: 'drawdown',
    term: 'Drawdown (Caída desde máximos)',
    category: 'Riesgo',
    shortDef:
      'Porcentaje de caída del capital desde su máximo histórico previo hasta un punto posterior. El Maximum Drawdown (MDD) registra la peor pérdida acumulada de pico a valle en todo el período.',
    formula: 'DD_t = \\frac{C_t - \\max_{s \\le t} C_s}{\\max_{s \\le t} C_s}',
    moduleId: 'm2',
  },
  {
    id: 'calmar',
    term: 'Ratio de Calmar',
    category: 'Riesgo',
    shortDef:
      'Relación entre la tasa de crecimiento anual compuesta (CAGR) y la magnitud absoluta del máximo drawdown histórico. Evalúa cuánto rendimiento se obtiene por cada punto de caída extrema.',
    formula: '\\text{Calmar} = \\frac{\\text{CAGR}}{|\\text{MDD}|}',
    moduleId: 'm2',
  },
  {
    id: 'cagr',
    term: 'CAGR (Tasa de crecimiento anual compuesta)',
    category: 'Matemática',
    shortDef:
      'Retorno anual constante hipotético que habría llevado al capital inicial hasta el capital final durante un horizonte de años determinado.',
    formula: '\\text{CAGR} = \\left(\\frac{C_T}{C_0}\\right)^{\\frac{1}{n}} - 1',
    moduleId: 'm2',
  },
  {
    id: 'correlacion',
    term: 'Correlación',
    category: 'Riesgo',
    shortDef:
      'Indicador entre -1 y +1 que normaliza qué tan juntos tienden a subir o bajar dos activos respecto a sus promedios (covarianza dividida por el producto de sus volatilidades). Valores cercanos a 0 o negativos reducen las sacudidas combinadas del portafolio.',
    formula: '\\rho_{X,Y} = \\frac{\\operatorname{Cov}(X, Y)}{\\sigma_X \\sigma_Y}',
    moduleId: 'm2',
  },
  {
    id: 'tasa-libre-de-riesgo',
    term: 'Tasa libre de riesgo',
    category: 'Riesgo',
    shortDef:
      'Rendimiento de referencia que se obtiene sin asumir riesgo de mercado bursátil ni riesgo crediticio relevante, usualmente aproximado por letras del Tesoro de EE. UU. a 3 meses (serie DTB3 de FRED) o ETFs ultracortos.',
    moduleId: 'm2',
  },
  {
    id: 'colas-pesadas',
    term: 'Colas pesadas (Fat Tails)',
    category: 'Riesgo',
    shortDef:
      'Fenómeno estadístico por el cual las caídas o subidas extremas en el mercado ocurren con mucha mayor frecuencia de lo que predice una distribución normal (campana de Gauss). Explica por qué el drawdown real suele superar estimaciones ingenuas basadas solo en la volatilidad promedio.',
    moduleId: 'm2',
  },

  // Module 3: Backtesting & biases
  {
    id: 'backtesting',
    term: 'Backtesting',
    category: 'Backtesting',
    shortDef:
      'Simulación histórica de un conjunto explícito de reglas de trading sobre datos pasados para evaluar su desempeño, riesgo y robustez antes de comprometer capital real.',
    moduleId: 'm3',
  },
  {
    id: 'look-ahead-bias',
    term: 'Look-ahead Bias (Sesgo de anticipación)',
    category: 'Backtesting',
    shortDef:
      'Error crítico en el que una simulación utiliza información que no estaba disponible en el momento exacto de tomar la decisión (por ejemplo, omitir .shift(1) al aplicar una señal calculada con el cierre del día).',
    moduleId: 'm3',
  },
  {
    id: 'overfitting',
    term: 'Overfitting (Sobreajuste)',
    category: 'Backtesting',
    shortDef:
      'Ajuste excesivo de parámetros y reglas al ruido particular de la muestra histórica. Produce resultados espectaculares en el pasado pero suele fallar al operar con datos nuevos.',
    moduleId: 'm3',
  },
  {
    id: 'survivorship-bias',
    term: 'Survivorship Bias (Sesgo de supervivencia)',
    category: 'Backtesting',
    shortDef:
      'Distorsión provocada al evaluar un universo que incluye únicamente activos que siguen existiendo hoy, ignorando empresas quebradas, excluidas o fondos liquidados en el pasado.',
    moduleId: 'm3',
  },
  {
    id: 'slippage',
    term: 'Slippage (Deslizamiento)',
    category: 'Ejecución',
    shortDef:
      'Diferencia entre el precio teórico esperado por el modelo al generar una señal y el precio real al que se ejecuta la orden en el mercado debido al spread, la latencia o la falta de suficientes acciones disponibles al mejor precio.',
    moduleId: 'm3',
  },
  {
    id: 'bps',
    term: 'Puntos básicos (bps)',
    category: 'Ejecución',
    shortDef:
      'Unidad estándar para expresar costos, diferenciales o tasas pequeñas en finanzas. Un punto básico equivale a 0.01% (una centésima de punto porcentual); 100 bps equivalen a 1%.',
    formula: '1\\text{ bps} = 0.01\\% = 0.0001',
    moduleId: 'm3',
  },
  {
    id: 'turnover',
    term: 'Turnover (Rotación)',
    category: 'Backtesting',
    shortDef:
      'Fracción del portafolio que cambia de posición en un período. El turnover unidireccional (one-way) usa el factor 1/2 para evitar contar dos veces el mismo rebalanceo (vender 50% y comprar 50% = 0.50 one-way), mientras que los costos de transacción se aplican al monto bruto operado en ambas piernas (Σ|Δw| = 2 × one-way).',
    formula: '\\text{Turnover}_{\\text{one-way}} = \\frac{1}{2} \\sum_i |w_{i,t} - w_{i,t-1}|',
    moduleId: 'm3',
  },

  // Module 4: Dual Momentum strategy
  {
    id: 'momentum',
    term: 'Momentum',
    category: 'Estrategia',
    shortDef:
      'Anomalía empírica documentada según la cual los activos que han mostrado mejor desempeño relativo durante los últimos 3 a 12 meses tienden a mantener persistencia en el corto y mediano plazo.',
    formula: 'M_t^{(L)} = \\frac{P_t}{P_{t-L}} - 1',
    moduleId: 'm4',
  },
  {
    id: 'dual-momentum',
    term: 'Dual Momentum',
    category: 'Estrategia',
    shortDef:
      'Marco sistemático que combina momentum relativo (seleccionar los activos más fuertes frente a sus pares) con momentum absoluto (exigir que su retorno supere una referencia libre de riesgo antes de invertir).',
    moduleId: 'm4',
  },
  {
    id: 'sma-200',
    term: 'SMA 200 (Media móvil simple de 200 días)',
    category: 'Estrategia',
    shortDef:
      'Promedio aritmético de los últimos 200 precios de cierre hábiles (aproximadamente 10 meses). Se emplea como filtro de tendencia macro para distinguir regímenes alcistas de bajistas.',
    formula: '\\text{SMA}_{200,t} = \\frac{1}{200} \\sum_{i=0}^{199} P_{t-i}',
    moduleId: 'm4',
  },
  {
    id: 'volatilidad-inversa',
    term: 'Ponderación por volatilidad inversa',
    category: 'Estrategia',
    shortDef:
      'Esquema de asignación de pesos que otorga mayor capital a los activos menos volátiles y menor peso a los más turbulentos, buscando equilibrar la contribución de riesgo de cada posición.',
    formula: 'w_i = \\frac{1 / \\sigma_i}{\\sum_{j=1}^{k} 1 / \\sigma_j}',
    moduleId: 'm4',
  },
  {
    id: 'rebalanceo',
    term: 'Rebalanceo',
    category: 'Estrategia',
    shortDef:
      'Proceso periódico (por ejemplo, mensual) mediante el cual se ajustan las posiciones del portafolio para volver a alinear los pesos reales con los pesos objetivo calculados por la estrategia.',
    moduleId: 'm4',
  },
  {
    id: 'buy-and-hold',
    term: 'Buy & Hold (Comprar y mantener)',
    category: 'Estrategia',
    shortDef:
      'Estrategia pasiva de referencia que compra un activo o índice (como SPY) y lo mantiene durante todo el horizonte sin rotar ni salir a efectivo en caídas. Sirve como benchmark natural para verificar si una estrategia activa aporta valor real.',
    moduleId: 'm4',
  },
  {
    id: 'venta-en-corto',
    term: 'Venta en corto (Short Selling)',
    category: 'Ejecución',
    shortDef:
      'Operación que busca beneficiarse de la caída de un activo pidiéndolo prestado al broker para venderlo hoy y recomprarlo más adelante. Implica costos de préstamo y riesgo de pérdidas ilimitadas si el precio sube; la estrategia de este curso no utiliza ventas en corto (es long-only).',
    moduleId: 'm4',
  },
  {
    id: 'apalancamiento',
    term: 'Apalancamiento (Leverage)',
    category: 'Riesgo',
    shortDef:
      'Uso de dinero prestado o derivados para abrir posiciones cuyo tamaño supera el capital propio disponible (por ejemplo, 2x significa exponer $20,000 con $10,000). Multiplica tanto las ganancias como las pérdidas y aumenta el riesgo de liquidación; nuestra estrategia opera sin apalancamiento (1x máximo).',
    moduleId: 'm4',
  },

  // Module 5: Out-of-sample, Walk-Forward & Paper Trading
  {
    id: 'out-of-sample',
    term: 'Out-of-Sample (Fuera de muestra)',
    category: 'Backtesting',
    shortDef:
      'Subconjunto cronológico de datos reservado y nunca utilizado durante la elección de parámetros o reglas. Sirve como prueba honesta de la capacidad de generalización del modelo.',
    moduleId: 'm5',
  },
  {
    id: 'walk-forward',
    term: 'Validación Walk-Forward',
    category: 'Backtesting',
    shortDef:
      'Protocolo de evaluación que desplaza ventanas temporales secuenciales hacia adelante: calibra en una ventana pasada y evalúa inmediatamente en el bloque futuro contiguo sin mirar atrás.',
    moduleId: 'm5',
  },
  {
    id: 'paper-trading',
    term: 'Paper Trading',
    category: 'Ejecución',
    shortDef:
      'Operación simulada en tiempo real con precios de mercado vivos y capital ficticio. Permite validar pipelines de datos, órdenes, conciliación y manejo de errores sin riesgo económico.',
    moduleId: 'm5',
  },
  {
    id: 'idempotencia',
    term: 'Idempotencia',
    category: 'Ejecución',
    shortDef:
      'Propiedad por la cual ejecutar el mismo trabajo o solicitud de rebalanceo múltiples veces produce exactamente el mismo estado final en la cuenta, evitando órdenes duplicadas ante reintentos de red.',
    moduleId: 'm5',
  },
];

export const GLOSSARY_MAP: Record<string, GlossaryEntry> = Object.fromEntries(
  GLOSSARY.map((entry) => [entry.id, entry]),
);
