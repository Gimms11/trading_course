import type { CourseModule } from '../../types/course';

export const m5PaperTrading: CourseModule = {
  id: 'm5',
  numberLabel: 'Módulo 5',
  shortTitle: 'Validación y Paper Trading',
  title: 'Validación fuera de muestra y arquitectura de Paper Trading',
  subtitle:
    'Out-of-Sample, Walk-Forward, disciplina señal-al-cierre / orden-en-apertura e implementación de un worker idempotente con alpaca-py.',
  readingMinutes: 14,
  notebook: '05_ejecucion_alpaca.ipynb',
  objectives: [
    'Separar correctamente datos de investigación (in-sample) de validación honesta (out-of-sample y walk-forward).',
    'Aplicar la disciplina operativa señal-al-cierre / ejecución-en-apertura.',
    'Diseñar un worker mensual idempotente con logging, reintentos y manejo de rate limits usando el criterio de un desarrollador FastAPI.',
    'Configurar de forma segura `alpaca-py` en modo `paper=True`, `DRY_RUN=True` y credenciales exclusivamente en variables de entorno o Colab Secrets.',
  ],
  sections: [
    {
      id: 'm5-s1',
      number: '5.1',
      title: 'Validación Out-of-Sample y Walk-Forward',
      blocks: [
        {
          type: 'paragraph',
          text: 'Un backtest sobre todo el historial disponible es equivalente a entrenar y evaluar un modelo de machine learning sobre el mismo conjunto de datos. Para comprobar si la estrategia generaliza, dividimos estrictamente la línea de tiempo:',
        },
        {
          type: 'bullets',
          items: [
            '**[[term:out-of-sample|Out-of-Sample (OOS)]]**: en `05_ejecucion_alpaca.ipynb` dividimos el historial real en bloque de investigación (`2006–2019`) y prueba fuera de muestra (`2020–2025`, incluyendo COVID 2020 y shock de tasas 2022) sin tocar parámetros después de ver el resultado.',
            '**[[term:walk-forward|Walk-Forward]]**: el mismo cuaderno ejecuta ventanas deslizantes consecutivas de **4 años In-Sample / 1 año Out-of-Sample (`4a IS / 1a OOS`)** para simular cómo se comporta la estrategia avanzando año a año sin conocer el futuro.',
          ],
        },
        {
          type: 'callout',
          variant: 'warning',
          title: 'Si cambias reglas tras ver el OOS, ya dejó de ser OOS',
          text: 'Cada vez que modificas un parámetro porque el período fuera de muestra "se vio feo", estás fugando información del futuro hacia el diseño. Documenta tus experimentos en un registro (como un changelog de arquitectura) antes de re-evaluar.',
        },
      ],
    },
    {
      id: 'm5-s2',
      number: '5.2',
      title: 'Disciplina operativa: señal al cierre, ejecución en apertura',
      blocks: [
        {
          type: 'paragraph',
          text: 'En un sistema real de baja frecuencia (rebalanceo mensual), la secuencia temporal debe respetar el reloj del mercado estadounidense (ET):',
        },
        {
          type: 'bullets',
          ordered: true,
          items: [
            '**Día hábil final del mes (tras las 16:15 ET)**: una vez consolidado el cierre oficial del día, tu job descarga las series ajustadas, valida frescura (que no falten barras) y calcula los pesos objetivo.',
            '**Generación del plan de órdenes (Dry-Run)**: comparas los pesos objetivo con las posiciones actuales en el broker, calculas las órdenes netas de venta/compra y guardas el plan en logs estructurados (JSON).',
            '**Primer día hábil del mes siguiente (09:45–10:15 ET)**: una vez estabilizado el [[term:bid-ask-spread|spread]] de apertura, ejecutas primero las ventas (para liberar efectivo) y luego las compras, preferentemente con órdenes [[term:limit-order|Limit]] cercanas al precio medio.',
          ],
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Liquidación T+1 en EE. UU. (SEC, mayo de 2024)',
          text: 'Desde el 28 de mayo de 2024, las acciones y ETFs estadounidenses liquidan bajo ciclo **T+1** (un día hábil después de la ejecución, en lugar de T+2). En cuentas de efectivo sin margen, vender un ETF el primer día hábil libera poder de compra liquidado recién al siguiente día hábil (`T+1`); respeta el orden **ventas primero, compras después** y verifica el efectivo disponible antes de enviar órdenes de compra para evitar rechazos o infracciones de buena fe (good-faith violation).',
        },
      ],
    },
    {
      id: 'm5-s3',
      number: '5.3',
      title: 'Arquitectura idempotente para un desarrollador FastAPI',
      blocks: [
        {
          type: 'paragraph',
          text: 'Aquí tu experiencia en backend es una ventaja enorme. Un script de trading no deja de ser un **worker programado que llama a una API externa con efectos financieros**. Por tanto, exige las mismas garantías de producción:',
        },
        {
          type: 'table',
          caption: 'Principios de ingeniería aplicados al worker de rebalanceo mensual',
          headers: ['Principio backend', 'Cómo se aplica en trading algorítmico'],
          rows: [
            [
              '[[term:idempotencia|Idempotencia]]',
              'Un `client_order_id` determinístico (`dm-YYYY-MM-ticker-lado`) que se consulta antes de enviar, para que un reintento de cron jamás duplique una orden. Si la orden previa se canceló, expiró o fue rechazada, el cuaderno envía lo que falta con un sufijo (`-r2`, `-r3`).',
            ],
            [
              'Flag `DRY_RUN = True`',
              'Por defecto el script solo calcula y registra el diff de órdenes sin invocar `submit_order`. Se desactiva solo tras semanas de verificación.',
            ],
            [
              'Rate limits & Retry Backoff',
              'Ante respuestas HTTP `429`, errores `5xx` o fallos de red, esperar con backoff exponencial y un máximo de 3 intentos. Tras un envío fallido, primero se consulta la orden y solo se reenvía si el broker responde `404`.',
            ],
            [
              'Secretos fuera del código',
              'Leer `APCA_API_KEY_ID` y `APCA_API_SECRET_KEY` exclusivamente desde variables de entorno o `google.colab.userdata`. Nunca subir claves a Git.',
            ],
            [
              'Reconciliación & Circuit Breaker',
              'El plan parte de las posiciones reales de la cuenta. El worker se detiene si los datos tienen > 5 días naturales de antigüedad, si una venta no se completa o tras tres órdenes sin completar para el mismo ticker y lado. Un límite máximo por posición es una extensión que debes definir tú.',
            ],
          ],
        },
      ],
    },
    {
      id: 'm5-s4',
      number: '5.4',
      title: 'Integración segura con Alpaca Paper Trading (alpaca-py)',
      blocks: [
        {
          type: 'paragraph',
          text: '[[term:paper-trading|Paper Trading]] te permite ejecutar el flujo completo contra cotizaciones reales de mercado usando dinero ficticio. La librería oficial `alpaca-py` separa claramente el entorno de pruebas mediante `paper=True`.',
        },
        {
          type: 'colab',
          title: 'Cliente idempotente de Paper Trading con DRY_RUN activo',
          notebook: '05_ejecucion_alpaca.ipynb',
          theory:
            'El código lee credenciales únicamente del entorno, valida `paper=True` y consulta cada `client_order_id` determinístico antes de enviar para garantizar idempotencia mensual.',
          code: `import os
from datetime import datetime, timezone
from alpaca.common.exceptions import APIError
from alpaca.trading.client import TradingClient
from alpaca.trading.requests import MarketOrderRequest
from alpaca.trading.enums import OrderSide, TimeInForce

DRY_RUN = True  # Cambiar a False solo tras validar en simulación

api_key = os.getenv("APCA_API_KEY_ID")
api_secret = os.getenv("APCA_API_SECRET_KEY")

def construir_id_orden(periodo: str, ticker: str, lado: str) -> str:
    # Clave idempotente: evita órdenes duplicadas si el worker se re-ejecuta
    return f"dm-{periodo}-{ticker}-{lado}".lower()

def buscar_orden(client: TradingClient, cid: str):
    try:
        return client.get_order_by_client_id(cid)
    except APIError as exc:
        if exc.status_code == 404:  # Solo un 404 confirma que la orden no existe
            return None
        raise

def ejecutar_plan_ordenes(plan: list[dict], periodo: str) -> None:
    if DRY_RUN:
        for item in plan:
            cid = construir_id_orden(periodo, item["ticker"], item["lado"])
            print(f"[DRY_RUN] {cid} | qty={item['qty']} | side={item['lado']}")
        return

    if not api_key or not api_secret:
        raise RuntimeError("Faltan APCA_API_KEY_ID / APCA_API_SECRET_KEY en el entorno.")

    client = TradingClient(api_key, api_secret, paper=True)
    for item in plan:
        cid = construir_id_orden(periodo, item["ticker"], item["lado"])
        if buscar_orden(client, cid) is not None:
            print(f"[OMITIDA] {cid} ya existe")
            continue
        req = MarketOrderRequest(
            symbol=item["ticker"],
            qty=item["qty"],
            side=OrderSide.BUY if item["lado"] == "buy" else OrderSide.SELL,
            time_in_force=TimeInForce.DAY,
            client_order_id=cid,
        )
        client.submit_order(order_data=req)
        print(f"[PAPER SENT] {cid} @ {datetime.now(timezone.utc).isoformat()}")`,
          caption:
            'Tanto el ejemplo como el notebook utilizan `MarketOrderRequest` con `paper=True` y `client_order_id` determinístico para inspeccionar la cuenta, calcular posiciones objetivo y evitar duplicados. Este ejemplo es la versión mínima: el cuaderno `05_ejecucion_alpaca.ipynb` añade reintentos, espera del llenado de ventas y reemplazo de órdenes canceladas. También incluye un helper opcional con `LimitOrderRequest` que aplica un collar alrededor del precio medio (`midpoint`) del Bid/Ask para acotar el slippage en horario regular.',
        },
        {
          type: 'myth-vs-reality',
          myth: 'Como el backtest dio positivo, puedo desplegar en cuenta real la misma semana que termino el script.',
          reality:
            'Incluso las estrategias cuantitativas simples pasan al menos **3 a 6 meses** en [[term:paper-trading|Paper Trading]] para verificar reconciliación de dividendos, cierres anticipados, caídas de API y ejecución real sin sorpresas.',
        },
      ],
    },
  ],
  lab: {
    id: 'm5-preflight-checklist',
    eyebrow: 'Laboratorio interactivo 5',
    title: 'Checklist de Pre-Vuelo',
    description:
      'Verifica cada control técnico, estadístico y de seguridad antes de activar tu worker de [[term:paper-trading|Paper Trading]]. Tu progreso se guarda en `localStorage`.',
  },
  quiz: [
    {
      id: 'm5-q1',
      prompt:
        'Tu worker mensual genera el `client_order_id` usando `datetime.now().strftime("%Y-%m")`. La señal se calcula el 31 de enero a las 16:30 ET, pero un reintento del cron ocurre el 1 de febrero a las 09:45 ET tras un timeout. ¿Qué falla grave sucede?',
      options: [
        'Ninguna, porque Alpaca detecta automáticamente que ambos días son consecutivos.',
        'La clave cambia de `2025-01` a `2025-02`, rompiendo la idempotencia y pudiendo enviar órdenes duplicadas para el mismo rebalanceo.',
        'El SDK `alpaca-py` cambia automáticamente de `paper=True` a cuenta real.',
        'El script borra el historial de precios ajustados.',
      ],
      correctIndex: 1,
      explanation:
        'La clave idempotente debe derivarse de la **fecha de la señal** (por ejemplo, el cierre mensual `2025-01-31`), nunca del reloj actual de ejecución (`datetime.now()`), para que los reintentos que cruzan la medianoche o el cambio de mes compartan exactamente el mismo identificador.',
    },
    {
      id: 'm5-q2',
      prompt:
        'En una cuenta de efectivo sin margen (con liquidación estadounidense T+1), deseas vender $5,000 de `SPY` y comprar $5,000 de `GLD`. ¿Por qué debes ejecutar y confirmar primero las ventas antes de enviar las órdenes de compra?',
      options: [
        'Porque `GLD` solo abre una hora después que `SPY`.',
        'Para liberar el poder de compra real y evitar que las órdenes de compra sean rechazadas por fondos insuficientes o generen una infracción por operar con efectivo no liquidado.',
        'Porque las órdenes de venta no tienen bid-ask spread.',
        'Porque `LimitOrderRequest` no funciona para compras.',
      ],
      correctIndex: 1,
      explanation:
        'Sin margen, primero necesitas liberar efectivo con las ventas y confirmar su ejecución (y considerar el ciclo T+1 si operas con efectivo liquidado) antes de comprometer ese mismo capital en nuevas compras.',
    },
    {
      id: 'm5-q3',
      prompt:
        'Tu backtest muestra un Sharpe de **1.6** en In-Sample (`2006–2019`), pero al ejecutar por primera vez el bloque Out-of-Sample reservado (`2020–2025`) el Sharpe se desploma a **-0.1**. ¿Cuál es el diagnóstico más probable y la acción correcta?',
      options: [
        'Faltan más filtros de `SMA` y indicadores hasta que el bloque `2020–2025` vuelva a ser positivo.',
        'Diagnóstico probable de overfitting o cambio estructural no soportado por la regla; no debes re-optimizar sobre el OOS, sino revisar hipótesis, costos y robustez desde cero y considerar un nuevo período de validación.',
        'Desactivar `DRY_RUN=True` de inmediato para compensar la diferencia en tiempo real.',
        'Cambiar `paper=True` a `paper=False` para obtener mejor liquidez.',
      ],
      correctIndex: 1,
      explanation:
        'Una caída tan brusca entre In-Sample (1.6) y Out-of-Sample (-0.1) es la señal clásica de que el modelo memorizó ruido del pasado. Ajustar parámetros mirando el OOS contaminaría la prueba; corresponde replantear la hipótesis y validar con datos nuevos o Paper Trading.',
    },
  ],
  sources: [
    {
      title: 'Alpaca Trading API & alpaca-py SDK Documentation',
      author: 'Alpaca Markets',
      url: 'https://docs.alpaca.markets/',
      note: 'Documentación oficial sobre endpoints de Paper Trading, client_order_id y rate limits.',
    },
    {
      title: 'Walk-Forward Optimization & Out-of-Sample Testing',
      author: 'QuantConnect',
      url: 'https://www.quantconnect.com/docs/v2/',
      note: 'Metodología de validación fuera de muestra y despliegue de algoritmos en vivo.',
    },
    {
      title: 'Robustness Testing for Quantitative Strategies',
      author: 'Robot Wealth',
      url: 'https://robotwealth.com/',
      note: 'Guía práctica sobre disciplina experimental, paper trading y expectativas realistas.',
    },
    {
      title: 'Machine Learning for Algorithmic Trading — Workflow & Deployment',
      author: 'Stefan Jansen',
      url: 'https://github.com/stefan-jansen/machine-learning-for-trading',
      note: 'Buenas prácticas de arquitectura reproducible desde investigación hasta ejecución.',
    },
  ],
};
