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
            '**[[term:out-of-sample|Out-of-Sample (OOS)]]**: reservas los últimos años (por ejemplo, 2021–2025) sin tocarlos mientras defines reglas y parámetros en el bloque previo. Se evalúa una sola vez al final como prueba honesta.',
            '**[[term:walk-forward|Walk-Forward]]**: divides la historia en ventanas deslizantes consecutivas (ejemplo: 4 años de calibración / 1 año de prueba). Avanzando paso a paso simulas cómo habría evolucionado la estrategia tomando decisiones reales sin conocer el futuro.',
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
              'Clave única por período (`rebalance-YYYY-MM-SYMBOL`) o verificación de `client_order_id` para que un reintento de cron jamás duplique una orden.',
            ],
            [
              'Flag `DRY_RUN = True`',
              'Por defecto el script solo calcula y registra el diff de órdenes sin invocar `submit_order`. Se desactiva solo tras semanas de verificación.',
            ],
            [
              'Rate limits & Retry Backoff',
              'Ante respuestas HTTP `429` o timeouts transitorios de la API, aplicar backoff exponencial con jitter y máximo de reintentos acotado.',
            ],
            [
              'Secretos fuera del código',
              'Leer `APCA_API_KEY_ID` y `APCA_API_SECRET_KEY` exclusivamente desde variables de entorno o `google.colab.userdata`. Nunca subir claves a Git.',
            ],
            [
              'Reconciliación & Circuit Breaker',
              'Abortar si la diferencia de posición supera un umbral de sanidad o si los datos de mercado tienen más de 3 días de antigüedad.',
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
            'El código lee credenciales únicamente del entorno, valida `paper=True` y usa `client_order_id` determinístico para garantizar idempotencia mensual.',
          code: `import os
from datetime import datetime, timezone
from alpaca.trading.client import TradingClient
from alpaca.trading.requests import MarketOrderRequest
from alpaca.trading.enums import OrderSide, TimeInForce

DRY_RUN = True  # Cambiar a False solo tras validar en simulación

api_key = os.getenv("APCA_API_KEY_ID")
api_secret = os.getenv("APCA_API_SECRET_KEY")

def construir_id_orden(periodo: str, ticker: str, lado: str) -> str:
    # Clave idempotente: evita órdenes duplicadas si el worker se re-ejecuta
    return f"dm-{periodo}-{ticker}-{lado}".lower()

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
            'Tanto el ejemplo como el notebook utilizan `MarketOrderRequest` con `paper=True` y `client_order_id` determinístico para inspeccionar la cuenta, calcular posiciones objetivo y evitar duplicados; para órdenes limitadas en horario regular puedes sustituirla por `LimitOrderRequest` con precio límite explícito.',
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
      prompt: '¿Qué propiedad garantiza la idempotencia mediante `client_order_id` en un worker de rebalanceo mensual?',
      options: [
        'Que la orden siempre se ejecute a un precio más barato que el cierre.',
        'Que si el cron se re-ejecuta tras un timeout de red, el broker no cree órdenes duplicadas para el mismo rebalanceo.',
        'Que no sea necesario usar variables de entorno para las API keys.',
        'Que el backtest tenga cero drawdown histórico.',
      ],
      correctIndex: 1,
      explanation:
        'Un identificador determinístico por período/símbolo/lado evita efectos secundarios duplicados ante reintentos automáticos o ejecuciones accidentales.',
    },
    {
      id: 'm5-q2',
      prompt: '¿Por qué es un error ajustar los parámetros de una estrategia después de inspeccionar repetidamente el período Out-of-Sample?',
      options: [
        'Porque `alpaca-py` bloquea automáticamente la cuenta.',
        'Porque el conjunto Out-of-Sample queda contaminado e incorporado implícitamente al ajuste, perdiendo su valor como prueba independiente.',
        'Porque el DataFrame cambia su índice a UTC.',
        'Porque aumenta el expense ratio de los ETFs.',
      ],
      correctIndex: 1,
      explanation:
        'En el instante en que modificas decisiones mirando el OOS, vuelves a introducir sobreajuste y ya no tienes una estimación honesta de desempeño futuro.',
    },
    {
      id: 'm5-q3',
      prompt: '¿Dónde deben residir las credenciales `APCA_API_KEY_ID` y `APCA_API_SECRET_KEY` en un proyecto compartido en GitHub o Colab?',
      options: [
        'Escritas directamente como constantes string en el archivo principal.',
        'Dentro de un archivo `config.py` subido al repositorio.',
        'Exclusivamente en variables de entorno locales (`.env` ignorado por Git) o en Secrets de Google Colab (`google.colab.userdata`).',
        'En el README para que otros compañeros puedan probar la misma cuenta.',
      ],
      correctIndex: 2,
      explanation:
        'Las claves de API jamás deben versionarse ni compartirse. Usar `.env` excluido en `.gitignore` y Colab Secrets previene exposiciones accidentales.',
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
