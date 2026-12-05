from cafe.drinks import Espresso, ExtraShot, Latte, OatMilk, VanillaSyrup


def test_a_plain_latte():
    latte = Latte()
    assert latte.cost() == 320
    assert latte.description() == "Latte"


def test_oat_milk_adds_40p():
    assert OatMilk(Latte()).cost() == 360


def test_each_extra_shot_adds_60p():
    assert ExtraShot(ExtraShot(Espresso())).cost() == 340


def test_add_ons_are_listed_in_the_order_they_wrap_the_drink():
    drink = VanillaSyrup(ExtraShot(OatMilk(Latte())))
    assert drink.description() == "Latte, oat milk, extra shot, vanilla syrup"
    assert drink.cost() == 470


def test_a_wrapped_drink_still_looks_like_a_drink():
    drink = OatMilk(Latte())
    assert hasattr(drink, "cost") and hasattr(drink, "description")
