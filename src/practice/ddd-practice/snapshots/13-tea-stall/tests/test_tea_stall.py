import pytest

from tea_stall import sell


def test_selling_tea_charges_for_every_cup_and_uses_a_bag_each():
    assert sell(3) == (630, 77)


def test_you_cant_sell_more_cups_than_there_are_tea_bags():
    with pytest.raises(ValueError, match="only 2 tea bags left"):
        sell(3, tea_bags=2)
