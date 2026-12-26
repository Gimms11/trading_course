import type { CourseModule } from '../../types/course';

export const m0Fundamentos: CourseModule = {
  id: 'm0',
  numberLabel: 'Módulo 0',
  shortTitle: 'Fundamentos y pandas',
  title: 'Fundamentos del mercado y transición de FastAPI a pandas',
  subtitle:
    'De cero absoluto en bolsa a entender qué es un ETF, cómo se ejecuta una orden, por qué la volatilidad erosiona el capital y cómo pensar en series vectorizadas.',
  readingMinutes: 14,
  notebook: '00_fundamentos_mercado_y_pandas.ipynb',
  objectives: [
    'Comprender la arquitectura del mercado usando analogías de backend (bolsa, broker y ticker).',
    'Distinguir acciones, bonos y exactamente qué es un ETF mediante la analogía de la canasta y los 6 ETFs del curso.',
    'Interpretar un libro de órdenes básico (bid, ask, spread), órdenes Market vs Limit y barras OHLC.',
    'Cuantificar el interés compuesto y el arrastre por volatilidad (volatility drag).',
    'Reemplazar bucles for de Python por operaciones vectorizadas en pandas (.pct_change, .rolling, .cumprod y .shift(1)).',
  ],
  sections: [
    {
      id: 'm0-s1',
      number: '0.1',
      title: '¿Qué es la bolsa, un broker y un ticker?',
      blocks: [
        {
          type: 'paragraph',
          text: 'Si construyes APIs en FastAPI, ya entiendes la infraestructura esencial del mercado financiero: sistemas que reciben solicitudes autenticadas, validan reglas de estado y emparejan eventos en un registro ordenado. Solo cambian los nombres de dominio.',
        },
        {
          type: 'table',
          caption: 'Mapa mental: infraestructura de backend frente a infraestructura bursátil',
          headers: ['Concepto bursátil', 'Equivalente en backend / FastAPI', 'Función real'],
          rows: [
            [
              '[[term:bolsa|Bolsa (Exchange)]]',
              'Motor de colas / matching engine',
              'Lugar regulado (como NYSE o Nasdaq) que recibe intenciones de compra y venta y empareja las que coinciden en precio.',
            ],
            [
              '[[term:broker|Broker]]',
              'API Gateway autenticado + servicio de custodia',
              'Intermediario autorizado donde abres tu cuenta, depositas dinero y envías órdenes mediante una interfaz web o REST API.',
            ],
            [
              '[[term:ticker|Ticker]]',
              'Clave primaria / ID único de recurso',
              'Código corto que identifica un activo específico en el mercado (ejemplo: `SPY`, `QQQ`, `TLT`).',
            ],
            [
              'Orden enviada',
              'Request `POST /orders` con payload tipado',
              'Instrucción concreta: comprar o vender una cantidad del ticker bajo una condición de precio y vigencia.',
            ],
            [
              'Ejecución (Fill)',
              'Evento confirmado en ledger / transacción',
              'Instante en que la bolsa empareja tu orden con la de otro participante y el activo pasa a ser tuyo.',
            ],
          ],
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Por qué no te conectas directo a la bolsa',
          text: 'Al igual que un cliente frontend no escribe directamente en la base de datos interna de un banco, un inversor minorista no se conecta de forma directa al motor de la bolsa. El [[term:broker]] gestiona tu identidad, cumplimiento regulatorio, verificación de saldo y enrutamiento de órdenes.',
        },
      ],
    },
    {
      id: 'm0-s2',
      number: '0.2',
      title: 'Acciones, bonos y qué es exactamente un ETF',
      blocks: [
        {
          type: 'paragraph',
          text: 'Antes de programar una estrategia, conviene conocer los tres bloques básicos que vamos a combinar:',
        },
        {
          type: 'bullets',
          items: [
            '**[[term:accion|Acción]]** ([[term:renta-variable-fija|renta variable]]): representa una pequeña fracción de propiedad sobre una empresa. Si compras una acción de Apple o Microsoft, te conviertes en socio minoritario: ganas si la empresa vale más o reparte [[term:dividendo|dividendos]], y pierdes si el mercado valora menos sus ganancias futuras.',
            '**[[term:bono|Bono]]** ([[term:renta-variable-fija|renta fija]]): representa un préstamo. Cuando compras un bono del Tesoro de EE. UU., le prestas dinero al gobierno a cambio de un interés fijo periódico y la devolución del capital al vencimiento. Su pago está pactado de antemano, pero su precio de mercado también sube y baja según las tasas de interés.',
            '**[[term:etf|ETF]] (Exchange-Traded Fund)**: es una **canasta prearmada** de decenas, cientos o miles de activos empaquetada dentro de un solo [[term:ticker]]. En lugar de investigar y comprar 500 empresas una por una, compras una sola participación que replica un [[term:indice|índice de referencia]] (por ejemplo, el S&P 500).',
          ],
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Por qué un bono largo (TLT) puede caer como una acción',
          text: 'Que un bono sea de renta fija no significa que su precio nunca baje. Cuando las tasas de interés suben, los bonos antiguos que pagan intereses más bajos se vuelven menos atractivos y su precio cae para igualar el nuevo rendimiento. La sensibilidad del precio ante un cambio en las tasas se llama [[term:duracion|duración]] (medida en años). En ETFs de vencimiento muy largo como `TLT` (20+ años), un alza rápida de tasas de 2 puntos porcentuales puede provocar caídas superiores al 30%: en 2022, `TLT` registró un [[term:drawdown|drawdown]] real de **-34.93%** según nuestro dataset histórico.',
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'Recorrido concreto: comprar 1 participación de SPY frente a elegir 1 acción',
          text: 'Imagina que dispones de $600 para invertir. Si compras una sola acción de una empresa tecnológica individual, **100%** de tu dinero depende del destino de ese negocio: un mal reporte trimestral puede hacerlo caer un 30% en un día. En cambio, si compras **1 participación del ETF `SPY`**, el fondo reparte ese mismo dinero proporcionalmente entre las 500 empresas más grandes de EE. UU. (tecnología, salud, industria, finanzas y consumo). Si una empresa quiebra, pesa una fracción pequeña del total y es reemplazada del índice; tú mantienes exposición diversificada mediante una única orden. Por administrar esa canasta, el emisor cobra un [[term:expense-ratio|expense ratio]] muy bajo (en `SPY`, ilustrativamente cercano a 0.09% anual: menos de $0.90 al año por cada $1,000 invertidos).',
        },
        {
          type: 'table',
          caption: 'Los 6 ETFs que utilizaremos a lo largo de todo el curso (datos de gasto ilustrativos)',
          headers: ['Ticker', 'Qué contiene la canasta', 'Rol en la estrategia', 'Gasto anual aprox.'],
          rows: [
            [
              '`SPY`',
              '500 grandes empresas de EE. UU. (índice S&P 500)',
              'Motor principal de renta variable estadounidense y benchmark.',
              '~0.09%',
            ],
            [
              '`QQQ`',
              '100 principales empresas no financieras del Nasdaq',
              'Exposición concentrada a tecnología e innovación.',
              '~0.20%',
            ],
            [
              '`EFA`',
              'Grandes empresas desarrolladas fuera de EE. UU. (Europa, Japón, etc.)',
              'Diversificación geográfica cuando EE. UU. pierde liderazgo.',
              '~0.32%',
            ],
            [
              '`TLT`',
              'Bonos del Tesoro de EE. UU. con vencimiento 20+ años',
              'Refugio defensivo ante recesiones deflacionarias o caídas bursátiles.',
              '~0.15%',
            ],
            [
              '`GLD`',
              'Oro físico custodiado en bóvedas',
              'Cobertura frente a inflación, incertidumbre monetaria o estrés sistémico.',
              '~0.40%',
            ],
            [
              '`SHY`',
              'Bonos del Tesoro de EE. UU. de corto plazo (1–3 años)',
              'Estacionamiento defensivo (equivalente cercano a efectivo con interés).',
              '~0.15%',
            ],
          ],
        },
        {
          type: 'myth-vs-reality',
          myth: 'Para empezar en trading algorítmico necesito elegir acciones individuales ocultas que nadie conoce y predecir sus reportes trimestrales.',
          reality:
            'La mayoría de las estrategias cuantitativas sólidas para principiantes operan sobre ETFs líquidos y diversificados. Así eliminas gran parte del riesgo específico de empresa, reduces el [[term:survivorship-bias|sesgo de supervivencia]] y obtienes [[term:liquidez]] profunda desde el primer día.',
        },
      ],
    },
    {
      id: 'm0-s3',
      number: '0.3',
      title: 'Cómo se ejecuta una operación: Bid, Ask, órdenes y OHLC',
      blocks: [
        {
          type: 'paragraph',
          text: 'Un ticker no tiene un único precio instantáneo. En todo momento existen dos referencias activas en el [[term:libro-de-ordenes|libro de órdenes]] del mercado:',
        },
        {
          type: 'bullets',
          items: [
            '**Bid (precio de demanda)**: lo máximo que un comprador está dispuesto a pagar ahora mismo. Es el precio que obtienes si vendes de inmediato.',
            '**Ask (precio de oferta)**: lo mínimo que un vendedor acepta cobrar ahora mismo. Es el precio que pagas si compras de inmediato.',
            '**[[term:bid-ask-spread|Bid-Ask Spread]]**: la distancia entre ambos (`Ask - Bid`). Si `SPY` cotiza en `599.98 / 600.00`, el spread es de apenas $0.02 (0.33 [[term:bps]]). En activos con poca [[term:liquidez]], el spread puede ser decenas de veces mayor.',
          ],
        },
        {
          type: 'table',
          caption: 'Instantánea ilustrativa del [[term:libro-de-ordenes|libro de órdenes]] de SPY (spread = $0.02)',
          headers: ['Nivel', 'Bid (Compra)', 'Volumen Bid', 'Ask (Venta)', 'Volumen Ask'],
          rows: [
            ['1 (mejor precio)', '$599.98', '1,200', '$600.00', '950'],
            ['2', '$599.97', '2,400', '$600.01', '1,800'],
            ['3', '$599.96', '3,100', '$600.02', '2,750'],
            ['4', '$599.95', '4,500', '$600.03', '3,900'],
          ],
        },
        {
          type: 'table',
          caption: 'Comparación operativa: órdenes Market vs Limit',
          headers: ['Tipo de orden', 'Qué le pides al broker', 'Ventaja principal', 'Riesgo principal'],
          rows: [
            [
              '[[term:market-order|Market Order]]',
              'Ejecutar ya mismo al mejor Bid/Ask disponible.',
              'Alta certeza de ejecución inmediata.',
              'Precio final incierto en horarios volátiles o ETFs ilíquidos.',
            ],
            [
              '[[term:limit-order|Limit Order]]',
              'Ejecutar solo si el precio es igual o mejor al límite indicado.',
              'Control estricto sobre el precio máximo de compra o mínimo de venta.',
              'Puede quedar sin ejecutarse si el mercado se aleja de tu precio.',
            ],
          ],
        },
        {
          type: 'paragraph',
          text: 'Las bolsas estadounidenses de acciones y ETFs operan en horario regular de **09:30 a 16:00 hora del Este (ET)**, de lunes a viernes (excepto feriados). Al cerrar cada sesión o intervalo, los proveedores de datos resumen la actividad en una barra [[term:ohlc|OHLC]]: **Open** (primer precio), **High** (máximo), **Low** (mínimo) y **Close** (último precio), casi siempre acompañada del volumen total negociado.',
        },
        {
          type: 'callout',
          variant: 'warning',
          title: 'Por qué el precio de cierre importa tanto en código',
          text: 'Si tu script lee el `Close` de las 16:00 ET para decidir una compra, **ya no puedes comprar a ese mismo `Close`** porque la sesión terminó. Esa regla temporal es el origen de uno de los errores más peligrosos en backtesting, que resolveremos con `.shift(1)`.',
        },
      ],
    },
    {
      id: 'm0-s4',
      number: '0.4',
      title: 'Interés compuesto y por qué perder duele más que ganar',
      blocks: [
        {
          type: 'paragraph',
          text: 'El [[term:interes-compuesto|interés compuesto]] multiplica el capital sobre el saldo actualizado de cada período, no solo sobre el depósito inicial. Si inviertes $10,000 a una tasa constante de 8% anual durante 15 años, el resultado no es lineal:',
        },
        {
          type: 'formula',
          latex: 'C_T = C_0 \\cdot (1 + r)^T = 10{,}000 \\cdot (1.08)^{15} \\approx 31{,}722',
          label: 'Crecimiento compuesto constante',
          explanation:
            'Más del doble del capital final proviene de ganancias generadas sobre ganancias previas.',
        },
        {
          type: 'paragraph',
          text: 'Sin embargo, el mercado real nunca entrega una tasa constante. La asimetría porcentual provoca un efecto contra-intuitivo: **una pérdida de 50% no se recupera con una ganancia de 50%**, sino que exige **+100%**. Antes de ver la fórmula, llama **σ** (sigma) a la **desviación típica anual** de los retornos: cuánto suelen alejarse los resultados anuales respecto a su promedio **μ** (mu). Cuando una [[term:curva-de-capital|curva de capital]] oscila violentamente entre años muy buenos y años muy malos (σ alta), sufre [[term:volatility-drag|volatility drag]]:',
        },
        {
          type: 'formula',
          latex: 'g \\approx \\mu - \\frac{\\sigma^2}{2}',
          label: 'Aproximación entre retorno geométrico (g) y aritmético (μ)',
          explanation:
            'Dos carteras con el mismo promedio aritmético μ = 8% generan resultados muy distintos: si una tiene volatilidad (desviación típica anual) σ = 25%, su arrastre es aproximadamente 0.25² / 2 = 3.125% anual.',
        },
        {
          type: 'myth-vs-reality',
          myth: 'Si un año gano +30% y el siguiente pierdo -30%, quedé empatado en 0%.',
          reality:
            'Partiendo de $10,000, un +30% te lleva a $13,000. Un posterior -30% se calcula sobre $13,000 y te deja en $9,100: una pérdida neta de **-9%**. Por eso controlar la volatilidad y las caídas es tan importante como buscar retorno.',
        },
      ],
    },
    {
      id: 'm0-s5',
      number: '0.5',
      title: 'De FastAPI a Python cuantitativo: vectorización y .shift(1)',
      blocks: [
        {
          type: 'paragraph',
          text: 'En un backend web es habitual recorrer listas de diccionarios con un bucle `for` o comprensiones de Python. En análisis de series temporales financieras con miles de filas y decenas de activos, ese enfoque es lento y propenso a errores de índice. En su lugar usamos un [[term:dataframe|DataFrame]] de `pandas` con índice de fechas y [[term:vectorizacion|vectorización]] sobre NumPy.',
        },
        {
          type: 'bullets',
          items: [
            '**`.pct_change()`**: calcula en una línea la variación porcentual respecto a la fila anterior (`(P_t / P_{t-1}) - 1`).',
            '**`.rolling(n).mean()`**: calcula una media móvil en una ventana deslizante de `n` períodos (equivalente a una window function SQL `OVER (ORDER BY date ROWS ...)`).',
            '**`.cumprod()`**: acumula el producto de `(1 + r_t)` para reconstruir la [[term:curva-de-capital|curva de capital]] (equity curve) a partir de retornos diarios o mensuales.',
            '**`.shift(1)`**: desplaza una serie una fila hacia adelante en el tiempo. **Es la regla de oro anti-futuro**: garantiza que una señal conocida al cierre de `t` recién se aplique al retorno del día `t + 1`.',
          ],
        },
        {
          type: 'colab',
          title: 'Primitivas vectorizadas en pandas y regla anti-futuro .shift(1)',
          notebook: '00_fundamentos_mercado_y_pandas.ipynb',
          formula: 'r_t = \\frac{P_t}{P_{t-1}} - 1, \\quad r_{\\text{estrategia}, t} = \\text{pos}_{t-1} \\cdot r_t',
          theory:
            'Al usar `.shift(1)` sobre la columna de posición (`signal`), evitamos accidentalmente evaluar la decisión de hoy usando el mismo retorno de hoy.',
          code: `import pandas as pd

# Serie ilustrativa de cierres diarios (similar a una respuesta JSON tabulada)
precios = pd.Series(
    [100.0, 102.0, 99.0, 103.0, 105.0, 104.0],
    index=pd.date_range("2025-01-02", periods=6, freq="B"),
    name="SPY",
)

df = precios.to_frame()

# 1) Retorno simple diario vectorizado (sin bucles for)
df["retorno"] = df["SPY"].pct_change()

# 2) Media móvil de 3 sesiones (window function)
df["sma_3"] = df["SPY"].rolling(window=3).mean()

# 3) Señal binaria observable recién al cierre de t
df["senal_cierre"] = (df["SPY"] > df["sma_3"]).astype(int)

# 4) REGLA DE ORO: la señal del cierre t recién opera en t+1
df["posicion_valida"] = df["senal_cierre"].shift(1).fillna(0)

# 5) Retorno real de la estrategia y curva de capital base $10,000
df["ret_estrategia"] = df["posicion_valida"] * df["retorno"].fillna(0)
df["capital"] = 10_000 * (1 + df["ret_estrategia"]).cumprod()

print(df.round(4))`,
          caption:
            'Observa que el primer día con `senal_cierre = 1` todavía tiene `posicion_valida = 0` al no existir ejecución instantánea al cierre.',
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'Por qué .shift(1) se siente raro al principio',
          text: 'En un endpoint REST, recibes un JSON y respondes al instante. En series diarias de bolsa, tu tabla agrupa todo el día en una sola fila: el dato `Close` de la fila `t` ocurre al final del día, y el retorno `r_t` mide cuánto se movió el precio durante ese mismo día `t`. Si multiplicas `senal[t] * retorno[t]`, estás simulando que supiste el cierre antes de que el día empezara.',
        },
      ],
    },
  ],
  lab: {
    id: 'm0-compound-pandas',
    eyebrow: 'Laboratorio interactivo 0',
    title: 'Visualizador de interés compuesto y volatility drag',
    description:
      'Compara una trayectoria constante frente a una serie alternada con la misma media aritmética para comprobar cómo la [[term:volatilidad]] reduce el capital final compuesto.',
  },
  quiz: [
    {
      id: 'm0-q1',
      prompt:
        'Un portafolio de $10,000 gana +30% el primer año y pierde -30% el segundo año. ¿Cuál es el saldo final real y qué fenómeno explica por qué no vuelve a $10,000?',
      options: [
        '$10,000 exactos, porque +30% y -30% tienen promedio aritmético 0% y siempre se cancelan.',
        '$9,100 (-9% neto), debido al volatility drag causado por la asimetría porcentual entre subidas y bajadas.',
        '$9,700 (-3% neto), descontando únicamente el expense ratio aproximado de un ETF.',
        '$10,900 (+9% neto), porque el interés compuesto amplifica el primer año positivo.',
      ],
      correctIndex: 1,
      explanation:
        'Tras ganar +30%, el capital sube a $13,000. El -30% del segundo año se aplica sobre $13,000 (-$3,900), dejando $9,100: una pérdida neta de -9%. Esa brecha entre el promedio simple (0%) y el resultado compuesto real es el arrastre por volatilidad.',
    },
    {
      id: 'm0-q2',
      prompt:
        'Si un ETF cotiza con Bid = $100.00 y Ask = $100.20, ¿qué sucede si envías una orden de mercado (Market Order) de compra?',
      options: [
        'Se ejecuta a $100.00 porque siempre prevalece el precio más bajo del libro.',
        'Queda pendiente hasta que el Ask baje exactamente a $100.00.',
        'Se ejecuta de inmediato al mejor Ask disponible (alrededor de $100.20), asumiendo implícitamente el spread de $0.20.',
        'El broker fija el precio promedio del día anterior.',
      ],
      correctIndex: 2,
      explanation:
        'Una orden Market prioriza ejecución inmediata: al comprar cruza contra el Ask más bajo ($100.20) y al vender cruza contra el Bid más alto ($100.00), pagando el spread como fricción implícita.',
    },
    {
      id: 'm0-q3',
      prompt:
        'Un compañero te envía este fragmento de pandas para probar una estrategia diaria: `ret = df["SPY"].pct_change(); sig = (df["SPY"] > df["SPY"].rolling(50).mean()).astype(int); strat_ret = sig * ret`. ¿Qué bug grave contiene?',
      options: [
        'Falta convertir `SPY` a retornos logarítmicos antes de usar `rolling(50)`.',
        'Falta `.shift(1)` en `sig` antes de multiplicarla por `ret`, por lo que usa el cierre de hoy para decidir la ganancia del mismo día.',
        'Falta aplicar `.bfill()` a `ret` para evitar perder los primeros 50 días.',
        'En pandas no se pueden multiplicar columnas de tipo `int` y `float`.',
      ],
      correctIndex: 1,
      explanation:
        'La señal `sig` se calcula con el precio de cierre del día `t`, que recién se conoce al terminar la sesión. Al multiplicarla directamente por `ret` del día `t` sin `.shift(1)`, el script comete look-ahead bias.',
    },
  ],
  sources: [
    {
      title: 'Exchange-Traded Funds (ETFs) & Mutual Funds',
      author: 'U.S. SEC — Investor.gov',
      url: 'https://www.investor.gov/introduction-investing/investing-basics/investment-products/mutual-funds-and-exchange-traded-1',
      note: 'Guía oficial básica sobre qué es un ETF, comisiones y riesgos de mercado.',
    },
    {
      title: 'Types of Orders: Market vs. Limit',
      author: 'U.S. SEC — Investor.gov',
      url: 'https://www.investor.gov/introduction-investing/investing-basics/how-stock-markets-work/types-orders',
      note: 'Explicación oficial sobre cómo funcionan órdenes de mercado y limitadas.',
    },
    {
      title: 'Python Programming for Economics and Finance (pandas & NumPy)',
      author: 'QuantEcon',
      url: 'https://python.quantecon.org/',
      note: 'Referencia rigurosa sobre vectorización, NumPy y manejo de series temporales en pandas.',
    },
    {
      title: '18.S096 Topics in Mathematics with Applications in Finance',
      author: 'MIT OpenCourseWare',
      url: 'https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/',
      note: 'Material universitario sobre interés compuesto, probabilidad y series financieras.',
    },
  ],
};
