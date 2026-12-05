import pytest

from cafe import loyalty
from cafe.errors import UnknownDiscountError, UnknownItemError
from cafe.receipts import discount_for, gift_receipt, kitchen_ticket, make_receipt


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


def test_no_discount_code_means_no_discount():
    assert discount_for(890, None) == 0


def test_vat_is_one_sixth_of_the_total():
    assert "VAT included       £1.33" in make_receipt({"latte": 2, "scone": 1}, "STUDENT")


def test_kitchen_ticket_lists_only_the_food():
    assert kitchen_ticket({"latte": 2, "scone": 1, "toastie": 1}) == "\n".join(
        ["KITCHEN", "1 x scone", "1 x toastie"]
    )


def test_gift_receipt_lists_the_items_without_prices():
    assert gift_receipt({"latte": 2, "scone": 1}) == "\n".join(
        ["LEARN CAFE", "GIFT RECEIPT", "Latte x2", "Scone x1"]
    )


def test_receipt_with_a_card_shows_the_stamps():
    card = loyalty.new_card("LC-0001", "Sam")
    loyalty.add_stamps(card, {"latte": 2, "scone": 1})
    receipt = make_receipt({"latte": 2, "scone": 1}, card=card)
    assert receipt.endswith("Stamps           2 of 10")


def test_making_a_receipt_does_not_change_the_card():
    card = loyalty.new_card("LC-0001", "Sam")
    make_receipt({"latte": 2}, card=card)
    make_receipt({"latte": 2}, card=card)
    assert card.stamps == 0


def test_an_item_that_is_not_on_the_menu_is_an_error():
    with pytest.raises(UnknownItemError, match="'mocha' isn't on the menu"):
        make_receipt({"latte": 1, "mocha": 1})


def test_the_kitchen_is_not_sent_an_item_that_is_not_on_the_menu():
    with pytest.raises(UnknownItemError, match="'sconne' isn't on the menu"):
        kitchen_ticket({"sconne": 1})


def test_an_unknown_discount_code_is_an_error():
    with pytest.raises(UnknownDiscountError, match="'STUDNET' isn't a discount code"):
        make_receipt({"latte": 1}, "STUDNET")
