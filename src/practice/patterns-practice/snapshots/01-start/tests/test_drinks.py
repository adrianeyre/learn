import pytest

from cafe.drinks import Drink


def test_a_plain_latte():
    latte = Drink("latte")
    assert latte.cost() == 320
    assert latte.description() == "Latte"


def test_oat_milk_adds_40p():
    assert Drink("latte", oat_milk=True).cost() == 360


def test_each_extra_shot_adds_60p():
    assert Drink("espresso", extra_shots=2).cost() == 340


def test_add_ons_are_listed_after_the_drink():
    drink = Drink("latte", oat_milk=True, extra_shots=1, vanilla_syrup=True)
    assert drink.description() == "Latte, oat milk, extra shot, vanilla syrup"
    assert drink.cost() == 470


def test_an_unknown_drink_is_refused():
    with pytest.raises(ValueError, match="unknown drink: mocha"):
        Drink("mocha")
