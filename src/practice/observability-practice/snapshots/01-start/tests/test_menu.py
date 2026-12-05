from cafe import menu


def test_prices_are_shown_in_pounds():
    assert menu.price(320) == "£3.20"
    assert menu.price(205) == "£2.05"


def test_every_item_has_steps_the_kitchen_knows():
    from cafe.kitchen import STEP_SECONDS

    for item in menu.MENU.values():
        assert item.steps
        assert all(step in STEP_SECONDS for step in item.steps)
