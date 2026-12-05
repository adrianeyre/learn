"""A dynamic array built by hand: how Python's list works inside.

An array is a block of numbered slots side by side in memory, so any slot can be reached straight away by its
number. The block can't grow where it is, so when it's full we get a block twice as big and copy everything across.
Python has no raw memory blocks, so `[None] * capacity` stands in for one: we never call its append or insert.
"""


class DynamicArray:
    def __init__(self):
        self.capacity = 1  # how many slots the block has
        self._length = 0  # how many of them are in use
        self._slots = [None] * self.capacity
        self.copies = 0  # how many times an item has been copied from one slot to another: the hidden cost

    def __len__(self):
        return self._length

    def __getitem__(self, index):
        """Indexing: one step, however long the array is."""
        if not 0 <= index < self._length:
            raise IndexError("index out of range")
        return self._slots[index]

    def append(self, value):
        """Adds to the end: usually one step, and now and then a copy of everything into a bigger block."""
        if self._length == self.capacity:
            self._grow()
        self._slots[self._length] = value
        self._length += 1

    def insert(self, index, value):
        """Adds at `index`, after shuffling every later item one slot along to make room."""
        if not 0 <= index <= self._length:
            raise IndexError("index out of range")
        if self._length == self.capacity:
            self._grow()
        for i in range(self._length, index, -1):
            self._slots[i] = self._slots[i - 1]
            self.copies += 1
        self._slots[index] = value
        self._length += 1

    def pop(self):
        """Takes the last item off the end: one step."""
        if self._length == 0:
            raise IndexError("pop from an empty array")
        self._length -= 1
        value = self._slots[self._length]
        self._slots[self._length] = None
        return value

    def _grow(self):
        bigger = [None] * (self.capacity * 2)
        for i in range(self._length):
            bigger[i] = self._slots[i]
            self.copies += 1
        self._slots = bigger
        self.capacity *= 2

    def __repr__(self):
        return f"DynamicArray({[self._slots[i] for i in range(self._length)]})"
