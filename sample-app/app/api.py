"""The Learn Café's ``/api/``: real HTTP for the HTTP & curl Course to call (PRD §10.1, §10.24).

Every route answers the way a careful real service would, so the Terminal Labs can show each part of HTTP
with ``curl`` and ``jq``: methods and status codes, redirects, content negotiation, cookies and a session,
caching with ETags, CORS, three kinds of authentication, rate limiting, and an endpoint that fails on purpose.
API *design* is taught in the API Design Course; this one is just tidy enough not to teach bad habits.

The README's "HTTP & curl" section lists every route, the practice credentials, and which Lesson uses what.

Output is deterministic so Lab output can be reproduced: order ids count up from 1, there are no timestamps in
bodies, and session ids come from a keyed hash rather than a random number (see ``_session_id``). Only the
``Date``, ``Expires`` and cookie ``Expires`` headers show the time.

State (orders, sessions, baskets, the flaky coffee machine's counters and rate limits) is a JSON file in
``DATA_DIR``, locked with ``flock``, so gunicorn's worker processes all see the same café.
``POST /api/reset`` empties it: every Lab can start from the same place.

Settings (environment variables), with the practice defaults the Labs use:

- ``CORS_ALLOWED_ORIGINS``: comma-separated origins that browsers may call the API from
  (default ``http://localhost:3000``; ``*`` allows any origin, without cookies).
- ``CAFE_API_KEY``: the delivery partner's key for ``X-API-Key`` (default ``partner-key-123``).
- ``CAFE_BARISTA_PASSWORD`` / ``CAFE_MANAGER_PASSWORD``: Basic auth passwords for ``barista`` and ``manager``
  (defaults ``espresso`` and ``flat-white``).
- ``CAFE_KITCHEN_TOKEN``: the kitchen screen's Bearer token (default ``kitchen-token-456``).
- ``CAFE_SESSION_SECRET``: the key that signs session ids (default ``practice-only-secret``).
- ``CAFE_COOKIE_SECURE``: ``true`` adds ``Secure`` to the session cookie (default ``false``, because the
  practice café is plain HTTP; a real site serves HTTPS and always sets it).
- ``COFFEE_MACHINE_FAILURES``: how many 503s the flaky endpoint gives before it succeeds (default 2).
- ``PARTNER_RATE_LIMIT`` / ``PARTNER_RATE_WINDOW``: requests per key per window in seconds (defaults 5 and 30).
"""

from __future__ import annotations

import csv
import fcntl
import hashlib
import hmac
import io
import json
import math
import os
import time
from base64 import b64decode
from binascii import Error as BinasciiError
from collections.abc import Iterator
from contextlib import contextmanager
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from flask import Blueprint, Flask, Response, current_app, request
from werkzeug.exceptions import HTTPException
from werkzeug.http import HTTP_STATUS_CODES

api = Blueprint("api", __name__, url_prefix="/api")

# ---- The café's data -----------------------------------------------------------------------------------------

# Prices are whole pence: money in floating point is a bad habit (0.1 + 0.2 != 0.3).
MENU_ITEMS: tuple[dict[str, Any], ...] = (
    {"id": "flat-white", "name": "Flat white", "category": "drinks", "price_pence": 320},
    {"id": "cafe-au-lait", "name": "Café au lait", "category": "drinks", "price_pence": 310},
    {"id": "tea", "name": "English breakfast tea", "category": "drinks", "price_pence": 250},
    {"id": "hot-chocolate", "name": "Hot chocolate", "category": "drinks", "price_pence": 350},
    {"id": "croissant", "name": "Croissant", "category": "food", "price_pence": 280},
    {"id": "carrot-cake", "name": "Carrot cake", "category": "food", "price_pence": 375},
    {"id": "creme-brulee", "name": "Crème brûlée", "category": "food", "price_pence": 450},
)
MENU_BY_ID = {item["id"]: item for item in MENU_ITEMS}
# When the menu last changed: the Last-Modified date. The menu is fixed, so this is too.
MENU_UPDATED = datetime(2026, 12, 1, 9, 0, 0, tzinfo=UTC)
MENU_MAX_AGE = 300  # seconds a cache may reuse the menu without asking again

# Today's special changes, so /api/special is a temporary (302) redirect to it.
TODAYS_SPECIAL = "carrot-cake"

# Order statuses, in the order they happen. Once the barista starts (preparing), it can't be changed or cancelled.
STATUSES = ("placed", "preparing", "ready", "collected")

# Loyalty members for the cookie sign-in. Practice data, not a secret: a real café would store hashed PINs.
LOYALTY_MEMBERS = {"sam": {"name": "Sam", "pin": "1234"}, "ali": {"name": "Ali", "pin": "2468"}}
SESSION_COOKIE = "cafe_session"
SESSION_MAX_AGE = 3600  # one hour

STAFF_ROTA = (
    {"day": "Monday", "barista": "Priya", "manager": "Tom"},
    {"day": "Tuesday", "barista": "Leo", "manager": "Tom"},
    {"day": "Wednesday", "barista": "Priya", "manager": "Mei"},
    {"day": "Thursday", "barista": "Leo", "manager": "Mei"},
    {"day": "Friday", "barista": "Priya", "manager": "Tom"},
)

FEEDBACK_MAX_BYTES = 1_000_000  # 1 MB, so a big upload gets 413 Content Too Large

# What a preflight says the browser may send. Exposed headers are the ones page scripts may read.
CORS_METHODS = "GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS"
CORS_HEADERS = "Content-Type, Authorization, X-API-Key, If-None-Match"
CORS_EXPOSE = "ETag, Location, Retry-After, X-RateLimit-Limit, X-RateLimit-Remaining"
CORS_MAX_AGE = 600


def _settings(app: Flask) -> None:
    """Read the settings from the environment, keeping anything create_app() was given (tests)."""
    env = os.environ.get
    defaults = {
        "CORS_ALLOWED_ORIGINS": env("CORS_ALLOWED_ORIGINS", "http://localhost:3000"),
        "CAFE_API_KEY": env("CAFE_API_KEY", "partner-key-123"),
        "CAFE_BARISTA_PASSWORD": env("CAFE_BARISTA_PASSWORD", "espresso"),
        "CAFE_MANAGER_PASSWORD": env("CAFE_MANAGER_PASSWORD", "flat-white"),
        "CAFE_KITCHEN_TOKEN": env("CAFE_KITCHEN_TOKEN", "kitchen-token-456"),
        "CAFE_SESSION_SECRET": env("CAFE_SESSION_SECRET", "practice-only-secret"),
        "CAFE_COOKIE_SECURE": env("CAFE_COOKIE_SECURE", "false").lower() in ("1", "true", "yes"),
        "COFFEE_MACHINE_FAILURES": int(env("COFFEE_MACHINE_FAILURES", "2")),
        "PARTNER_RATE_LIMIT": int(env("PARTNER_RATE_LIMIT", "5")),
        "PARTNER_RATE_WINDOW": int(env("PARTNER_RATE_WINDOW", "30")),
    }
    for key, value in defaults.items():
        app.config.setdefault(key, value)


# ---- Shared state, safe across gunicorn's worker processes ---------------------------------------------------


def _fresh_state() -> dict[str, Any]:
    return {
        "next_order_id": 1,
        "orders": [],
        "next_feedback_id": 1,
        "feedback": [],
        "sign_ins": 0,
        "sessions": {},
        "baskets": {},
        "coffee_machine": {},
        "rate_limits": {},
    }


@contextmanager
def _state() -> Iterator[dict[str, Any]]:
    """Lock, load, yield and (if it changed) save the API's state file."""
    path = Path(current_app.config["DATA_DIR"]) / "api-state.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path.with_suffix(".lock"), "a", encoding="utf-8") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        try:
            before = path.read_text(encoding="utf-8") if path.exists() else ""
            state = json.loads(before) if before else _fresh_state()
            yield state
            after = json.dumps(state, indent=2)
            if after != before:
                tmp = path.with_suffix(".tmp")
                tmp.write_text(after, encoding="utf-8")
                tmp.replace(path)
        finally:
            fcntl.flock(lock, fcntl.LOCK_UN)


# ---- Response helpers ----------------------------------------------------------------------------------------


def _json(data: Any, status: int = 200, headers: dict[str, str] | None = None) -> Response:
    """Pretty-printed JSON with real UTF-8 (not \\u00e9), ending in a newline so the shell prompt starts on its own line.

    ``application/json`` has no charset parameter: JSON is always UTF-8 (RFC 8259).
    """
    body = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    return Response(body, status=status, headers=headers, mimetype="application/json")


def _error(status: int, message: str, headers: dict[str, str] | None = None, **extra: Any) -> Response:
    """Every error has the same shape, so scripts can always read ``.message`` with jq."""
    return _json({"status": status, "error": HTTP_STATUS_CODES[status], "message": message, **extra}, status, headers)


def _no_store(response: Response) -> Response:
    """Private or one-time answers (sessions, baskets, staff data) must never be kept by any cache."""
    response.headers["Cache-Control"] = "no-store"
    return response


def _revalidate(response: Response) -> Response:
    """Orders change often: caches may keep them but must check the ETag with the café before each reuse."""
    response.set_etag(hashlib.sha256(response.get_data()).hexdigest()[:16])
    response.headers["Cache-Control"] = "no-cache"
    return response.make_conditional(request)


def _json_body(*types: str) -> dict[str, Any] | Response:
    """The request's JSON object, or the error response to send: 415 for the wrong type, 400 for broken JSON."""
    allowed = types or ("application/json",)
    if request.mimetype not in allowed:
        sent = request.mimetype or "no Content-Type"
        return _error(415, f"Send {' or '.join(allowed)} (you sent {sent}).", {"Accept": ", ".join(allowed)})
    try:
        body = json.loads(request.get_data(as_text=True) or "null")
    except ValueError as err:
        return _error(400, f"The body is not valid JSON: {err}.")
    if not isinstance(body, dict):
        return _error(422, "The body must be a JSON object, like {\"item\": \"tea\"}.")
    return body


def _www_authenticate(status: int, message: str, challenge: str) -> Response:
    """401 means "who are you?", so it must say how to authenticate in WWW-Authenticate (RFC 9110 §15.5.2)."""
    return _no_store(_error(status, message, {"WWW-Authenticate": challenge}))


# ---- Index -----------------------------------------------------------------------------------------------------


@api.get("/", strict_slashes=False)
def index():
    return _json(
        {
            "cafe": current_app.config["CAFE_NAME"],
            "links": {
                "menu": "/api/menu",
                "orders": "/api/orders",
                "special": "/api/special",
                "basket": "/api/basket",
                "coffee_machine": "/api/coffee-machine",
                "feedback": "/api/feedback",
            },
        }
    )


# ---- Menu: content negotiation and caching ------------------------------------------------------------------


def _menu_as(mimetype: str) -> str:
    if mimetype == "text/plain":
        lines = ["Learn Café menu", ""]
        lines += [f"{item['name']:<24}£{item['price_pence'] / 100:.2f}" for item in MENU_ITEMS]
        return "\n".join(lines) + "\n"
    if mimetype == "text/csv":
        out = io.StringIO()  # csv ends lines with CRLF, as RFC 4180 says
        writer = csv.writer(out)
        writer.writerow(("id", "name", "category", "price_pence"))
        writer.writerows((i["id"], i["name"], i["category"], i["price_pence"]) for i in MENU_ITEMS)
        return out.getvalue()
    return json.dumps({"currency": "GBP", "items": list(MENU_ITEMS)}, ensure_ascii=False, indent=2) + "\n"


def _cacheable(body: str, mimetype: str) -> Response:
    """The menu may be cached by anyone for 5 minutes, then revalidated with its ETag or Last-Modified date."""
    charset = "" if mimetype == "application/json" else "; charset=utf-8"
    response = Response(body, content_type=mimetype + charset)
    response.headers["Cache-Control"] = f"public, max-age={MENU_MAX_AGE}"
    response.expires = time.time() + MENU_MAX_AGE  # the HTTP/1.0 way; Cache-Control wins when both are sent
    response.last_modified = MENU_UPDATED
    response.set_etag(hashlib.sha256(response.get_data()).hexdigest()[:16])  # each format has its own ETag
    response.vary.add("Accept")
    # 304 Not Modified (no body) when If-None-Match matches the ETag, or If-Modified-Since isn't older.
    return response.make_conditional(request)


def _negotiate(*offered: str) -> str | None:
    if not request.headers.get("Accept"):
        return offered[0]  # no Accept header means "anything will do"
    return request.accept_mimetypes.best_match(offered)


@api.get("/menu")
def menu():
    offered = ("application/json", "text/plain", "text/csv")
    mimetype = _negotiate(*offered)
    if mimetype is None:
        return _error(406, f"The menu comes as {', '.join(offered)}.", available=list(offered))
    return _cacheable(_menu_as(mimetype), mimetype)


@api.get("/menu/<item_id>")
def menu_item(item_id: str):
    if item_id not in MENU_BY_ID:
        return _error(404, f"There is no {item_id!r} on the menu.")
    if _negotiate("application/json") is None:
        return _error(406, "Menu items come as application/json.", available=["application/json"])
    body = json.dumps(MENU_BY_ID[item_id], ensure_ascii=False, indent=2) + "\n"
    return _cacheable(body, "application/json")


# ---- Redirects -------------------------------------------------------------------------------------------------


def _redirect(status: int, location: str) -> Response:
    if request.query_string:
        location += "?" + request.query_string.decode()
    return _json({"status": status, "error": HTTP_STATUS_CODES[status], "location": location}, status, {"Location": location})


@api.get("/coffee-menu")
def old_menu():
    """The menu's old address. It has moved for good: 301 Moved Permanently (clients may update bookmarks)."""
    return _redirect(301, "/api/menu")


@api.get("/special")
def special():
    """Today's special changes daily, so this is 302 Found: keep using /api/special, don't remember the target."""
    return _redirect(302, f"/api/menu/{TODAYS_SPECIAL}")


@api.post("/checkout")
def checkout():
    """307 Temporary Redirect: while the new till is installed, orders go to /api/orders.

    Unlike 302, 307 promises the client repeats the same method and body (curl -L keeps the POST).
    """
    return _redirect(307, "/api/orders")


@api.route("/order", methods=["GET", "POST"])
def old_order():
    """308 Permanent Redirect: /api/order was renamed /api/orders for good, and a POST stays a POST.

    A 301 would let clients turn the POST into a GET (curl -L does), losing the order.
    """
    return _redirect(308, "/api/orders")


# ---- Orders: every method ------------------------------------------------------------------------------------


def _check_order_fields(body: dict[str, Any], required: tuple[str, ...]) -> str | None:
    """Return a 422 message if the (well-formed) JSON doesn't make sense as an order."""
    allowed = {"item", "quantity", "customer", "status"}
    unknown = sorted(set(body) - allowed)
    if unknown:
        return f"Unknown field(s): {', '.join(unknown)}. Orders have item, quantity and customer."
    missing = [f for f in required if f not in body]
    if missing:
        return f"Missing field(s): {', '.join(missing)}."
    if "item" in body and body["item"] not in MENU_BY_ID:
        return f"item must be one of: {', '.join(MENU_BY_ID)}."
    if "quantity" in body:
        q = body["quantity"]
        if not isinstance(q, int) or isinstance(q, bool) or not 1 <= q <= 10:
            return "quantity must be a whole number from 1 to 10."
    if "customer" in body:
        c = body["customer"]
        if not isinstance(c, str) or not c.strip() or len(c) > 40:
            return "customer must be a name of 1 to 40 characters."
    if "status" in body and body["status"] not in STATUSES:
        return f"status must be one of: {', '.join(STATUSES)}."
    return None


def _priced(order: dict[str, Any]) -> dict[str, Any]:
    order["total_pence"] = MENU_BY_ID[order["item"]]["price_pence"] * order["quantity"]
    return order


def _find(state: dict[str, Any], order_id: int) -> dict[str, Any] | None:
    return next((o for o in state["orders"] if o["id"] == order_id), None)


@api.get("/orders")
def list_orders():
    status = request.args.get("status")
    if status is not None and status not in STATUSES:
        return _error(400, f"status must be one of: {', '.join(STATUSES)}.")
    with _state() as state:
        orders = [o for o in state["orders"] if status is None or o["status"] == status]
    return _revalidate(_json({"orders": orders}))


@api.post("/orders")
def place_order():
    body = _json_body()
    if isinstance(body, Response):
        return body
    if "status" in body:
        return _error(422, "New orders always start as placed; leave status out.")
    problem = _check_order_fields(body, ("item", "customer"))
    if problem:
        return _error(422, problem)
    with _state() as state:
        order = _priced(
            {
                "id": state["next_order_id"],
                "item": body["item"],
                "quantity": body.get("quantity", 1),
                "customer": body["customer"].strip(),
                "status": "placed",
            }
        )
        state["next_order_id"] += 1
        state["orders"].append(order)
    # 201 Created, and Location says where the new order lives.
    return _json(order, 201, {"Location": f"/api/orders/{order['id']}"})


@api.get("/orders/<int:order_id>")
def get_order(order_id: int):
    with _state() as state:
        order = _find(state, order_id)
    if order is None:
        return _error(404, f"There is no order {order_id}.")
    return _revalidate(_json(order))


@api.put("/orders/<int:order_id>")
def replace_order(order_id: int):
    """PUT replaces the whole order, so every field must be sent (missing ones aren't kept)."""
    body = _json_body()
    if isinstance(body, Response):
        return body
    if "status" in body:
        return _error(422, "PUT changes item, quantity and customer; use PATCH to change status.")
    problem = _check_order_fields(body, ("item", "quantity", "customer"))
    if problem:
        return _error(422, problem)
    with _state() as state:
        order = _find(state, order_id)
        if order is None:
            return _error(404, f"There is no order {order_id}.")
        if order["status"] != "placed":
            return _error(409, f"Order {order_id} is already {order['status']}, so it can't be changed.")
        order.update(item=body["item"], quantity=body["quantity"], customer=body["customer"].strip())
        _priced(order)
    return _json(order)


@api.patch("/orders/<int:order_id>")
def update_order(order_id: int):
    """PATCH changes only the fields sent: a new quantity, say, or the next status."""
    body = _json_body("application/json", "application/merge-patch+json")
    if isinstance(body, Response):
        return body
    if not body:
        return _error(422, "Send at least one field to change: item, quantity, customer or status.")
    problem = _check_order_fields(body, ())
    if problem:
        return _error(422, problem)
    with _state() as state:
        order = _find(state, order_id)
        if order is None:
            return _error(404, f"There is no order {order_id}.")
        changes_order = any(f in body for f in ("item", "quantity", "customer"))
        if changes_order and order["status"] != "placed":
            return _error(409, f"Order {order_id} is already {order['status']}, so it can't be changed.")
        if "status" in body and STATUSES.index(body["status"]) < STATUSES.index(order["status"]):
            return _error(409, f"Order {order_id} is already {order['status']}; it can't go back to {body['status']}.")
        for field in ("item", "quantity", "status"):
            if field in body:
                order[field] = body[field]
        if "customer" in body:
            order["customer"] = body["customer"].strip()
        _priced(order)
    return _json(order)


@api.delete("/orders/<int:order_id>")
def cancel_order(order_id: int):
    """DELETE cancels: 204 No Content. Deleting again gives 404, but the café ends up the same (idempotent)."""
    with _state() as state:
        order = _find(state, order_id)
        if order is None:
            return _error(404, f"There is no order {order_id}.")
        if order["status"] != "placed":
            return _error(409, f"Order {order_id} is already {order['status']}, so it can't be cancelled.")
        state["orders"].remove(order)
    return Response(status=204)


# ---- Cookies and a session -----------------------------------------------------------------------------------


def _session_id(state: dict[str, Any], member: str) -> str:
    """A session id the client can't guess or forge.

    Real apps use ``secrets.token_urlsafe(32)``. This one is an HMAC of a counter, keyed by CAFE_SESSION_SECRET, so it
    is just as unguessable to anyone without the secret, but the same on every fresh café: Lab output matches.
    """
    state["sign_ins"] += 1
    message = f"{state['sign_ins']}:{member}".encode()
    return hmac.new(current_app.config["CAFE_SESSION_SECRET"].encode(), message, hashlib.sha256).hexdigest()[:32]


def _session_member(state: dict[str, Any]) -> str | None:
    session = state["sessions"].get(request.cookies.get(SESSION_COOKIE, ""))
    if session is None or session["expires_at"] < time.time():
        return None
    return session["member"]


# There's no registered scheme for "sign in with a form and a cookie", so the challenge names the sign-in route.
LOYALTY_CHALLENGE = f'Cookie realm="Learn Cafe loyalty", form-action="/api/loyalty/sign-in", cookie-name="{SESSION_COOKIE}"'


def _not_signed_in() -> Response:
    return _www_authenticate(401, "Sign in first: POST /api/loyalty/sign-in.", LOYALTY_CHALLENGE)


@api.post("/loyalty/sign-in")
def sign_in():
    body = _json_body()
    if isinstance(body, Response):
        return body
    member = LOYALTY_MEMBERS.get(str(body.get("member", "")).lower())
    if member is None or body.get("pin") != member["pin"]:
        # Don't say which part was wrong: that would help someone guessing.
        return _www_authenticate(401, "That member and PIN don't match.", LOYALTY_CHALLENGE)
    with _state() as state:
        session_id = _session_id(state, member["name"])
        state["sessions"][session_id] = {"member": member["name"], "expires_at": time.time() + SESSION_MAX_AGE}
    response = _no_store(_json({"member": member["name"], "signed_in": True}))
    # The session cookie's attributes:
    #   HttpOnly  page scripts can't read it, so an injected script can't steal the session
    #   SameSite  Lax: not sent on cross-site POSTs, a defence against cross-site request forgery
    #   Path      sent only to /api/ addresses
    #   Max-Age   kept for an hour, then thrown away (werkzeug adds the equivalent Expires date for old clients)
    #   Secure    HTTPS only; off by default here because the practice café is plain HTTP (CAFE_COOKIE_SECURE)
    response.set_cookie(
        SESSION_COOKIE,
        session_id,
        max_age=SESSION_MAX_AGE,
        path="/api",
        httponly=True,
        samesite="Lax",
        secure=current_app.config["CAFE_COOKIE_SECURE"],
    )
    return response


@api.post("/loyalty/sign-out")
def sign_out():
    with _state() as state:
        state["sessions"].pop(request.cookies.get(SESSION_COOKIE, ""), None)
    response = _no_store(Response(status=204))
    # Clearing a cookie means setting it again, empty, with Max-Age=0 and the same Path.
    response.delete_cookie(
        SESSION_COOKIE, path="/api", httponly=True, samesite="Lax", secure=current_app.config["CAFE_COOKIE_SECURE"]
    )
    return response


@api.get("/loyalty/me")
def me():
    with _state() as state:
        member = _session_member(state)
    if member is None:
        return _not_signed_in()
    return _no_store(_json({"member": member, "signed_in": True}))


def _basket(state: dict[str, Any], member: str) -> dict[str, Any]:
    items = state["baskets"].get(member, [])
    total = sum(MENU_BY_ID[i["item"]]["price_pence"] * i["quantity"] for i in items)
    return {"member": member, "items": items, "total_pence": total}


@api.get("/basket")
def get_basket():
    with _state() as state:
        member = _session_member(state)
        basket = _basket(state, member) if member else None
    if basket is None:
        return _not_signed_in()
    return _no_store(_json(basket))


@api.post("/basket")
def add_to_basket():
    with _state() as state:
        member = _session_member(state)
    if member is None:
        return _not_signed_in()
    body = _json_body()
    if isinstance(body, Response):
        return body
    problem = _check_order_fields(body, ("item",))
    if problem or "customer" in body or "status" in body:
        return _error(422, problem or "A basket item has item and quantity only.")
    with _state() as state:
        state["baskets"].setdefault(member, []).append({"item": body["item"], "quantity": body.get("quantity", 1)})
        basket = _basket(state, member)
    return _no_store(_json(basket))


@api.delete("/basket")
def empty_basket():
    with _state() as state:
        member = _session_member(state)
        if member:
            state["baskets"].pop(member, None)
    if member is None:
        return _not_signed_in()
    return _no_store(Response(status=204))


# ---- Authentication: an API key, Basic and Bearer ------------------------------------------------------------


@api.get("/partner/orders")
def partner_orders():
    """The delivery partner collects ready orders. It sends its API key in X-API-Key, and is rate limited."""
    key = request.headers.get("X-API-Key", "")
    if not hmac.compare_digest(key.encode(), current_app.config["CAFE_API_KEY"].encode()):
        # API keys have no registered auth scheme, so this challenge names the header to use.
        message = "Send your API key in the X-API-Key header." if not key else "That API key isn't valid."
        return _www_authenticate(401, message, 'ApiKey realm="Learn Cafe partners", header="X-API-Key"')
    limit, window = current_app.config["PARTNER_RATE_LIMIT"], current_app.config["PARTNER_RATE_WINDOW"]
    now = time.time()
    with _state() as state:
        bucket = state["rate_limits"].get("partner")
        if bucket is None or now >= bucket["window_ends"]:
            bucket = {"count": 0, "window_ends": now + window}
        bucket["count"] += 1
        state["rate_limits"]["partner"] = bucket
        ready = [o for o in state["orders"] if o["status"] == "ready"]
    remaining = max(limit - bucket["count"], 0)
    headers = {"X-RateLimit-Limit": str(limit), "X-RateLimit-Remaining": str(remaining)}
    if bucket["count"] > limit:
        wait = math.ceil(bucket["window_ends"] - now)
        headers["Retry-After"] = str(wait)  # seconds until the window starts again
        return _no_store(_error(429, f"Only {limit} requests every {window} seconds. Try again in {wait} seconds.", headers))
    return _no_store(_json({"orders": ready}, headers=headers))


def _basic_user() -> str | None:
    """The staff member named by a valid ``Authorization: Basic base64(user:password)`` header, if any.

    Base64 is an encoding, not encryption: anyone who sees the header can decode the password. Only send it over HTTPS.
    """
    scheme, _, value = request.headers.get("Authorization", "").partition(" ")
    if scheme.lower() != "basic":
        return None
    try:
        user, _, password = b64decode(value, validate=True).decode().partition(":")
    except (BinasciiError, UnicodeDecodeError):
        return None
    passwords = {
        "barista": current_app.config["CAFE_BARISTA_PASSWORD"],
        "manager": current_app.config["CAFE_MANAGER_PASSWORD"],
    }
    expected = passwords.get(user)
    if expected is None or not hmac.compare_digest(password.encode(), expected.encode()):
        return None
    return user


BASIC_CHALLENGE = 'Basic realm="Learn Cafe staff", charset="UTF-8"'


@api.get("/staff/rota")
def staff_rota():
    """Any member of staff may see the rota (Basic auth)."""
    if _basic_user() is None:
        return _www_authenticate(401, "Staff only: sign in with Basic auth (curl -u user:password).", BASIC_CHALLENGE)
    return _no_store(_json({"rota": list(STAFF_ROTA)}))


@api.get("/staff/takings")
def staff_takings():
    """Only the manager may see the takings: a barista is known (authenticated) but not allowed (403)."""
    user = _basic_user()
    if user is None:
        return _www_authenticate(401, "Staff only: sign in with Basic auth (curl -u user:password).", BASIC_CHALLENGE)
    if user != "manager":
        return _no_store(_error(403, f"Signed in as {user}, but only the manager can see the takings."))
    with _state() as state:
        orders = state["orders"]
        takings = {"orders": len(orders), "takings_pence": sum(o["total_pence"] for o in orders)}
    return _no_store(_json(takings))


@api.get("/kitchen/queue")
def kitchen_queue():
    """The kitchen screen shows orders still to make. It sends ``Authorization: Bearer <token>`` (RFC 6750)."""
    scheme, _, token = request.headers.get("Authorization", "").partition(" ")
    challenge = 'Bearer realm="Learn Cafe kitchen"'
    if scheme.lower() != "bearer" or not token:
        return _www_authenticate(401, "Send the kitchen's token: Authorization: Bearer <token>.", challenge)
    if not hmac.compare_digest(token.encode(), current_app.config["CAFE_KITCHEN_TOKEN"].encode()):
        return _www_authenticate(401, "That token isn't valid.", challenge + ', error="invalid_token"')
    with _state() as state:
        queue = [o for o in state["orders"] if o["status"] in ("placed", "preparing")]
    return _no_store(_json({"queue": queue}))


# ---- Failing on purpose: retries, timeouts and a server error -----------------------------------------------


@api.get("/coffee-machine")
def coffee_machine():
    """Deliberately flaky, for retry practice: 503 + Retry-After for the first COFFEE_MACHINE_FAILURES calls,
    then 200 once, then the cycle starts again. Each ``?client=<name>`` has its own count, so it's predictable.
    """
    client = request.args.get("client", "everyone")[:40]
    failures = current_app.config["COFFEE_MACHINE_FAILURES"]
    with _state() as state:
        attempt = state["coffee_machine"].get(client, 0) + 1
        state["coffee_machine"][client] = 0 if attempt > failures else attempt
    if attempt <= failures:
        message = "The coffee machine is warming up. Try again in 1 second."
        return _no_store(_error(503, message, {"Retry-After": "1"}, attempt=attempt))
    return _no_store(_json({"status": "ready", "message": "The coffee machine is ready.", "attempt": attempt}))


@api.get("/coffee-machine/brew")
def brew():
    """A slow answer, for timing requests (curl -w) and timeouts (curl --max-time): waits ?seconds= (0 to 10)."""
    try:
        seconds = float(request.args.get("seconds", "2"))
    except ValueError:
        seconds = -1
    if not 0 <= seconds <= 10:
        return _error(400, "seconds must be a number from 0 to 10.")
    time.sleep(seconds)
    return _no_store(_json({"status": "brewed", "seconds": seconds}))


@api.get("/reports/today")
def todays_report():
    """The end-of-day report has a bug, on purpose: it always fails, so there's a real 500 to look at.

    The client gets a short 500 message; the details (the traceback) go only to the server's log.
    """
    raise RuntimeError("the end-of-day report divides by the number of tills, which is not set (deliberate bug)")


# ---- Sending forms and files ---------------------------------------------------------------------------------


@api.post("/feedback")
def send_feedback():
    """Feedback comes from a form: urlencoded (curl -d / --data-urlencode) or multipart with a photo (curl -F)."""
    form_types = ("application/x-www-form-urlencoded", "multipart/form-data")
    if request.mimetype not in form_types:
        return _error(415, f"Send a form: {' or '.join(form_types)}.", {"Accept": ", ".join(form_types)})
    request.max_content_length = FEEDBACK_MAX_BYTES  # bigger bodies get 413 Content Too Large
    message = request.form.get("message", "").strip()
    rating = request.form.get("rating")
    if not message or len(message) > 500:
        return _error(422, "message is required (up to 500 characters).")
    if rating is not None and rating not in ("1", "2", "3", "4", "5"):
        return _error(422, "rating must be a whole number from 1 to 5.")
    photo = request.files.get("photo")
    photo_info = None
    if photo is not None:
        photo_info = {"filename": photo.filename, "content_type": photo.mimetype, "bytes": len(photo.read())}
    with _state() as state:
        feedback = {
            "id": state["next_feedback_id"],
            "message": message,
            "rating": int(rating) if rating else None,
            "photo": photo_info,
        }
        state["next_feedback_id"] += 1
        state["feedback"].append(feedback)
    return _json(feedback, 201, {"Location": f"/api/feedback/{feedback['id']}"})


@api.get("/feedback")
def list_feedback():
    with _state() as state:
        return _json({"feedback": state["feedback"]})


@api.get("/feedback/<int:feedback_id>")
def get_feedback(feedback_id: int):
    with _state() as state:
        feedback = next((f for f in state["feedback"] if f["id"] == feedback_id), None)
    if feedback is None:
        return _error(404, f"There is no feedback {feedback_id}.")
    return _json(feedback)


# ---- Practice helper -----------------------------------------------------------------------------------------


@api.post("/reset")
def reset():
    """Practice only: forget every API order, session, basket, count and limit, so a Lab starts afresh."""
    with _state() as state:
        state.clear()
        state.update(_fresh_state())
    return Response(status=204)


# ---- Errors and CORS -------------------------------------------------------------------------------------------


@api.errorhandler(Exception)
def api_error(err: Exception):
    if isinstance(err, HTTPException):
        return _http_error(err)
    current_app.logger.exception("Unhandled error in %s %s", request.method, request.path)
    # Never send the traceback: it can leak code, paths and secrets.
    return _error(500, "Something went wrong in the café. It has been logged.")


def _http_error(err: HTTPException) -> Response:
    code = err.code or 500
    messages = {
        404: f"There is nothing at {request.path}. Try GET /api/ for the list.",
        405: f"{request.method} isn't allowed on {request.path}.",
        413: f"That's too big: the limit is {FEEDBACK_MAX_BYTES} bytes.",
    }
    headers = {}
    if code == 405 and getattr(err, "valid_methods", None):
        headers["Allow"] = ", ".join(err.valid_methods)
    return _error(code, messages.get(code, err.description or ""), headers)


def _is_api_path() -> bool:
    return request.path == "/api" or request.path.startswith("/api/")


def _allowed_origins() -> list[str]:
    return [o.strip().rstrip("/") for o in current_app.config["CORS_ALLOWED_ORIGINS"].split(",") if o.strip()]


def _preflight():
    """A browser asks first (OPTIONS + Access-Control-Request-Method) before a cross-origin request that isn't
    "simple": a PUT, PATCH or DELETE, a JSON body, or an Authorization or X-API-Key header.
    The CORS headers themselves are added in _cors below; an origin that isn't allowed gets none, and is blocked.
    """
    if _is_api_path() and request.method == "OPTIONS" and "Access-Control-Request-Method" in request.headers:
        return Response(status=204)
    return None


def _cors(response: Response) -> Response:
    """Tell browsers which other origins (scheme + host + port) may read the API's answers.

    CORS is enforced by browsers, not servers: curl ignores it, and a blocked request still reaches the café.
    Credentials (the loyalty cookie, or Authorization) are only shared with an origin named exactly, with
    Access-Control-Allow-Credentials: true. The wildcard ``*`` is never allowed with credentials, so with ``*`` in
    CORS_ALLOWED_ORIGINS any origin can read public answers, but no browser will send its cookies.
    """
    if not _is_api_path():
        return response
    response.vary.add("Origin")  # the answer depends on Origin, so shared caches must keep one copy per origin
    origin = request.headers.get("Origin")
    if not origin:
        return response
    allowed = _allowed_origins()
    if origin.rstrip("/") in allowed:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Credentials"] = "true"
    elif "*" in allowed:
        response.headers["Access-Control-Allow-Origin"] = "*"
    else:
        return response  # not allowed: no CORS headers, so the browser won't let the page read the answer
    if request.method == "OPTIONS" and "Access-Control-Request-Method" in request.headers:
        response.headers["Access-Control-Allow-Methods"] = CORS_METHODS
        response.headers["Access-Control-Allow-Headers"] = CORS_HEADERS
        response.headers["Access-Control-Max-Age"] = str(CORS_MAX_AGE)  # cache this preflight for 10 minutes
    else:
        response.headers["Access-Control-Expose-Headers"] = CORS_EXPOSE
    return response


def _no_body_no_type(response: Response) -> Response:
    """An empty answer (204, 304, OPTIONS) has no body, so it gets no Content-Type to describe one."""
    if _is_api_path() and (response.status_code in (204, 304) or (request.method == "OPTIONS" and not response.get_data())):
        del response.headers["Content-Type"]
    return response


def _api_not_found(err: HTTPException):
    """404 and 405 for /api/ addresses that match no route get JSON; everything else keeps Flask's own page."""
    if _is_api_path():
        return _http_error(err)
    return err


def init_app(app: Flask) -> None:
    """Add the API to the café. Nothing outside /api/ changes."""
    _settings(app)
    app.register_blueprint(api)
    app.before_request(_preflight)
    app.after_request(_cors)
    app.after_request(_no_body_no_type)
    app.register_error_handler(404, _api_not_found)
    app.register_error_handler(405, _api_not_found)
