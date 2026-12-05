"""Version 2 of the café's API, under /v2. It's the same as version 1 except for one breaking change: an order
names its customer ("customer": {"id": "C42", "name": "Sam Okafor"}) instead of giving only "customer_id".
Everything that didn't change is shared with version 1, so there's only one copy of the café's rules."""

from typing import Literal

from fastapi import APIRouter, Header, Query, Response

from cafe import v1
from cafe.data import CUSTOMERS
from cafe.models import Customer, Menu, MenuItem, NewOrder, Order, OrderPageV2, OrderV2, Status, StatusChange

router = APIRouter(prefix="/v2", tags=["v2"])

# Unchanged in version 2: the menu and customers.
router.add_api_route("/menu", v1.list_menu, methods=["GET"], response_model=Menu)
router.add_api_route("/menu/{item_id}", v1.get_menu_item, methods=["GET"], response_model=MenuItem)
router.add_api_route("/customers/{customer_id}", v1.get_customer, methods=["GET"], response_model=Customer)
router.add_api_route("/customers/{customer_id}", v1.replace_customer, methods=["PUT"], response_model=Customer)


def to_v2(order: Order) -> OrderV2:
    customer = {"id": order.customer_id, "name": CUSTOMERS.get(order.customer_id, {}).get("name", "")}
    return OrderV2(**order.model_dump(exclude={"customer_id"}), customer=customer)


def next_v2(url: str | None) -> str | None:
    return url.replace("/v1/", "/v2/", 1) if url else None


@router.get("/orders", response_model=OrderPageV2)
def list_orders(
    limit: int = Query(10, ge=1, le=50),
    cursor: str | None = None,
    status: Status | None = None,
    customer_id: str | None = None,
    sort: Literal["placed_at", "-placed_at"] = "-placed_at",
):
    page = v1.list_orders(limit, cursor, status, customer_id, sort)
    return OrderPageV2(items=[to_v2(o) for o in page.items], next=next_v2(page.next))


@router.post("/orders", status_code=201, response_model=OrderV2)
def place_order(new_order: NewOrder, response: Response, idempotency_key: str | None = Header(None, max_length=100)):
    order = v1.place_order(new_order, response, idempotency_key)
    response.headers["Location"] = f"/v2/orders/{order.id}"
    return to_v2(order)


@router.get("/orders/{order_id}", response_model=OrderV2)
def get_order(order_id: int):
    return to_v2(v1.get_order(order_id))


@router.patch("/orders/{order_id}", response_model=OrderV2)
def update_order(order_id: int, change: StatusChange):
    return to_v2(v1.update_order(order_id, change))


@router.delete("/orders/{order_id}", status_code=204)
def cancel_order(order_id: int):
    v1.cancel_order(order_id)


@router.get("/customers/{customer_id}/orders", response_model=OrderPageV2)
def list_customer_orders(customer_id: str, limit: int = Query(10, ge=1, le=50), cursor: str | None = None):
    page = v1.list_customer_orders(customer_id, limit, cursor)
    return OrderPageV2(items=[to_v2(o) for o in page.items], next=next_v2(page.next))
