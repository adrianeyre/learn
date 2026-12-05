from cafe.menu import Menu
from cafe.pricing import Price
from cafe.receipts import format_receipt


def test_the_receipt_lists_each_item_and_the_total():
    menu = Menu()
    items = [menu.find("coffee"), menu.find("toast")]
    receipt = format_receipt(items, Price(400, 0, 400), None, "Paid by card")
    assert receipt.splitlines() == [
        "Learn Café",
        "coffee                 £2.50",
        "toast                  £1.50",
        "Total                  £4.00",
        "Paid by card",
    ]


def test_the_receipt_shows_any_discount():
    menu = Menu()
    receipt = format_receipt([menu.find("latte")], Price(320, 64, 256), "STAFF", "Paid by card")
    assert "STAFF discount        -£0.64" in receipt
