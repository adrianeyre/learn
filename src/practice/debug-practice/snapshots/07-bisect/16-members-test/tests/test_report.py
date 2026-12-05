from cafe.orders import parse_order
from cafe.report import busiest_hour, daily_report


def order(number, at, item, card=None):
    return parse_order({"number": number, "placed_at": at, "card": card, "lines": [{"item": item, "qty": 1}]})


DAY = [
    order(1, "2026-05-01T07:10:00+00:00", "Latte", card="LC-0042"),
    order(2, "2026-05-01T07:40:00+00:00", "Latte"),
    order(3, "2026-05-01T11:15:00+00:00", "Espresso", card="LC-0007"),
]


def test_busiest_hour_is_in_cafe_time():
    assert busiest_hour(DAY) == 8


def test_daily_report():
    report = daily_report(DAY)
    assert "Orders:        3" in report
    assert "Items sold:    3" in report
    assert "Takings:       £8.80" in report
    assert "Points given:  5" in report
    assert "Members:       2" in report
    assert "Busiest hour:  08:00" in report
