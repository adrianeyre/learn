from cafe.menu import MENU, find, pounds


def test_find_ignores_case_and_spaces():
    assert find(" Flat White ") is MENU["flat white"]


def test_find_returns_none_for_something_we_dont_sell():
    assert find("unicorn frappe") is None


def test_pounds():
    assert pounds(330) == "£3.30"
