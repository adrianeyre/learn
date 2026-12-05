import pytest

from cafe.online import parse_drink


def test_an_online_order_line_becomes_a_drink():
    drink = parse_drink("latte + oat-milk + extra-shot")
    assert drink.description() == "Latte, oat milk, extra shot"
    assert drink.cost() == 420


def test_an_unknown_add_on_is_refused():
    with pytest.raises(ValueError, match="unknown add-on: whipped-cream"):
        parse_drink("latte + whipped-cream")
