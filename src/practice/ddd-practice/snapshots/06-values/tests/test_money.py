import pytest

from cafe.ordering import Money


def test_money_with_the_same_value_is_equal():
    assert Money(320) == Money(320)


def test_adding_money_makes_new_money():
    price = Money(320)

    total = price + Money(260)

    assert (total, price) == (Money(580), Money(320))


def test_money_shows_pounds_and_pence():
    assert str(Money(580)) == "£5.80"


def test_money_cant_be_changed():
    price = Money(320)

    with pytest.raises(AttributeError):
        price.pence = 0


def test_money_is_whole_pence():
    with pytest.raises(TypeError):
        Money(3.20)
