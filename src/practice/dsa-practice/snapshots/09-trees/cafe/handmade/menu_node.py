"""The menu as a tree of nodes: the whole menu at the root, sections and groups as branches, items as leaves."""


class MenuNode:
    def __init__(self, name, price=None):
        self.name = name
        self.price = price  # only items (leaves) have a price
        self.children = []

    @classmethod
    def from_dict(cls, name, tree):
        """A tree of nodes from the nested dict in cafe.menu.MENU_TREE."""
        node = cls(name)
        for child_name, child in tree.items():
            if isinstance(child, dict):
                node.children.append(cls.from_dict(child_name, child))
            else:
                node.children.append(cls(child_name, child))
        return node

    def is_leaf(self):
        return not self.children

    def walk(self, depth=0):
        """Every node as (depth, node), each one before its children (a depth-first, pre-order walk)."""
        yield depth, self
        for child in self.children:
            yield from child.walk(depth + 1)

    def find(self, name):
        """The node called `name` anywhere under this one, or None."""
        for _, node in self.walk():
            if node.name == name:
                return node
        return None

    def outline(self):
        """The tree as indented text, one node a line."""
        lines = []
        for depth, node in self.walk():
            price = f" {node.price // 100}.{node.price % 100:02d}" if node.price is not None else ""
            lines.append("  " * depth + node.name + price)
        return "\n".join(lines)
