"""The menu as a tree of nodes. Lesson 8 builds it."""


class MenuNode:
    def __init__(self, name, price=None):
        raise NotImplementedError("Lesson 8 builds this: see README.md")

    @classmethod
    def from_dict(cls, name, tree):
        raise NotImplementedError("Lesson 8 builds this: see README.md")
