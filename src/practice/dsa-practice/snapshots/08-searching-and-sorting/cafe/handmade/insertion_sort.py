"""Insertion sort, by hand: how you'd sort a hand of cards, one at a time."""


def insertion_sort(items, key=None):
    """A new sorted list. Each item slides left past bigger ones only, so equal items keep their order (stable)."""
    key = key or (lambda item: item)
    result = list(items)
    for i in range(1, len(result)):
        current = result[i]
        j = i - 1
        while j >= 0 and key(result[j]) > key(current):
            result[j + 1] = result[j]
            j -= 1
        result[j + 1] = current
    return result
