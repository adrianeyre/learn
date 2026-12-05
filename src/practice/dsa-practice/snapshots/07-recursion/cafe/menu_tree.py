"""The menu as a tree of sections, groups and items, walked with recursion.

A node is either a dict (a section or group: its keys are the names of what's inside) or a price (an item).
"""


def count_items(node):
    """How many items are in this part of the menu."""
    if not isinstance(node, dict):  # base case: an item is one item
        return 1
    total = 0
    for child in node.values():  # recursive case: add up what's inside
        total += count_items(child)
    return total


def item_names(node):
    """Every item's name in this part of the menu, top to bottom."""
    names = []
    for name, child in node.items():
        if isinstance(child, dict):
            names.extend(item_names(child))
        else:
            names.append(name)
    return names


def depth(node):
    """How many levels deep this part of the menu goes (an item on its own is 0)."""
    if not isinstance(node, dict):
        return 0
    deepest = 0
    for child in node.values():
        deepest = max(deepest, depth(child))
    return 1 + deepest


def count_items_loop(node):
    """count_items with a loop and a stack of nodes still to visit, instead of recursion."""
    total = 0
    to_visit = [node]  # a stack we keep ourselves, instead of Python's call stack
    while to_visit:
        current = to_visit.pop()
        if isinstance(current, dict):
            to_visit.extend(current.values())  # come back to what's inside later
        else:
            total += 1
    return total
