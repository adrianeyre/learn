from kitchen import pool


def test_a_drink_the_cafe_doesnt_make_is_an_apology_not_a_crash(capsys):
    pool.orders()
    lines = capsys.readouterr().out.splitlines()
    assert lines[:7] == [
        "order 1: latte",
        "order 2: flat white",
        "order 3: cappuccino",
        "order 4: tea",
        "order 5: mocha",
        "order 6: hot chocolate",
        "Sorry, order 7: we don't make milkshake",
    ]
    assert lines[-1] == "Milk left: 14 (started with 20)"
