from cafe.__main__ import main


def test_menu_command_lists_every_section(capsys):
    assert main(["menu"]) == 0
    printed = capsys.readouterr().out.splitlines()
    assert printed[0] == "Coffee"
    assert "  Latte                £3.30" in printed
    assert "Savoury" in printed
