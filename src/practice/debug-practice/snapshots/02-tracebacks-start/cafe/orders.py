"""Orders, as the tills save them: one order in a .json file, or a day of orders in a .jsonl file (one a line)."""

import json
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path


class OrderError(Exception):
    """An order file the café can't read."""


@dataclass(frozen=True)
class Line:
    item: str
    qty: int


@dataclass(frozen=True)
class Order:
    number: int
    placed_at: datetime  # when the order was taken, with its UTC offset
    lines: tuple[Line, ...]
    card: str | None = None  # a loyalty card, such as LC-0042
    voucher: str | None = None  # a voucher code, such as STUDENT10


TIME_FORMAT = "%Y-%m-%dT%H:%M:%S%z"  # how the tills write times: 2026-05-01T08:05:00+00:00


def parse_time(text: str) -> datetime:
    """'2026-05-01T08:05:00+00:00' -> a datetime."""
    return datetime.strptime(text, TIME_FORMAT)


def parse_order(data: dict) -> Order:
    """One order, from the dictionary a till saved."""
    try:
        placed_at = parse_time(data["placed_at"])
    except ValueError as error:
        raise OrderError(f"order {data['number']}: can't read the time {data['placed_at']!r}") from error
    lines = tuple(Line(line["item"], int(line["qty"])) for line in data["lines"])
    return Order(data["number"], placed_at, lines, data.get("card"), data.get("voucher"))


def load_orders(path: str | Path) -> list[Order]:
    """Every order in a .json file (one order) or a .jsonl file (one order a line)."""
    path = Path(path)
    text = path.read_text(encoding="utf-8")
    if path.suffix == ".jsonl":
        return [parse_order(json.loads(line)) for line in text.splitlines() if line.strip()]
    return [parse_order(json.loads(text))]
