from cafe.online import parse_drink


def test_an_online_order_line_becomes_a_drink():
    drink = parse_drink("latte + oat-milk + extra-shot")
    assert drink.description() == "Latte, oat milk, extra shot"
    assert drink.cost() == 420
