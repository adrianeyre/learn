"""The café's ordering API. Every URL names a resource, the HTTP method says what to do with it, the status code
says how it went, and every request and response has a shape (see cafe/models.py)."""

from datetime import UTC, datetime

from fastapi import FastAPI, HTTPException, Response

from cafe.data import CUSTOMERS, MENU, starting_orders
from cafe.models import Customer, CustomerDetails, Menu, MenuItem, Money, NewOrder, Order, OrderList, StatusChange

app = FastAPI(title="Learn Café API")
orders = starting_orders()

# Where an order can go next: placed → brewing → ready → collected.
NEXT_STATUS = {"placed": "brewing", "brewing": "ready", "ready": "collected"}


def find_order(order_id: int) -> dict:
    if order_id not in orders:
        raise HTTPException(status_code=404, detail="Not found")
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


@app.get("/menu", response_model=Menu)
def list_menu():
    return Menu(items=[menu_item(item_id) for item_id in MENU])


@app.get("/menu/{item_id}", response_model=MenuItem)
def get_menu_item(item_id: str):
    if item_id not in MENU:
        raise HTTPException(status_code=404, detail="Not found")
    return menu_item(item_id)


@app.get("/orders", response_model=OrderList)
def list_orders():
    return OrderList(items=[to_order(o) for o in orders.values()])


@app.post("/orders", status_code=201, response_model=Order)
def place_order(new_order: NewOrder, response: Response):
    if any(line.item_id not in MENU for line in new_order.lines):
        raise HTTPException(status_code=400, detail="Bad request")
    order_id = max(orders, default=0) + 1
    orders[order_id] = {
        "id": order_id,
        "customer_id": new_order.customer_id,
        "lines": [line.model_dump() for line in new_order.lines],
        "status": "placed",
        "placed_at": datetime.now(UTC).replace(microsecond=0),
        "till": "API",
    }
    response.headers["Location"] = f"/orders/{order_id}"
    return to_order(orders[order_id])


@app.get("/orders/{order_id}", response_model=Order)
def get_order(order_id: int):
    return to_order(find_order(order_id))


@app.patch("/orders/{order_id}", response_model=Order)
def update_order(order_id: int, change: StatusChange):
    order = find_order(order_id)
    if change.status != NEXT_STATUS.get(order["status"]):
        raise HTTPException(status_code=409, detail="Conflict")
    order["status"] = change.status
    return to_order(order)


@app.delete("/orders/{order_id}", status_code=204)
def cancel_order(order_id: int):
    if find_order(order_id)["status"] == "collected":
        raise HTTPException(status_code=409, detail="Conflict")
    del orders[order_id]


@app.get("/customers/{customer_id}", response_model=Customer)
def get_customer(customer_id: str):
    if customer_id not in CUSTOMERS:
        raise HTTPException(status_code=404, detail="Not found")
    return Customer(id=customer_id, **CUSTOMERS[customer_id])


@app.put("/customers/{customer_id}", response_model=Customer)
def replace_customer(customer_id: str, details: CustomerDetails, response: Response):
    response.status_code = 200 if customer_id in CUSTOMERS else 201
    CUSTOMERS[customer_id] = details.model_dump()
    return Customer(id=customer_id, **CUSTOMERS[customer_id])


@app.get("/customers/{customer_id}/orders", response_model=OrderList)
def list_customer_orders(customer_id: str):
    return OrderList(items=[to_order(o) for o in orders.values() if o["customer_id"] == customer_id])
