"""The Anti-Corruption Layer turns the café's Purchase Orders into SupplyCo's TradeLink calls, and back."""

from datetime import date

import pytest

from cafe.adapters.supplyco import SupplyCoSupplier
from cafe.supplies import CATALOGUE, Confirmation, PurchaseOrder, Status, SupplierRefused


def on_2_march():
    return date(2026, 3, 2)


class FakeTradeLink:
    """Stands in for TL_SUBMIT: records what it's called with and gives a set reply."""

    def __init__(self, reply):
        self.reply = reply
        self.calls = []

    def __call__(self, *args):
        self.calls.append(args)
        return self.reply


def test_packs_become_supplyco_cases_codes_and_dates():
    tradelink = FakeTradeLink({"RC": "A", "PO_NO": "SC0041001"})
    supplier = SupplyCoSupplier(today=on_2_march, submit=tradelink)

    supplier.send(PurchaseOrder("milk", 5, CATALOGUE["milk"]))

    assert tradelink.calls == [("LEARN01", "MLK-WH-2L", 1, "04032026")]


def test_supplyco_replies_become_confirmations():
    supplier = SupplyCoSupplier(today=on_2_march, submit=FakeTradeLink({"RC": "H", "PO_NO": "SC0041002"}))

    confirmation = supplier.send(PurchaseOrder("tea", 120, CATALOGUE["tea"]))

    assert confirmation == Confirmation("SC0041002", Status.AWAITING_APPROVAL)


def test_a_refusal_is_an_error_in_the_cafes_words():
    supplier = SupplyCoSupplier(today=on_2_march, submit=FakeTradeLink({"RC": "E", "MSG": "ACCOUNT ON STOP"}))

    with pytest.raises(SupplierRefused, match="SupplyCo refused 2 × box of 12 croissants of croissant: ACCOUNT ON STOP"):
        supplier.send(PurchaseOrder("croissant", 2, CATALOGUE["croissant"]))


def test_the_real_tradelink_confirms_a_small_purchase_order():
    confirmation = SupplyCoSupplier(today=on_2_march).send(PurchaseOrder("croissant", 2, CATALOGUE["croissant"]))

    assert (confirmation.reference.startswith("SC"), confirmation.status) == (True, Status.CONFIRMED)
