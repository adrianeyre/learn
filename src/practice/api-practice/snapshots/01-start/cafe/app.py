"""The café's ordering API, first draft: written in a hurry, one endpoint at a time."""

from datetime import datetime

from fastapi import Body, FastAPI

from cafe.data import CUSTOMERS, MENU, starting_orders

app = FastAPI(title="Learn Café API")
orders = starting_orders()


@app.get("/getMenu")
def get_menu():
    return {"menu": [{"id": key, **item} for key, item in MENU.items()]}


@app.post("/createOrder")
def create_order(body: dict = Body()):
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


@app.get("/getOrder")
def get_order(id: int):
    if id not in orders:
        return {"error": "not found"}
    order = orders[id]
    return {**order, "orderTotal": sum(MENU[i]["price"] for i in order["items"])}


@app.get("/order_list")
def order_list():
    return list(orders.values())


@app.post("/deleteOrder")
def delete_order(id: int):
    orders.pop(id, None)
    return {"result": "deleted"}


@app.get("/customer/{cid}/getOrders")
def customer_orders(cid: str):
    return {"customer": CUSTOMERS.get(cid), "orders": [o for o in orders.values() if o["customer"] == cid]}
