from cafe.menu import MENU, MENU_BY_NAME, find_item, format_price


def test_the_menu_has_22_items():
    assert len(MENU) == 22


def test_find_an_item_by_name():
    assert find_item("Latte").price == 320
    assert find_item("Brownie").group == "Cakes"


def test_the_menu_is_also_a_dict_from_name_to_item():
    assert MENU_BY_NAME["Latte"] is find_item("Latte")
    assert list(MENU_BY_NAME) == [item.name for item in MENU]


def test_an_item_the_cafe_does_not_sell_is_none():
    assert find_item("Pumpkin Spice Latte") is None


def test_prices_print_in_pounds():
    assert format_price(320) == "£3.20"
    assert format_price(1205) == "£12.05"
