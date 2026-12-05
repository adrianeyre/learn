from cafe.factory import make_drink
from cafe.specials import special_sign


def test_the_sign_shows_the_drink_and_its_price():
    drink = make_drink("latte", "vanilla-syrup")
    assert special_sign(drink) == "Today's special: Latte, vanilla syrup, only £3.70"
