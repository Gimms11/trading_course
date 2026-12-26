"""Figures and code shown on the website must match what the notebooks produce."""

import re
import types

import pandas as pd
import pytest

from test_alpaca_worker import PERIOD, PLAN, FakeClient, HttpError
from test_notebooks import DATA, ROOT, _cells, run_notebook

MODULES = ROOT / "src" / "data" / "modules"
CHECKLIST = ROOT / "src" / "components" / "labs" / "PreFlightChecklistLab.tsx"


def _web(name):
    return (MODULES / name).read_text(encoding="utf-8")


def _total(returns):
    return ((1 + returns).prod() - 1) * 100


def _regime_row(name):
    return re.search(rf"'\*\*{name}\*\*',(.*?)\n            \],", _web("m4RotacionMomentum.ts"), re.S).group(1)


@pytest.mark.parametrize(
    "name,start,end",
    [
        ("2008 GFC", "2008-01", "2009-02"),
        ("2020 COVID", "2020-02", "2020-04"),
        ("2022 Tasas/Inflación", "2022-01", "2022-12"),
        ("2017 / 2019 Alcista", "2017-01", "2017-12"),
        ("2017 / 2019 Alcista", "2019-01", "2019-12"),
    ],
)
def test_regime_table_shows_backtest_returns(name, start, end):
    res = run_notebook("04")["res"].loc[start:end]
    row = _regime_row(name)
    for column in ("ret_estrategia", "ret_spy"):
        assert f"{_total(res[column]):+.1f}%" in row


def test_regime_table_shows_60_40_loss_in_2022():
    monthly = run_notebook("04")["precios"].resample("ME").last().pct_change().loc["2022"]
    assert f"{_total(0.6 * monthly['SPY'] + 0.4 * monthly['TLT']):+.1f}%" in _regime_row("2022 Tasas/Inflación")


def test_spy_efa_correlation_matches_data():
    prices = pd.read_csv(DATA / "etf_daily_adjusted_2005_2025.csv", index_col="Date", parse_dates=True)
    returns = prices.pct_change().dropna()
    rolling = returns["SPY"].rolling(252).corr(returns["EFA"]).dropna()
    line = next(l for l in _web("m2MetricasRiesgo.ts").splitlines() if "**`SPY` vs. `EFA`**" in l)
    for value in (returns["SPY"].corr(returns["EFA"]), rolling.min(), rolling.max()):
        assert f"{value:.2f}" in line


def test_overfitting_quiz_neighbours_sit_on_the_plateau():
    prompt = re.search(r"id: 'm3-q3',\s+prompt:\s+'(.*?)',\n", _web("m3BacktestingSesgos.ts"), re.S).group(1)
    neighbours = float(re.search(r"`SMA\(176\)`\D*(\d\.\d+)", prompt).group(1))
    low, high = map(float, re.search(r"(\d\.\d+)–(\d\.\d+)", prompt).groups())
    assert low <= neighbours <= high


def _web_worker():
    code = re.search(r"code: `(import os.*?)`,\n", _web("m5PaperTrading.ts"), re.S).group(1)
    code = code.replace("\\`", "`").replace("\\${", "${")
    module = types.ModuleType("web_worker")
    exec(compile(code, "m5PaperTrading.ts", "exec"), module.__dict__)
    module.DRY_RUN, module.api_key, module.api_secret = False, "test", "test"
    module.APIError = HttpError
    return module


def test_web_worker_resumes_after_partial_failure():
    worker = _web_worker()
    client = FakeClient(submit_errors=[])
    worker.TradingClient = lambda *_a, **_k: client
    worker.ejecutar_plan_ordenes(PLAN[:1], PERIOD)  # the first run stopped after one order
    worker.ejecutar_plan_ordenes(PLAN, PERIOD)
    assert [cid for cid, *_ in client.sent] == ["dm-2025-12-spy-sell", "dm-2025-12-tlt-buy"]
    assert client.submit_calls == 2


def test_web_worker_stops_when_lookup_fails():
    worker = _web_worker()
    client = FakeClient(lookup_errors=[HttpError(500, "host not found")])
    worker.TradingClient = lambda *_a, **_k: client
    with pytest.raises(HttpError):
        worker.ejecutar_plan_ordenes(PLAN, PERIOD)
    assert client.sent == []


def test_web_documents_the_real_order_ids():
    text = _web("m5PaperTrading.ts")
    assert "rebalance-YYYY-MM" not in text
    assert "`dm-YYYY-MM-ticker-lado`" in text and "`-r2`" in text
    assert "jitter" not in text


def test_checklist_cost_hint_lists_the_tested_bps():
    source = next(s for _, s in _cells("03").values() if "costo_bps=" in s and re.search(r"for \w+ in \[0", s))
    tested = re.search(r"for \w+ in \[([\d., ]+)\]", source).group(1)
    expected = "/".join(f"{float(v):g}" for v in tested.split(","))
    assert f"sensibilidad {expected} bps" in CHECKLIST.read_text(encoding="utf-8")
