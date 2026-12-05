"""Structured logs: every log line is one JSON object, so it can be filtered and searched by its fields.

    logger.info("order placed", extra={"order_id": 7, "item": "latte"})

writes

    {"time": "2026-12-03T10:15:02.114Z", "level": "INFO", "service": "orders", "message": "order placed", "order_id": 7, "item": "latte"}

Never put secrets or personal data in `extra`: no card numbers, passwords, tokens, names or email addresses.
"""

import json
import logging
import sys
import traceback
from datetime import datetime, timezone

from cafe.context import CorrelationFilter, TraceFilter

# The attributes every LogRecord has, so anything else must have come from `extra`.
_STANDARD = set(vars(logging.makeLogRecord({}))) | {"message", "asctime", "taskName"}


class JsonFormatter(logging.Formatter):
    def __init__(self, service):
        super().__init__()
        self.service = service

    def format(self, record):
        entry = {
            "time": datetime.fromtimestamp(record.created, timezone.utc).isoformat(timespec="milliseconds")[:-6] + "Z",
            "level": record.levelname,
            "service": self.service,
            "correlation_id": getattr(record, "correlation_id", None),
            "message": record.getMessage(),
        }
        for key in ("trace_id", "span_id"):
            entry[key] = getattr(record, key, None)
        entry = {key: value for key, value in entry.items() if value is not None}
        entry.update({key: value for key, value in vars(record).items() if key not in _STANDARD and key not in entry})
        if record.exc_info:
            kind, error, trace = record.exc_info
            frame = traceback.extract_tb(trace)[-1]
            entry["error"] = f"{kind.__name__}: {error}"
            entry["where"] = f"{short(frame.filename)}:{frame.lineno} in {frame.name}"
        return json.dumps(entry, default=str)


def short(filename):
    """cafe/kitchen.py rather than the whole path to it."""
    parts = filename.replace("\\", "/").split("/")
    return "/".join(parts[-2:])


def setup(service, stream=None):
    """Sends every log record at INFO and above to stdout (or `stream`), one JSON object per line."""
    handler = logging.StreamHandler(stream or sys.stdout)
    handler.setFormatter(JsonFormatter(service))
    handler.addFilter(CorrelationFilter())
    handler.addFilter(TraceFilter())
    logging.basicConfig(level=logging.INFO, handlers=[handler], force=True)
