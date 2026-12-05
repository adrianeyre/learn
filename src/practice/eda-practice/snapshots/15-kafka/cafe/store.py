"""The event store: every event the café publishes, in order, never changed or deleted.

Each event is one line of JSON in a file, cafe-events.jsonl by default. The current state of anything, such as a
customer's loyalty points, is worked out by reading (replaying) the events. To correct a mistake, you add a new
event; you never edit an old one.
"""

import dataclasses
import json
import os

from cafe import messages
from cafe.upcasters import upcast


def event_types():
    def walk(cls):
        for sub in cls.__subclasses__():
            yield sub
            yield from walk(sub)

    return {cls.__name__: cls for cls in walk(messages.Event)}


def to_record(event):
    return {
        "id": event.id,
        "type": type(event).__name__,
        "version": event.version,
        # The correlation id is shared by every event in one flow, such as one order. The causation id is the
        # event that directly caused this one. Together they let you follow a flow through the whole café.
        "correlation_id": event.correlation_id,
        "causation_id": event.causation_id,
        "data": dataclasses.asdict(event),
    }


def from_record(record):
    cls = event_types()[record["type"]]
    known = {field.name for field in dataclasses.fields(cls)}
    # A tolerant reader: fields it doesn't know about, perhaps added by a newer version, are ignored.
    data = {key: tuple(value) if isinstance(value, list) else value for key, value in record["data"].items() if key in known}
    event = cls(**data)
    stamp(event, record["id"], record.get("correlation_id", record["id"]), record.get("causation_id"))
    return event


def stamp(event, event_id, correlation_id, causation_id):
    """Gives an event its id and tracing ids. They aren't part of what happened, so they aren't dataclass fields."""
    object.__setattr__(event, "id", event_id)
    object.__setattr__(event, "correlation_id", correlation_id)
    object.__setattr__(event, "causation_id", causation_id)


class EventStore:
    """Keeps events in memory, and in a file too if it's given a path."""

    def __init__(self, path=None, prefix="evt"):
        self.path = path
        self.prefix = prefix
        self.records = []
        if path and os.path.exists(path):
            with open(path, encoding="utf-8") as file:
                # Old events are upgraded to the newest version as they're read. The file itself never changes.
                self.records = [upcast(json.loads(line)) for line in file if line.strip()]

    def append(self, event, cause=None):
        """Saves the event and gives it the next id, such as evt-0007. cause is the event being handled, if any."""
        event_id = f"{self.prefix}-{len(self.records) + 1:04d}"
        if cause is None:
            stamp(event, event_id, event_id, None)  # the first event in a flow starts a new correlation
        else:
            stamp(event, event_id, cause.correlation_id, cause.id)
        record = to_record(event)
        self.records.append(record)
        if self.path:
            with open(self.path, "a", encoding="utf-8") as file:
                file.write(json.dumps(record) + "\n")
        return event_id

    def events(self, *types):
        """Every stored event, oldest first; only the given types, if any."""
        names = {t.__name__ for t in types}
        return [from_record(r) for r in self.records if not names or r["type"] in names]
