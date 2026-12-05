"""A key-value store, built on a Python dict (Lesson 10 writes it).

A key-value store keeps each value under a key, and finds it again only by that key: it can't search inside the
values. The café uses one for the baskets the tills are building up, such as the key "basket:till-1" holding
{"Latte": 2}. Values are stored as JSON text, as a real key-value store such as Redis would, so what you get back
is a copy, not the object you put in.
"""

import json


class KeyValueStore:
    def __init__(self):
        self._data = {}

    def put(self, key, value):
        """Keep `value` under `key`, replacing anything already there."""
        self._data[key] = json.dumps(value)

    def get(self, key, default=None):
        """The value kept under `key`, or `default` if there's none."""
        text = self._data.get(key)
        return default if text is None else json.loads(text)

    def delete(self, key):
        """Forget `key` (it's fine if it isn't there)."""
        self._data.pop(key, None)

    def keys(self, prefix=""):
        """Every key that starts with `prefix`, sorted."""
        return sorted(key for key in self._data if key.startswith(prefix))
