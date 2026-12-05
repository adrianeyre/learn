from cafe.handmade.menu_node import MenuNode
from cafe.menu import MENU, MENU_TREE


def menu():
    return MenuNode.from_dict("Menu", MENU_TREE)


def test_the_root_has_two_sections():
    root = menu()
    assert [child.name for child in root.children] == ["Drinks", "Food"]
    assert not root.is_leaf()


def test_the_leaves_are_the_items_in_menu_order():
    leaves = [node for _, node in menu().walk() if node.is_leaf()]
    assert [leaf.name for leaf in leaves] == [item.name for item in MENU]


def test_walking_visits_every_node_once_parents_first():
    walked = [(depth, node.name) for depth, node in menu().walk()]
    assert len(walked) == 1 + 2 + 6 + 22  # the menu, 2 sections, 6 groups, 22 items
    assert walked[:4] == [(0, "Menu"), (1, "Drinks"), (2, "Coffee"), (3, "Espresso")]


def test_find_a_node_anywhere():
    assert menu().find("Cakes").children[0].name == "Carrot Cake"
    assert menu().find("Lemon Drizzle").price == 330
    assert menu().find("Pumpkin Spice Latte") is None


def test_outline():
    assert menu().find("Tea").outline() == "Tea\n  English Breakfast 2.20\n  Earl Grey 2.30\n  Green Tea 2.30\n  Peppermint 2.20"
