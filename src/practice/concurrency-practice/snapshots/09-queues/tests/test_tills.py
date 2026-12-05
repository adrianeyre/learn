import pytest

from kitchen import menu, tills


@pytest.mark.parametrize("run", range(20))
def test_every_order_taken_is_made(capsys, monkeypatch, run):
    monkeypatch.setattr(menu, "BREW_SECONDS", 0.01)
    monkeypatch.setattr(tills, "TAKE_SECONDS", 0.005)
    tills.main()
    assert capsys.readouterr().out == (
        "Tills took 6 orders, and the baristas made 6\nLeft on the counter: nothing\n"
    )
