import json
from datetime import datetime, timezone

import pytest

from cafe.orders import Line, OrderError, load_orders, parse_order

LATTE = {"number": 1, "placed_at": "2026-05-01T08:05:00+00:00", "lines": [{"item": "Latte", "qty": 1}]}


def test_parse_an_order():
    order = parse_order(LATTE | {"card": "LC-0042"})
    assert order.number == 1
    assert order.placed_at == datetime(2026, 5, 1, 8, 5, tzinfo=timezone.utc)
    assert order.lines == (Line("Latte", 1),)
    assert order.card == "LC-0042"
    assert order.voucher is None


def test_a_bad_time_names_the_order():
    with pytest.raises(OrderError, match="order 1: can't read the time 'soon'"):
        parse_order(LATTE | {"placed_at": "soon"})


def test_load_one_order(tmp_path):
    path = tmp_path / "1.json"
    path.write_text(json.dumps(LATTE), encoding="utf-8")
    assert [order.number for order in load_orders(path)] == [1]


def test_load_a_day_of_orders(tmp_path):
    path = tmp_path / "day.jsonl"
    path.write_text(json.dumps(LATTE) + "\n" + json.dumps(LATTE | {"number": 2}) + "\n", encoding="utf-8")
    assert [order.number for order in load_orders(path)] == [1, 2]


def test_parse_a_kiosk_time_with_milliseconds():
    order = parse_order(LATTE | {"placed_at": "2026-05-01T09:15:42.120+00:00"})
    assert order.placed_at == datetime(2026, 5, 1, 9, 15, 42, 120_000, tzinfo=timezone.utc)
