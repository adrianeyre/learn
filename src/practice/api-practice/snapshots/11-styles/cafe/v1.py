"""Version 1 of the café's API, under /v1. It's deprecated: it still works, but every response says when it will
stop (the Sunset header) and where to go instead (the Link header). Version 2 is in cafe/v2.py."""

from datetime import UTC, datetime
from typing import Literal

from fastapi import APIRouter, Depends, Header, Query, Response

from cafe import events, idempotency
from cafe.data import CUSTOMERS, MENU, starting_orders
from cafe.models import (
    Customer,
    CustomerDetails,
    Menu,
    MenuItem,
    Money,
    NewOrder,
    Order,
    OrderPage,
    Status,
    StatusChange,
)
from cafe.pages import page_of
from cafe.problems import Problem

orders = starting_orders()


def deprecation_headers(response: Response):
    response.headers["Deprecation"] = "@1796083200"  # 1 December 2026, as seconds since 1970 (RFC 9745)
    response.headers["Sunset"] = "Wed, 30 Jun 2027 23:59:59 GMT"  # when /v1 stops working (RFC 8594)
    response.headers["Link"] = '</v2>; rel="successor-version"'


router = APIRouter(prefix="/v1", tags=["v1"], deprecated=True, dependencies=[Depends(deprecation_headers)])

# Where an order can go next: placed → brewing → ready → collected.
NEXT_STATUS = {"placed": "brewing", "brewing": "ready", "ready": "collected"}


def find_order(order_id: int) -> dict:
    if order_id not in orders:
        raise Problem(
            404,
            "order-not-found",
            "Order not found",
            f"There's no order {order_id}. Check the id, or list orders with GET /orders.",
        )
    return orders[order_id]


def menu_item(item_id: str) -> MenuItem:
    item = MENU[item_id]
    return MenuItem(id=item_id, name=item["name"], price=Money.from_pence(item["price_pence"]))


def to_order(order: dict) -> Order:
    lines, total = [], 0
    for line in order["lines"]:
        pence = MENU[line["item_id"]]["price_pence"] * line["quantity"]
        total += pence
        lines.append({**line, "name": MENU[line["item_id"]]["name"], "line_total": Money.from_pence(pence)})
    return Order(**{**order, "lines": lines, "total": Money.from_pence(total)})


@router.get("/menu", response_model=Menu)
def list_menu():
    return Menu(items=[menu_item(item_id) for item_id in MENU])


@router.get("/menu/{item_id}", response_model=MenuItem)
def get_menu_item(item_id: str):
    if item_id not in MENU:
        raise Problem(
            404,
            "menu-item-not-found",
            "Menu item not found",
            f"There's no menu item called '{item_id}'. GET /menu lists everything you can order.",
        )
    return menu_item(item_id)


@router.get("/orders", response_model=OrderPage)
def list_orders(
    limit: int = Query(10, ge=1, le=50, description="How many orders on each page"),
    cursor: str | None = Query(None, description="Where to carry on from: copy it from the last page's next link"),
    status: Status | None = Query(None, description="Only orders with this status"),
    customer_id: str | None = Query(None, description="Only this customer's orders"),
    sort: Literal["placed_at", "-placed_at"] = Query("-placed_at", description="-placed_at is newest first"),
):
    matching = [
        o
        for o in orders.values()
        if (status is None or o["status"] == status) and (customer_id is None or o["customer_id"] == customer_id)
    ]
    filters = {"status": status, "customer_id": customer_id, "sort": None if sort == "-placed_at" else sort}
    items, next_url = page_of(matching, "/v1/orders", limit, cursor, newest_first=sort == "-placed_at", **filters)
    return OrderPage(items=[to_order(o) for o in items], next=next_url)


@router.post("/orders", status_code=201, response_model=Order)
def place_order(
    new_order: NewOrder,
    response: Response,
    idempotency_key: str | None = Header(None, max_length=100, description="A new, unique key for each new order"),
):
    body = new_order.model_dump()
    if (order_id := idempotency.already_made(idempotency_key, body)) is not None:
        response.headers["Location"] = f"/v1/orders/{order_id}"
        response.headers["Idempotent-Replayed"] = "true"
        return to_order(orders[order_id])
    for n, line in enumerate(new_order.lines):
        if line.item_id not in MENU:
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
        "customer_id": new_order.customer_id,
        "lines": [line.model_dump() for line in new_order.lines],
        "status": "placed",
        "placed_at": datetime.now(UTC).replace(microsecond=0),
        "till": "API",
    }
    idempotency.remember(idempotency_key, body, order_id)
    events.publish("cafe.order.placed", "/orders", f"order-{order_id}", {"order_id": order_id, **body})
    response.headers["Location"] = f"/v1/orders/{order_id}"
    return to_order(orders[order_id])


@router.get("/orders/{order_id}", response_model=Order)
def get_order(order_id: int):
    return to_order(find_order(order_id))


@router.patch("/orders/{order_id}", response_model=Order)
def update_order(order_id: int, change: StatusChange):
    order = find_order(order_id)
    if change.status != NEXT_STATUS.get(order["status"]):
        raise Problem(
            409,
            "status-change-not-allowed",
            "That status change isn't allowed",
            f"Order {order_id} is {order['status']}, so it can't move to {change.status}. "
            "Orders go placed → brewing → ready → collected, one step at a time.",
        )
    order["status"] = change.status
    return to_order(order)


@router.delete("/orders/{order_id}", status_code=204)
def cancel_order(order_id: int):
    if find_order(order_id)["status"] == "collected":
        raise Problem(
            409,
            "order-already-collected",
            "Order already collected",
            f"Order {order_id} has been collected, so it can't be cancelled.",
        )
    del orders[order_id]


@router.get("/customers/{customer_id}", response_model=Customer)
def get_customer(customer_id: str):
    if customer_id not in CUSTOMERS:
        raise Problem(404, "customer-not-found", "Customer not found", f"There's no customer {customer_id}.")
    return Customer(id=customer_id, **CUSTOMERS[customer_id])


@router.put("/customers/{customer_id}", response_model=Customer)
def replace_customer(customer_id: str, details: CustomerDetails, response: Response):
    response.status_code = 200 if customer_id in CUSTOMERS else 201
    CUSTOMERS[customer_id] = details.model_dump()
    return Customer(id=customer_id, **CUSTOMERS[customer_id])


@router.get("/customers/{customer_id}/orders", response_model=OrderPage)
def list_customer_orders(customer_id: str, limit: int = Query(10, ge=1, le=50), cursor: str | None = None):
    get_customer(customer_id)
    mine = [o for o in orders.values() if o["customer_id"] == customer_id]
    items, next_url = page_of(mine, f"/v1/customers/{customer_id}/orders", limit, cursor, newest_first=True)
    return OrderPage(items=[to_order(o) for o in items], next=next_url)
