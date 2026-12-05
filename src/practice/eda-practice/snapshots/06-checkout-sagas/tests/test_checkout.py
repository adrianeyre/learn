import pytest

from cafe.checkout import choreography, orchestration

STYLES = [choreography.checkout, orchestration.checkout]


@pytest.mark.parametrize("checkout", STYLES, ids=["choreography", "orchestration"])
def test_an_order_with_everything_in_stock_is_made(checkout):
    assert checkout(["latte", "croissant"]) == "made"


@pytest.mark.parametrize("checkout", STYLES, ids=["choreography", "orchestration"])
def test_a_sold_out_item_cancels_the_order_and_refunds_it(checkout, capsys):
    assert checkout(["latte", "croissant"], sold_out=["croissant"]) == "cancelled"
    out = capsys.readouterr().out
    assert "payments: refunded £5.80 for order 1" in out
    assert "kitchen: making" not in out
