from cafe.orders import parse_order
from cafe.receipts import format_receipt
from cafe.till import checkout


def receipt(at, card=None):
    order = parse_order({"number": 7, "placed_at": at, "card": card, "lines": [{"item": "Flat White", "qty": 1}]})
    return format_receipt(order, checkout(order))


def test_receipt_without_happy_hour_has_no_note():
    text = receipt("2026-05-01T10:00:00+00:00", card="LC-0042")
    assert text.splitlines() == [
        "Learn Café                 Order 7",
        "Fri 01 May 2026 11:00",
        "----------------------------------",
        "1 x Flat White               £3.20",
        "----------------------------------",
        "Subtotal                     £3.20",
        "Discounts                    £0.00",
        "Total                        £3.20",
        "Points for LC-0042               3",
        "Thank you for visiting!",
    ]


def test_happy_hour_receipt_has_a_note():
    text = receipt("2026-05-01T14:30:00+00:00")
    assert "Happy hour: 30% off drinks" in text.splitlines()
    assert "Total                        £2.24" in text
