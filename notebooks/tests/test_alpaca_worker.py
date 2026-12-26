"""Behaviour of the notebook 05 worker against fake prices and a fake broker."""

import time
from types import SimpleNamespace

import pandas as pd
import pytest
from alpaca.trading.enums import OrderStatus

from test_notebooks import DATA, run_notebook

PLAN = [
    {"ticker": "SPY", "lado": "sell", "qty": 3.0},
    {"ticker": "TLT", "lado": "buy", "qty": 5.0},
]
PERIOD = "2025-12"


@pytest.fixture(scope="module")
def nb():
    return run_notebook("05")


@pytest.fixture(autouse=True)
def no_sleep(monkeypatch):
    monkeypatch.setattr(time, "sleep", lambda _s: None)


class HttpError(Exception):
    def __init__(self, status_code, text=""):
        super().__init__(text)
        self.status_code = status_code


class FakeClient:
    def __init__(self, existing=None, lookup_errors=(), submit_errors=()):
        self.orders = {
            cid: SimpleNamespace(id=cid, client_order_id=cid, status=status)
            for cid, status in (existing or {}).items()
        }
        self.sent = []
        self.submit_calls = 0
        self.lookup_errors = list(lookup_errors)
        self.submit_errors = list(submit_errors)

    def get_order_by_client_id(self, cid):
        if self.lookup_errors:
            raise self.lookup_errors.pop(0)
        if cid not in self.orders:
            raise HttpError(404, "order not found")
        return self.orders[cid]

    def get_order_by_id(self, oid):
        return self.orders[oid]

    def submit_order(self, order_data):
        self.submit_calls += 1
        if self.submit_errors:
            raise self.submit_errors.pop(0)
        cid = order_data.client_order_id
        order = SimpleNamespace(id=cid, client_order_id=cid, status=OrderStatus.FILLED)
        self.orders[cid] = order
        self.sent.append((cid, order_data.side.value, order_data.qty))
        return order


# --- Month close -----------------------------------------------------------

def _prices(until):
    df = pd.read_csv(DATA / "etf_daily_adjusted_2005_2025.csv", parse_dates=["Date"], index_col="Date")
    return df.loc[:until]


def _ny(text):
    return pd.Timestamp(text, tz="America/New_York")


@pytest.mark.parametrize(
    "last_bar,now,expected",
    [
        ("2024-03-28", "2024-03-28 17:00", "2024-03"),  # Good Friday on the 29th
        ("2021-05-28", "2021-05-29 10:00", "2021-05"),  # Memorial Day on the 31st
        ("2024-03-27", "2024-03-27 17:00", "2024-02"),  # one session still missing
        ("2025-10-31", "2025-10-31 17:00", "2025-10"),
        ("2025-10-31", "2025-10-31 11:00", "2025-09"),  # partial intraday bar
        ("2025-11-03", "2025-11-03 09:45", "2025-10"),  # next open keeps the same period
    ],
)
def test_signal_uses_last_closed_month(nb, last_bar, now, expected):
    closes, months = nb["meses_cerrados"](_prices(last_bar), ahora=_ny(now))
    assert months.index[-1].strftime("%Y-%m") == expected
    if now.endswith(("11:00", "09:45")):
        assert closes.index[-1] < pd.Timestamp(last_bar)


def test_last_session_matches_every_historical_month(nb):
    index = _prices("2025-12-31").index
    last_sessions = pd.Series(index, index=index).groupby(index.to_period("M")).max()
    assert len(last_sessions) == 252
    wrong = [str(d.date()) for d in last_sessions if nb["ultima_sesion_mes"](d) != d]
    assert wrong == []


# --- Error classification --------------------------------------------------

@pytest.mark.parametrize(
    "error,not_found,transient",
    [
        (HttpError(404, "order not found"), True, False),
        (HttpError(500, "upstream host not found"), False, True),
        (HttpError(403, "request ab404cd"), False, False),
        (HttpError(422, "id 429 invalid"), False, False),
        (HttpError(429), False, True),
        (HttpError(503), False, True),
        (ConnectionError("Host not found"), False, True),
        (TimeoutError(), False, True),
        (ValueError("404 not found"), False, False),
    ],
)
def test_errors_are_classified_by_status(nb, error, not_found, transient):
    assert (nb["es_no_encontrada"](error), nb["es_error_transitorio"](error)) == (not_found, transient)


# --- Retries ---------------------------------------------------------------

def _run(nb, client, plan=PLAN):
    return nb["ejecutar_rebalanceo"](client, plan, PERIOD)


def test_sends_plan_once_and_rerun_sends_nothing(nb):
    client = FakeClient()
    assert _run(nb, client) == 2
    assert client.sent == [("dm-2025-12-spy-sell", "sell", 3.0), ("dm-2025-12-tlt-buy", "buy", 5.0)]
    assert _run(nb, client) == 0
    assert len(client.sent) == 2


def test_retry_survives_outage_in_submit_and_lookup(nb):
    client = FakeClient(submit_errors=[ConnectionError()])
    cid = "dm-2025-12-tlt-buy"
    request = SimpleNamespace(client_order_id=cid, side=SimpleNamespace(value="buy"), qty=5.0)
    client.lookup_errors = [ConnectionError(), ConnectionError()]
    order = nb["enviar_con_reintento"](lambda: client.submit_order(request), client=client, cid=cid)
    assert order.client_order_id == cid
    assert (client.submit_calls, len(client.sent)) == (2, 1)


def test_never_resubmits_while_order_status_is_unknown(nb):
    client = FakeClient(submit_errors=[ConnectionError()], lookup_errors=[ConnectionError()] * 20)
    with pytest.raises(ConnectionError):
        nb["enviar_con_reintento"](lambda: client.submit_order(None), client=client, cid="x")
    assert client.submit_calls == 1


def test_recovers_order_accepted_before_timeout(nb):
    client = FakeClient(existing={"x": OrderStatus.ACCEPTED}, submit_errors=[TimeoutError()])
    assert nb["enviar_con_reintento"](lambda: client.submit_order(None), client=client, cid="x").id == "x"
    assert client.submit_calls == 1


def test_permanent_error_is_not_retried(nb):
    client = FakeClient(submit_errors=[HttpError(422, "id 429 invalid")])
    with pytest.raises(HttpError):
        nb["enviar_con_reintento"](lambda: client.submit_order(None), client=client, cid="x")
    assert client.submit_calls == 1


def test_lookup_error_other_than_404_sends_nothing(nb):
    client = FakeClient(lookup_errors=[HttpError(403, "ab404cd")])
    with pytest.raises(HttpError):
        _run(nb, client)
    assert client.sent == []


# --- Orders that ended without filling -------------------------------------

BUY = PLAN[1:]
BUY_ID = "dm-2025-12-tlt-buy"


@pytest.mark.parametrize("status", [OrderStatus.CANCELED, OrderStatus.REJECTED, OrderStatus.EXPIRED])
def test_unfilled_terminal_order_is_replaced(nb, status):
    client = FakeClient(existing={BUY_ID: status})
    assert _run(nb, client, BUY) == 1
    assert client.sent == [(f"{BUY_ID}-r2", "buy", 5.0)]
    assert _run(nb, client, BUY) == 0


@pytest.mark.parametrize("status", [OrderStatus.FILLED, OrderStatus.PARTIALLY_FILLED, OrderStatus.NEW, OrderStatus.ACCEPTED])
def test_live_or_filled_order_is_not_duplicated(nb, status):
    client = FakeClient(existing={BUY_ID: status})
    assert _run(nb, client, BUY) == 0
    assert client.sent == []


def test_stops_after_three_unfilled_orders(nb):
    ids = [BUY_ID, f"{BUY_ID}-r2", f"{BUY_ID}-r3"]
    client = FakeClient(existing=dict.fromkeys(ids, OrderStatus.REJECTED))
    with pytest.raises(RuntimeError, match="sin completar"):
        _run(nb, client, BUY)
    assert client.sent == []


def test_buys_wait_for_existing_sell(nb, monkeypatch):
    clock = iter(range(0, 10_000, 30))
    monkeypatch.setattr(time, "time", lambda: next(clock))
    client = FakeClient(existing={"dm-2025-12-spy-sell": OrderStatus.NEW})
    with pytest.raises(TimeoutError):
        _run(nb, client)
    assert client.sent == []
