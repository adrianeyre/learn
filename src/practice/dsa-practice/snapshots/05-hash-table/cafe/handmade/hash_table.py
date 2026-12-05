"""A hash table built by hand: how Python's dict and set work inside.

A hash function turns a key into a whole number. That number, divided by the number of buckets, leaves a remainder
that says which bucket the key lives in, so finding it means looking in one short bucket instead of everywhere.
Two keys in the same bucket are a collision: the bucket just holds both, and we check each.
"""


def simple_hash(key):
    """A whole number made from the key, the same every time. Strings use the café's own little formula."""
    if isinstance(key, str):
        number = 0
        for character in key:
            number = (number * 31 + ord(character)) % 2**32
        return number
    return hash(key)  # numbers and tuples; a list, dict or set raises TypeError: it can change, so it can't be a key


class HashTable:
    def __init__(self, buckets=8):
        # Python's dict grows its table when it gets about two-thirds full, so its buckets stay short. This one
        # stays the size you give it, so you can watch collisions pile up.
        self._buckets = [[] for _ in range(buckets)]
        self._count = 0

    def bucket_of(self, key):
        """Which bucket `key` belongs in."""
        return simple_hash(key) % len(self._buckets)

    def put(self, key, value):
        bucket = self._buckets[self.bucket_of(key)]
        for pair in bucket:
            if pair[0] == key:
                pair[1] = value
                return
        bucket.append([key, value])
        self._count += 1

    def get(self, key, default=None):
        for stored_key, value in self._buckets[self.bucket_of(key)]:
            if stored_key == key:
                return value
        return default

    def __contains__(self, key):
        return any(stored_key == key for stored_key, _ in self._buckets[self.bucket_of(key)])

    def __len__(self):
        return self._count

    def bucket_sizes(self):
        """How many keys are in each bucket: anything over 1 is a collision."""
        return [len(bucket) for bucket in self._buckets]
