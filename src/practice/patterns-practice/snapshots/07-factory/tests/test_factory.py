import pytest

from cafe.drinks import Latte, OatMilk
from cafe.factory import make_drink


def test_the_factory_makes_the_named_drink():
    assert isinstance(make_drink("latte"), Latte)


def test_add_ons_wrap_the_drink_in_the_order_given():
    drink = make_drink("latte", "oat-milk", "extra-shot")
    assert drink.description() == "Latte, oat milk, extra shot"
    assert drink.cost() == 420


def test_the_outside_layer_is_the_last_add_on():
    assert isinstance(make_drink("latte", "oat-milk"), OatMilk)


def test_an_unknown_drink_is_refused():
    with pytest.raises(ValueError, match="unknown drink: mocha"):
        make_drink("mocha")


def test_an_unknown_add_on_is_refused():
    with pytest.raises(ValueError, match="unknown add-on: whipped-cream"):
        make_drink("latte", "whipped-cream")
