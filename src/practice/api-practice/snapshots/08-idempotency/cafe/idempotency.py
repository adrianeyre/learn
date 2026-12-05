"""Safe retries. A client that isn't sure its order arrived (the Wi-Fi dropped, the request timed out) sends it
again with the same Idempotency-Key header. The API remembers each key it has seen, so a retry gets back the
order that was already made instead of making a second one."""

import hashlib
import json

from cafe.problems import Problem

# Idempotency-Key → (a fingerprint of the request body, the id of the order it made). A real API would keep these
# in its database for a day or so; the café keeps them in memory.
seen: dict[str, tuple[str, int]] = {}


def fingerprint(body: dict) -> str:
    return hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()


def already_made(key: str | None, body: dict) -> int | None:
    """The id of the order this key already made, or None if the key is new (or there isn't one)."""
    if key is None or key not in seen:
        return None
    first_fingerprint, order_id = seen[key]
    if first_fingerprint != fingerprint(body):
        raise Problem(
            422,
            "idempotency-key-reused",
            "Idempotency key already used",
            f"The Idempotency-Key '{key}' was used for a different order. Use a new key for each new order.",
        )
    return order_id


def remember(key: str | None, body: dict, order_id: int) -> None:
    if key is not None:
        seen[key] = (fingerprint(body), order_id)
