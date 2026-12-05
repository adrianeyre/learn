"""The event style: instead of being asked, the café announces what has happened. Each event is one line of
JSON in events.jsonl, shaped like a CloudEvent (https://cloudevents.io). A real café would publish it to a
message broker such as Kafka, and the kitchen screen and loyalty scheme would each react in their own time."""

import json
from datetime import UTC, datetime
from pathlib import Path

LOG = Path("events.jsonl")


def publish(event_type: str, source: str, subject: str, data: dict) -> dict:
    event = {
        "specversion": "1.0",
        "type": event_type,
        "source": source,
        "id": f"{subject}-{event_type.rsplit('.', 1)[-1]}",
        "time": datetime.now(UTC).replace(microsecond=0).isoformat().replace("+00:00", "Z"),
        "data": data,
    }
    with LOG.open("a", encoding="utf-8") as log:
        log.write(json.dumps(event) + "\n")
    return event
