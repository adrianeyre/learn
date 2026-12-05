import pytest

from cafe.menu import MENU, MENU_TREE
from cafe.menu_tree import count_items, count_items_loop, depth, item_names
from cafe.samples import deep_menu


def test_count_every_item_on_the_menu():
    assert count_items(MENU_TREE) == 22
    assert count_items(MENU_TREE["Drinks"]["Tea"]) == 4


def test_an_item_on_its_own_counts_as_one():
    assert count_items(320) == 1


def test_item_names_come_out_in_menu_order():
    assert item_names(MENU_TREE) == [item.name for item in MENU]


def test_the_menu_is_three_levels_deep():
    assert depth(MENU_TREE) == 3


def test_a_menu_deeper_than_the_recursion_limit_is_too_deep_for_recursion():
    assert count_items(deep_menu(900)) == 1
    with pytest.raises(RecursionError):
        count_items(deep_menu(2000))


def test_the_loop_counts_the_same_as_the_recursion():
    assert count_items_loop(MENU_TREE) == count_items(MENU_TREE) == 22
    assert count_items_loop(MENU_TREE["Food"]) == 9
    assert count_items_loop(320) == 1


def test_the_loop_has_no_recursion_limit():
    assert count_items_loop(deep_menu(2000)) == 1
    assert count_items_loop(deep_menu(100_000)) == 1
