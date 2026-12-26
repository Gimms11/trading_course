"""Run every course notebook offline and check that its micro-challenge accepts the
published solution and rejects typical mistakes.

Usage (from the repository root): python -m pytest notebooks/tests
"""

import contextlib
import functools
import io
import json
import os
import re
import socket
import sys
import types
from pathlib import Path

os.environ["MPLBACKEND"] = "Agg"

import matplotlib.pyplot as plt
import pandas as pd
import pytest

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "notebooks" / "data"
ALL = ["00", "01", "02", "03", "04", "05"]
VERIFY_OFF = "EJECUTAR_VERIFICACION = False"
VERIFY_ON = "EJECUTAR_VERIFICACION = True"


def _offline_download(*_args, **_kwargs):
    raise RuntimeError("HTTP 429 (simulated)")


def _live_download(tickers, start=None, end=None, period=None, auto_adjust=True, **_kwargs):
    """Mimic yfinance: data keeps growing past 2025 and `end` is exclusive."""
    if auto_adjust:
        df = pd.read_csv(DATA / "etf_daily_adjusted_2005_2025.csv", parse_dates=["Date"], index_col="Date")
        df.columns = pd.MultiIndex.from_product([["Close"], df.columns])
    else:
        df = pd.read_csv(DATA / "etf_close_vs_adj_2005_2025.csv", parse_dates=["Date"], index_col="Date")
        fields = {"Close": "Close", "AdjClose": "Adj Close"}
        df.columns = pd.MultiIndex.from_tuples(
            [(fields[c.split("_")[1]], c.split("_")[0]) for c in df.columns]
        )
    future = pd.bdate_range("2026-01-02", "2026-12-24")
    df = pd.concat([df, pd.DataFrame([df.iloc[-1].values] * len(future), index=future, columns=df.columns)])
    if period == "2y":
        start = df.index[-1] - pd.DateOffset(years=2)
    if start is not None:
        df = df[df.index >= pd.Timestamp(start)]
    if end is not None:
        df = df[df.index < pd.Timestamp(end)]
    return df.loc[:, df.columns.get_level_values(1).isin(list(tickers))]


@contextlib.contextmanager
def _sandbox(download):
    """Fake yfinance, block the network, hide Alpaca credentials and run from the root."""
    def no_network(*_args, **_kwargs):
        raise OSError("network disabled in notebook tests")

    with pytest.MonkeyPatch.context() as mp:
        mp.setitem(sys.modules, "yfinance", types.SimpleNamespace(download=download))
        mp.setattr(socket.socket, "connect", no_network)
        mp.setattr(socket, "getaddrinfo", no_network)
        for name in ("APCA_API_KEY_ID", "APCA_API_SECRET_KEY", "QUANT_ETF_GITHUB_REPO"):
            mp.delenv(name, raising=False)
        mp.chdir(ROOT)
        with contextlib.redirect_stdout(io.StringIO()):
            yield


def _cells(number):
    path = next((ROOT / "notebooks").glob(f"{number}_*.ipynb"))
    notebook = json.loads(path.read_text(encoding="utf-8"))
    return {c["id"]: (c["cell_type"], "".join(c["source"])) for c in notebook["cells"]}


@functools.lru_cache(maxsize=None)
def run_notebook(number, live=False):
    namespace = {"__name__": "notebook", "display": lambda *_: None}
    with _sandbox(_live_download if live else _offline_download):
        for cell_id, (kind, source) in _cells(number).items():
            if kind != "code":
                continue
            source = "\n".join(line for line in source.split("\n") if not line.startswith("!"))
            exec(compile(source, cell_id, "exec"), namespace)
            plt.close("all")
    return namespace


def published_solution(number):
    _, markdown = _cells(number)[f"m{int(number)}-md-sol"]
    return re.search(r"```python\n(.*?)```", markdown, re.S).group(1)


def check_challenge(number, answer=None):
    """Run the challenge cell with verification on, replacing the stub with `answer`."""
    source = next(s for k, s in _cells(number).values() if k == "code" and VERIFY_OFF in s)
    stub, verification = source.split(VERIFY_OFF, 1)
    namespace = dict(run_notebook(number))
    with _sandbox(_offline_download):
        exec(compile(stub, f"{number}-stub", "exec"), namespace)
        if answer is not None:
            exec(compile(answer, f"{number}-answer", "exec"), namespace)
        exec(compile(VERIFY_ON + verification, f"{number}-verify", "exec"), namespace)
    plt.close("all")


@pytest.mark.parametrize("number", ALL)
def test_notebook_runs_offline(number):
    run_notebook(number)


@pytest.mark.parametrize("number", ALL)
def test_published_solution_passes(number):
    check_challenge(number, published_solution(number))


@pytest.mark.parametrize("number", ALL)
def test_unsolved_stub_fails(number):
    with pytest.raises((AssertionError, NotImplementedError)):
        check_challenge(number)


OFFICIAL_RULE = """
def backtest_filtro_primero(p, lookback_meses=6, top_n=2, usar_sma200=True, costo_bps=5.0):
    return backtest_dual_momentum(p, lookback_meses, top_n, 60, usar_sma200, True, costo_bps)
"""

# (notebook, mistake, text in the published solution, wrong replacement)
MISTAKES = [
    ("00", "missing shift", ".shift(1)", ""),
    ("00", "double shift", ".shift(1)", ".shift(2)"),
    ("03", "missing shift", ".shift(1)", ""),
    ("03", "return without shift", "posicion_valida * r", "senal_cierre * r"),
    ("03", "inverted sign", "z < -umbral", "z > umbral"),
    ("03", "global z-score", "p.rolling(ventana).mean()", "p.mean()"),
    ("05", "sends on any error", "if not es_no_encontrada(exc):", "if False:"),
    ("05", "skips on any error", "                raise\n", "                continue\n"),
    ("05", "side ignored", '"side": o["lado"]', '"side": "buy"'),
    ("05", "quantity ignored", '"qty": o["qty"]', '"qty": 1.0'),
    ("04", "missing shift", "pesos_senal.shift(1).fillna(0.0)", "pesos_senal"),
    ("04", "costs ignored", "- leg_turnover * (costo_bps / 10_000.0)", ""),
    ("04", "one-way turnover charged", "- leg_turnover * (", "- 0.5 * leg_turnover * ("),
    ("04", "SMA filter ignored", "if pasa_abs and pasa_sma", "if pasa_abs"),
    ("04", "momentum filter ignored", "if pasa_abs and pasa_sma", "if pasa_sma"),
]


@pytest.mark.parametrize("number,mistake,right,wrong", MISTAKES, ids=[f"{m[0]}-{m[1]}" for m in MISTAKES])
def test_typical_mistake_fails(number, mistake, right, wrong):
    solution = published_solution(number)
    assert right in solution, f"Update the '{mistake}' case: the published solution changed."
    with pytest.raises(AssertionError):
        check_challenge(number, solution.replace(right, wrong))


def test_m4_rejects_official_rule_copied():
    with pytest.raises(AssertionError):
        check_challenge("04", OFFICIAL_RULE)


ALL_ZEROS = """
def estrategia_zscore_causal(p, ventana=60, umbral=1.0):
    return pd.DataFrame({"posicion_valida": 0.0, "ret_estrategia": 0.0}, index=p.index)
"""


def test_m3_rejects_constant_zeros():
    with pytest.raises(AssertionError):
        check_challenge("03", ALL_ZEROS)


@pytest.mark.parametrize("live", [False, True], ids=["csv", "live"])
@pytest.mark.parametrize(
    "number,variable",
    [("01", "precios"), ("01", "close_vs_adj"), ("02", "precios"), ("03", "spy"), ("04", "precios"), ("05", "precios_hist")],
)
def test_historical_window_is_pinned(number, variable, live):
    data = run_notebook(number, live)[variable]
    assert (str(data.index[0].date()), str(data.index[-1].date()), len(data)) == ("2005-01-03", "2025-12-31", 5283)


@pytest.mark.parametrize("live", [False, True], ids=["csv", "live"])
@pytest.mark.parametrize("number,variable", [("04", "res"), ("05", "base_6m")])
def test_backtest_covers_exactly_240_months(number, variable, live):
    months = run_notebook(number, live)[variable].index
    assert (len(months), months[0].strftime("%Y-%m"), months[-1].strftime("%Y-%m")) == (240, "2006-01", "2025-12")


def test_m5_live_signal_is_not_pinned_to_history():
    """Only the historical window is fixed; the trading signal must keep using fresh prices."""
    assert run_notebook("05", live=True)["periodo_actual"].startswith("2026-")


@pytest.mark.parametrize("number", ["01", "02", "03", "04", "05"])
def test_csv_fallback_points_to_the_published_repository(number):
    url = run_notebook(number)["_url_github_raw"]("x.csv")
    assert url == "https://raw.githubusercontent.com/Gimms11/trading_course/main/notebooks/data/x.csv"
