from kitchen import tills


def test_the_tills_take_every_order(capsys):
    tills.main()
    assert capsys.readouterr().out.startswith("Tills took 6 orders")
