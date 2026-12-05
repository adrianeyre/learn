"""Upcasters: turn an old version of a stored event into the current one, as it is read.

Stored events are never changed, so when an event's shape changes, its version number goes up and an upcaster
here knows how to turn the old shape into the new one. Everything else in the café only ever sees the newest
version.
"""


def order_placed_1_to_2(data):
    # Version 1 had a list of item names. Version 2 has (item, price) pairs. Version 1 didn't record the price
    # of each item, so it is None: guessing it from today's menu could be wrong.
    return {**data, "items": [[item, None] for item in data["items"]]}


UPCASTERS = {
    ("OrderPlaced", 1): order_placed_1_to_2,
}


def upcast(record):
    """Upgrades a stored record one version at a time until it's the newest. Records with no version are version 1."""
    record = dict(record)
    version = record.get("version", 1)
    while (record["type"], version) in UPCASTERS:
        record["data"] = UPCASTERS[record["type"], version](record["data"])
        version += 1
    record["version"] = version
    return record
