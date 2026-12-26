# Fuentes de datos históricos locales (`notebooks/data/`)

Este directorio contiene instantáneas históricas reales versionadas como respaldo reproducible para los cuadernos de Google Colab cuando `yfinance` sufre límites de tasa (HTTP 429) o indisponibilidad temporal.

**Fecha de descarga y corte:** `2026-12-25` (ventana cubierta: `2005-01-03` a `2025-12-31`).

## Archivos incluidos

| Archivo | Columnas | Filas | Cobertura | Origen real |
| :--- | :--- | ---: | :--- | :--- |
| `etf_daily_adjusted_2005_2025.csv` | `Date,SPY,QQQ,EFA,TLT,GLD,SHY` | `5,283` | `2005-01-03` – `2025-12-31` | Yahoo Finance v8 Chart API (`adjclose`, dividendos y splits ajustados) |
| `etf_close_vs_adj_2005_2025.csv` | `Date,SPY_Close,SPY_AdjClose,TLT_Close,TLT_AdjClose,SHY_Close,SHY_AdjClose` | `5,283` | `2005-01-03` – `2025-12-31` | Yahoo Finance v8 Chart API (`close` sin ajustar vs. `adjclose`) |
| `fred_dtb3_dgs20_2005_2025.csv` | `Date,DTB3,DGS20` | `5,253` | `2005-01-03` – `2025-12-31` | Federal Reserve Bank of St. Louis (FRED): `DTB3` (T-Bill 3 meses, %) y `DGS20` (Tesoro 20 años, %) |

## Puntos de verificación empírica

- **Calendario común alineado:** intersección exacta de sesiones hábiles sin valores `NaN` en `etf_daily_adjusted_2005_2025.csv`.
- **Crisis financiera de 2008 (`SPY`, 2007-10 a 2009-06):** Maximum Drawdown real ≈ `-55.19%`.
- **Shock de tasas e inflación de 2022 (`TLT`, año calendario 2022):** Maximum Drawdown real ≈ `-34.93%`.
- **Efecto de dividendos acumulados (`2005-01-03`):** `TLT Close = 88.74` vs. `AdjClose = 43.0101`; `SPY Close = 120.30` vs. `AdjClose = 80.7104`.

## Uso y aviso educativo

- Los cuadernos `01`–`05` intentan primero descargar datos en vivo con `yfinance`; si la consulta falla o devuelve vacía, cargan automáticamente estos archivos locales (o desde `raw.githubusercontent.com` en Colab).
- Todo dato se incluye únicamente con fines educativos y de reproducibilidad; **no constituye asesoría financiera ni redistribución comercial**.
