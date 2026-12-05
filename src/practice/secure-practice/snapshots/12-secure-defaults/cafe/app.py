"""The Learn Café's ordering API.

Anyone:           GET /menu, GET /menu/search?q=latte, POST /login (the PUBLIC list below)
Logged in:        everything else, such as POST /orders, GET /orders/{order_id}, GET /orders/{order_id}/receipt
Staff only:       GET /kitchen, the screen in the kitchen showing the orders to make

Log in with POST /login, then send the token it gives you in every request as "Authorization: Bearer <token>".
"""

import html
from datetime import UTC, datetime

from fastapi import Depends, FastAPI, Header, Request, Response
from fastapi.responses import HTMLResponse, PlainTextResponse

from cafe import db, limits, tokens
from cafe.data import starting_orders
from cafe.models import Login, Menu, MenuItem, Money, NewOrder, Order, Token
from cafe.passwords import check_password, hash_password
from cafe.problems import Problem, add_problem_handlers

# The only endpoints anyone can use without logging in.
PUBLIC = {"/menu", "/menu/search", "/login"}


def login_required_unless_public(request: Request, authorization: str | None = Header(None)) -> None:
    """Secure by default: every endpoint needs a login, unless it's on the PUBLIC list. A new endpoint is safe even
    if whoever writes it forgets about logins, and making one public is a choice someone has to write down."""
    if request.scope["route"].path not in PUBLIC:
        current_account(authorization)


app = FastAPI(title="Learn Café API", dependencies=[Depends(login_required_unless_public)])
add_problem_handlers(app)
orders = starting_orders()

# Only answer requests from this computer ("testclient" is FastAPI's test client), even if someone starts the
# server another way.
LOOPBACK = {"127.0.0.1", "::1", "testclient"}


@app.middleware("http")
async def this_computer_only(request: Request, call_next):
    if request.client is None or request.client.host not in LOOPBACK:
        return PlainTextResponse("The café only answers requests from this computer.", status_code=403)
    return await call_next(request)


# Headers that tell browsers to take the safe choice wherever they have one.
SAFE_HEADERS = {
    "X-Content-Type-Options": "nosniff",  # believe the Content-Type; never guess that text is a script
    "X-Frame-Options": "DENY",  # no other website may show these pages inside its own
    "Referrer-Policy": "no-referrer",  # don't tell other websites which of our pages a link was on
    "Cache-Control": "no-store",  # don't keep copies of answers, which may be someone's order
}
# A page may load nothing and run no scripts, so even a note that slipped through escaping can't run. (The /docs
# pages load FastAPI's documentation viewer, so they're left out.)
CONTENT_SECURITY_POLICY = "default-src 'none'; frame-ancestors 'none'"


@app.middleware("http")
async def safe_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.update(SAFE_HEADERS)
    if not request.url.path.startswith("/docs"):
        response.headers["Content-Security-Policy"] = CONTENT_SECURITY_POLICY
    return response


def current_account(authorization: str | None = Header(None)) -> dict:
    """Who's asking: the account whose token came in the Authorization header. 401 if there isn't a valid one."""
    scheme, _, token = (authorization or "").partition(" ")
    account_id = tokens.verify(token) if scheme.lower() == "bearer" else None
    rows = db.query("SELECT id, name, role FROM accounts WHERE id = ?", (account_id,)) if account_id else []
    if not rows:
        raise Problem(
            401,
            "login-needed",
            "Please log in",
            "Log in with POST /login, then send the token it gives you as 'Authorization: Bearer <token>'.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    account_id, name, role = rows[0]
    return {"id": account_id, "name": name, "role": role}


def staff_only(account: dict = Depends(current_account)) -> dict:
    if account["role"] != "staff":
        raise Problem(403, "staff-only", "Staff only", "Only the café's staff can see this.")
    return account


def menu_item(row: tuple) -> MenuItem:
    item_id, name, price_pence = row
    return MenuItem(id=item_id, name=name, price=Money.from_pence(price_pence))


def names_and_prices() -> dict:
    return {item_id: (name, price) for item_id, name, price in db.query("SELECT id, name, price_pence FROM menu")}


def to_order(order: dict) -> Order:
    menu, lines, total = names_and_prices(), [], 0
    for line in order["lines"]:
        name, price = menu[line["item_id"]]
        total += price * line["quantity"]
        lines.append({**line, "name": name, "line_total": Money.from_pence(price * line["quantity"])})
    return Order(**{**order, "lines": lines, "total": Money.from_pence(total)})


def find_order(order_id: int, account: dict) -> dict:
    """One of this account's orders. Being logged in isn't enough: the order must be yours."""
    order = orders.get(order_id)
    # Someone else's order gets the same 404 as a missing one, so nobody can find out which order ids exist.
    if order is None or order["customer_id"] != account["id"]:
        raise Problem(404, "order-not-found", "Order not found", f"You have no order {order_id}.")
    return order


@app.get("/menu", response_model=Menu)
def list_menu():
    rows = db.query("SELECT id, name, price_pence FROM menu WHERE available = 1")
    return Menu(items=[menu_item(row) for row in rows])


@app.get("/menu/search", response_model=Menu)
def search_menu(q: str):
    """Menu items whose name has q in it, such as ?q=latte."""
    # q goes in as a parameter (the ?), never pasted into the SQL, so the database treats it as data, not code.
    rows = db.query("SELECT id, name, price_pence FROM menu WHERE available = 1 AND name LIKE ?", (f"%{q}%",))
    return Menu(items=[menu_item(row) for row in rows])


# Checked when the email isn't known, so a login takes as long whether or not the account exists.
NOBODY = hash_password("there is no account with this email")


@app.post("/login", response_model=Token)
def login(details: Login):
    key = details.email.strip().lower()
    if wait := limits.retry_after(key):
        # 429 Too Many Requests, and Retry-After says how many seconds to wait before trying again.
        raise Problem(
            429,
            "too-many-attempts",
            "Too many login attempts",
            f"Too many wrong passwords for this email. Try again in {wait} seconds.",
            headers={"Retry-After": str(wait)},
        )
    rows = db.query("SELECT id, password_hash FROM accounts WHERE email = ?", (details.email,))
    account_id, password_hash = rows[0] if rows else (None, NOBODY)
    if not check_password(details.password, password_hash) or account_id is None:
        limits.failed(key)
        # The same answer whichever part was wrong, so it never tells an attacker which emails have accounts.
        raise Problem(401, "login-failed", "Login failed", "The email or password is wrong.")
    limits.succeeded(key)
    return Token(token=tokens.sign(account_id))


@app.post("/orders", status_code=201, response_model=Order)
def place_order(new_order: NewOrder, response: Response, account: dict = Depends(current_account)):
    on_menu = {row[0] for row in db.query("SELECT id FROM menu WHERE available = 1")}
    for n, line in enumerate(new_order.lines):
        if line.item_id not in on_menu:
            raise Problem(
                422,
                "unknown-menu-item",
                "Unknown menu item",
                f"There's no menu item called '{line.item_id}'. GET /menu lists everything you can order.",
                errors=[{"pointer": f"#/lines/{n}/item_id", "detail": "Not on the menu"}],
            )
    order_id = max(orders, default=0) + 1
    orders[order_id] = {
        "id": order_id,
        "customer_id": account["id"],
        "lines": [line.model_dump() for line in new_order.lines],
        "note": new_order.note,
        "status": "placed",
        "placed_at": datetime.now(UTC).replace(microsecond=0),
    }
    response.headers["Location"] = f"/orders/{order_id}"
    return to_order(orders[order_id])


@app.get("/orders/{order_id}", response_model=Order)
def get_order(order_id: int, account: dict = Depends(current_account)):
    return to_order(find_order(order_id, account))


@app.get("/orders/{order_id}/receipt", response_class=PlainTextResponse)
def receipt(order_id: int, account: dict = Depends(current_account)):
    """A plain-text receipt for an order, for the customer to print or save."""
    order = to_order(find_order(order_id, account))
    customer = db.query("SELECT name FROM accounts WHERE id = ?", (order.customer_id,))[0][0]
    lines = [f"Learn Café: order {order.id} for {customer}"]
    lines += [f"{line.quantity} x {line.name}: £{line.line_total.amount}" for line in order.lines]
    lines += [f"Total: £{order.total.amount}"]
    return "\n".join(lines) + "\n"


@app.get("/kitchen", response_class=HTMLResponse)
def kitchen(account: dict = Depends(staff_only)):
    """The kitchen screen: a web page of the orders still to make, with the customers' notes.

    A customer wrote each note, so everything is escaped before it goes in the page: html.escape turns < > & " '
    into &lt; &gt; &amp; &quot; &#x27;, so the browser shows them as text instead of running them as HTML."""
    menu, rows = names_and_prices(), []
    for order in orders.values():
        if order["status"] in ("placed", "brewing"):
            items = ", ".join(
                f"{line['quantity']} x {html.escape(menu[line['item_id']][0])}" for line in order["lines"]
            )
            note = f"<p>Note: {html.escape(order['note'])}</p>" if order["note"] else ""
            rows.append(f"<li><h2>Order {order['id']}</h2><p>{items}</p>{note}</li>")
    return (
        '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Kitchen</title></head>'
        f"<body><h1>Orders to make</h1><ul>{''.join(rows)}</ul></body></html>\n"
    )
