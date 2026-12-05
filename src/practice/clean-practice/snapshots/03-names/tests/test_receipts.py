from cafe import loyalty
from cafe.receipts import make_receipt


def setup_function():
    loyalty.cards.clear()


def test_receipt_lists_each_item_with_its_price():
    assert make_receipt({"latte": 2, "scone": 1}) == "\n".join(
        [
            "LEARN CAFE",
            "Latte x2           £6.40",
            "Scone x1           £2.50",
            "Subtotal           £8.90",
            "Total              £8.90",
            "VAT included       £1.48",
        ]
    )


def test_student_discount_takes_ten_percent_off():
    receipt = make_receipt({"latte": 2, "scone": 1}, "STUDENT")
    assert "Discount          -£0.89" in receipt
    assert "Total              £8.01" in receipt


def test_staff_discount_takes_a_quarter_off():
    receipt = make_receipt({"tea": 1, "flat white": 2, "brownie": 1}, "STAFF")
    assert "Subtotal          £10.70" in receipt
    assert "Discount          -£2.67" in receipt
    assert "Total              £8.03" in receipt


def test_vat_is_one_sixth_of_the_total():
    assert "VAT included       £1.33" in make_receipt({"latte": 2, "scone": 1}, "STUDENT")


def test_kitchen_ticket_lists_only_the_food():
    assert make_receipt({"latte": 2, "scone": 1, "toastie": 1}, kitchen=True) == "\n".join(
        ["KITCHEN", "1 x scone", "1 x toastie"]
    )


def test_receipt_with_a_card_shows_the_stamps():
    loyalty.new_card("LC-0001", "Sam")
    receipt = make_receipt({"latte": 2, "scone": 1}, card_number="LC-0001")
    assert receipt.endswith("Stamps           2 of 10")
