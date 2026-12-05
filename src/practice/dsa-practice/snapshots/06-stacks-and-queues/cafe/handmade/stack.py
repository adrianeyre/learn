"""A stack built by hand from linked nodes: last in, first out, like the café's pile of cups."""


class _Node:
    def __init__(self, value, below):
        self.value = value
        self.below = below  # the node underneath, or None at the bottom


class Stack:
    def __init__(self):
        self._top = None
        self._size = 0

    def push(self, value):
        """Puts a value on top: one step."""
        self._top = _Node(value, self._top)
        self._size += 1

    def pop(self):
        """Takes the top value off: one step."""
        if self._top is None:
            raise IndexError("pop from an empty stack")
        value = self._top.value
        self._top = self._top.below
        self._size -= 1
        return value

    def peek(self):
        """The top value, left where it is."""
        if self._top is None:
            raise IndexError("peek at an empty stack")
        return self._top.value

    def __len__(self):
        return self._size
