"""Cursor pagination. A page ends with a cursor, an opaque token saying "carry on after this order". Unlike
?offset=20, a cursor never skips or repeats an order when new ones arrive while you're paging."""

import base64
from urllib.parse import urlencode

from cafe.problems import Problem


def encode(order: dict) -> str:
    key = f"{order['placed_at'].isoformat()}|{order['id']}"
    return base64.urlsafe_b64encode(key.encode()).decode().rstrip("=")


def decode(cursor: str) -> tuple[str, int]:
    try:
        placed_at, order_id = base64.urlsafe_b64decode(cursor + "=" * (-len(cursor) % 4)).decode().split("|")
        return placed_at, int(order_id)
    except ValueError:
        raise Problem(
            400,
            "invalid-cursor",
            "Invalid cursor",
            "That cursor isn't one this API gave out. Start again without a cursor.",
        ) from None


def page_of(orders: list[dict], path: str, limit: int, cursor: str | None, newest_first: bool, **filters):
    """One page of orders, sorted by when they were placed (then by id), and the URL of the next page."""
    ordered = sorted(orders, key=lambda o: (o["placed_at"].isoformat(), o["id"]), reverse=newest_first)
    if cursor:
        after = decode(cursor)
        ordered = [
            o
            for o in ordered
            if (
                (o["placed_at"].isoformat(), o["id"]) < after
                if newest_first
                else (o["placed_at"].isoformat(), o["id"]) > after
            )
        ]
    page = ordered[:limit]
    if len(ordered) <= limit:
        return page, None
    query = {k: v for k, v in filters.items() if v is not None} | {"limit": limit, "cursor": encode(page[-1])}
    return page, f"{path}?{urlencode(query)}"
