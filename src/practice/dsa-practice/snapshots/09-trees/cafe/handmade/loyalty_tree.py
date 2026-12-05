"""A binary search tree of loyalty points, built by hand, for the leaderboard.

Every node has at most two children: fewer points go left, more go right. Finding a score means going left or
right once per level, so in a bushy (balanced) tree of 1,000 members it takes about 10 steps. Add the members in
points order, though, and every node goes right: the tree becomes one long line (unbalanced), 1,000 steps deep.
The methods use loops rather than recursion, so even that long line can't hit Python's recursion limit.
"""


class _Node:
    def __init__(self, points, card):
        self.points = points
        self.card = card
        self.left = None
        self.right = None


class LoyaltyTree:
    def __init__(self):
        self._root = None
        self._size = 0

    @classmethod
    def from_pairs(cls, pairs):
        """A tree from (card, points) pairs, added in the order given."""
        tree = cls()
        for card, points in pairs:
            tree.insert(points, card)
        return tree

    def insert(self, points, card):
        node = _Node(points, card)
        self._size += 1
        if self._root is None:
            self._root = node
            return
        current = self._root
        while True:
            if points < current.points:
                if current.left is None:
                    current.left = node
                    return
                current = current.left
            else:
                if current.right is None:
                    current.right = node
                    return
                current = current.right

    def find(self, points):
        """The card with exactly these points, or None, and how many nodes were looked at, as (card, steps)."""
        current = self._root
        steps = 0
        while current is not None:
            steps += 1
            if points == current.points:
                return current.card, steps
            current = current.left if points < current.points else current.right
        return None, steps

    def in_order(self):
        """Every (card, points), lowest points first: an in-order walk, with a stack instead of recursion."""
        result = []
        stack = []
        current = self._root
        while stack or current is not None:
            while current is not None:
                stack.append(current)
                current = current.left
            current = stack.pop()
            result.append((current.card, current.points))
            current = current.right
        return result

    def top(self, count=3):
        """The leaderboard: the `count` members with the most points, highest first."""
        return self.in_order()[::-1][:count]

    def height(self):
        """How many levels the tree has: about log2 of its size when balanced, its size when it's one long line."""
        levels = 0
        level = [self._root] if self._root else []
        while level:
            levels += 1
            level = [child for node in level for child in (node.left, node.right) if child is not None]
        return levels

    def __len__(self):
        return self._size
