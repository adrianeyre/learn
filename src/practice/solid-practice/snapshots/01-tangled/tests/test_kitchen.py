from cafe.kitchen import CoffeeMachine, Kettle, Toaster


def test_the_coffee_machine_brews_and_steams():
    machine = CoffeeMachine()
    assert machine.brew("latte") == "Coffee machine brewed a latte"
    assert machine.steam_milk() == "Coffee machine steamed the milk"


def test_the_kettle_makes_tea():
    assert Kettle().brew("tea") == "Kettle boiled water for a tea"


def test_the_toaster_toasts():
    assert Toaster().toast("toast") == "Toaster toasted the toast"
