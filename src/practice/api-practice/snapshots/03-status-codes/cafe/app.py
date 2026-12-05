"""The café's ordering API. Every URL names a resource, the HTTP method says what to do with it, and the status
code says how it went."""

from datetime import datetime

from fastapi import Body, FastAPI, HTTPException, Response

from cafe.data import CUSTOMERS, MENU, starting_orders

app = FastAPI(title="Learn Café API")
orders = starting_orders()

# Where an order can go next: placed → brewing → ready → collected.
NEXT_STATUS = {"placed": "brewing", "brewing": "ready", "ready": "collected"}


def find_order(order_id: int) -> dict:
    if order_id not in orders:
        raise HTTPException(status_code=404, detail="Not found")
    return orders[order_id]


def with_total(order: dict) -> dict:
    return {**order, "orderTotal": sum(MENU[i]["price"] for i in order["items"])}


@app.get("/menu")
def list_menu():
    return {"menu": [{"id": key, **item} for key, item in MENU.items()]}


@app.get("/menu/{item_id}")
def get_menu_item(item_id: str):
    if item_id not in MENU:
        raise HTTPException(status_code=404, detail="Not found")
    return {"id": item_id, **MENU[item_id]}


@app.get("/orders")
def list_orders():
    return list(orders.values())


@app.post("/orders", status_code=201)
def place_order(response: Response, body: dict = Body()):
    items = body.get("items", [])
    if not items or any(i not in MENU for i in items):
        raise HTTPException(status_code=400, detail="Bad request")
    order_id = max(orders, default=0) + 1
    orders[order_id] = {
        "id": order_id,
        "customer": body.get("customer"),
        "items": items,
        "status": "placed",
        "created": datetime.now().strftime("%d/%m/%Y %H:%M"),
    }
    response.headers["Location"] = f"/orders/{order_id}"
    return with_total(orders[order_id])


@app.get("/orders/{order_id}")
def get_order(order_id: int):
    return with_total(find_order(order_id))


@app.patch("/orders/{order_id}")
def update_order(order_id: int, body: dict = Body()):
    order = find_order(order_id)
    if body.get("status") != NEXT_STATUS.get(order["status"]):
        raise HTTPException(status_code=409, detail="Conflict")
    order["status"] = body["status"]
    return with_total(order)


@app.delete("/orders/{order_id}", status_code=204)
def cancel_order(order_id: int):
    if find_order(order_id)["status"] == "collected":
        raise HTTPException(status_code=409, detail="Conflict")
    del orders[order_id]


@app.get("/customers/{customer_id}")
def get_customer(customer_id: str):
    if customer_id not in CUSTOMERS:
        raise HTTPException(status_code=404, detail="Not found")
    return {"id": customer_id, **CUSTOMERS[customer_id]}


@app.put("/customers/{customer_id}")
def replace_customer(customer_id: str, response: Response, body: dict = Body()):
    response.status_code = 200 if customer_id in CUSTOMERS else 201
    CUSTOMERS[customer_id] = {"name": body.get("name"), "email": body.get("email")}
    return {"id": customer_id, **CUSTOMERS[customer_id]}


@app.get("/customers/{customer_id}/orders")
def list_customer_orders(customer_id: str):
    return [o for o in orders.values() if o["customer"] == customer_id]
