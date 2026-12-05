"""Reading the spans the services write to telemetry/*-traces.jsonl, one JSON object per line."""

import json
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path

from cafe.processes import TELEMETRY


@dataclass
class Span:
    name: str
    service: str
    trace_id: str
    span_id: str
    parent_id: str | None
    start: datetime
    end: datetime
    kind: str
    status: str
    description: str
    attributes: dict = field(default_factory=dict)
    events: list = field(default_factory=list)

    @property
    def ms(self):
        return (self.end - self.start).total_seconds() * 1000

    @classmethod
    def from_json(cls, data):
        def hex_id(value):
            return value.removeprefix("0x") if value else None

        status = data.get("status") or {}
        return cls(
            name=data["name"],
            service=(data.get("resource") or {}).get("attributes", {}).get("service.name", "unknown"),
            trace_id=hex_id(data["context"]["trace_id"]),
            span_id=hex_id(data["context"]["span_id"]),
            parent_id=hex_id(data.get("parent_id")),
            start=datetime.fromisoformat(data["start_time"]),
            end=datetime.fromisoformat(data["end_time"]),
            kind=data.get("kind", "").removeprefix("SpanKind."),
            status=status.get("status_code", "UNSET"),
            description=status.get("description") or "",
            attributes=data.get("attributes") or {},
            events=data.get("events") or [],
        )


def read(folder=None):
    """Every span in the folder, oldest first."""
    found = []
    for path in sorted(Path(folder or TELEMETRY).glob("*-traces.jsonl")):
        for line in path.read_text().splitlines():
            if line.strip():
                found.append(Span.from_json(json.loads(line)))
    return sorted(found, key=lambda span: span.start)


def traces(spans):
    """Spans grouped by trace id, in the order each trace started."""
    grouped = {}
    for span in spans:
        grouped.setdefault(span.trace_id, []).append(span)
    return grouped
