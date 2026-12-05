import pytest

from cafe.menu import EXTRA_SHOT, OAT, SYRUP, Drink, find_item


def test_oat_milk_costs_40p():
    latte = Drink("latte", 320, milk=OAT)
    assert (latte.unit_price(), latte.label()) == (360, "Latte with oat milk")


def test_an_extra_shot_costs_60p():
    item = find_item("latte+shot")
    assert (item.unit_price(), item.label()) == (380, "Latte with extra shot")


def test_oat_milk_and_an_extra_shot():
    assert (find_item("latte+oat+shot").unit_price(), find_item("latte+oat+shot").label()) == (
        420,
        "Latte with oat milk, extra shot",
    )
    assert find_item("cappuccino+oat+shot").unit_price() == 410


def test_a_large_oat_latte():
    latte = Drink("latte", 320, size="large", milk=OAT)
    assert (latte.unit_price(), latte.label()) == (410, "Large latte with oat milk")


def test_any_drink_can_have_any_options_without_a_new_class():
    tea = Drink("tea", 220, extras=(SYRUP, EXTRA_SHOT))
    assert (tea.unit_price(), tea.label()) == (330, "Tea with vanilla syrup, extra shot")


def test_options_make_a_new_drink_and_leave_the_menu_alone():
    find_item("latte+oat")
    assert find_item("latte").unit_price() == 320


def test_only_drinks_have_options():
    with pytest.raises(ValueError, match="only drinks have options"):
        find_item("scone+oat")


def test_an_unknown_option_is_an_error():
    with pytest.raises(ValueError, match="isn't a milk or an extra"):
        find_item("latte+cream")
