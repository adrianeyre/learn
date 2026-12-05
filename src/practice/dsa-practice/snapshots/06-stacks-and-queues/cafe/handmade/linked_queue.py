"""A queue built by hand from linked nodes: first in, first out, like customers at the counter."""


class _Node:
    def __init__(self, value):
        self.value = value
        self.behind = None  # the node that joined the queue next, or None at the back


class LinkedQueue:
    def __init__(self):
        self._front = None
        self._back = None
        self._size = 0

    def enqueue(self, value):
        """Joins the back of the queue: one step."""
        node = _Node(value)
        if self._back is None:
            self._front = node
        else:
            self._back.behind = node
        self._back = node
        self._size += 1

    def dequeue(self):
        """Leaves from the front of the queue: one step, because nobody has to shuffle along."""
        if self._front is None:
            raise IndexError("dequeue from an empty queue")
        node = self._front
        self._front = node.behind
        if self._front is None:
            self._back = None
        self._size -= 1
        return node.value

    def __len__(self):
        return self._size
