"""The café's ordering API. Every URL names a resource (a thing), not an action."""

from datetime import datetime

from fastapi import Body, FastAPI

from cafe.data import CUSTOMERS, MENU, starting_orders

app = FastAPI(title="Learn Café API")
orders = starting_orders()


@app.get("/menu")
def list_menu():
    return {"menu": [{"id": key, **item} for key, item in MENU.items()]}


@app.get("/menu/{item_id}")
def get_menu_item(item_id: str):
    if item_id not in MENU:
        return {"error": "not found"}
    return {"id": item_id, **MENU[item_id]}


@app.get("/orders")
def list_orders():
    return list(orders.values())


@app.post("/orders")
def place_order(body: dict = Body()):
    order_id = max(orders, default=0) + 1
    order = {
        "id": order_id,
        "customer": body.get("customer"),
        "items": body.get("items", []),
        "status": "placed",
        "created": datetime.now().strftime("%d/%m/%Y %H:%M"),
    }
    orders[order_id] = order
    return {"result": "ok", "orderId": order_id}


@app.get("/orders/{order_id}")
def get_order(order_id: int):
    if order_id not in orders:
        return {"error": "not found"}
    order = orders[order_id]
    return {**order, "orderTotal": sum(MENU[i]["price"] for i in order["items"])}


@app.delete("/orders/{order_id}")
def cancel_order(order_id: int):
    orders.pop(order_id, None)
    return {"result": "deleted"}


@app.get("/customers/{customer_id}")
def get_customer(customer_id: str):
    if customer_id not in CUSTOMERS:
        return {"error": "not found"}
    return {"id": customer_id, **CUSTOMERS[customer_id]}


@app.get("/customers/{customer_id}/orders")
def list_customer_orders(customer_id: str):
    return [o for o in orders.values() if o["customer"] == customer_id]
