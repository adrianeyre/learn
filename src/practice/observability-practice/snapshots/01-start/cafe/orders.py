"""The Orders service: takes each customer's order, sends it to the Kitchen and answers when it's ready.

`python -m cafe up` starts it on http://127.0.0.1:8401, next to the Kitchen service.
"""

import threading
import time

from cafe import menu, web


def take_payment(card, pence):
    """Asks the card machine for the money. (In the practice café it always says yes.)"""
    time.sleep(0.010)
    return True


class Orders:
    def __init__(self, kitchen_url=web.KITCHEN_URL):
        self.kitchen_url = kitchen_url
        self.orders = {}
        self.next_id = 1
        self.lock = threading.Lock()

    def place(self, request):
        """Places one order. Returns (HTTP status, reply)."""
        item = request.get("item")
        milk = request.get("milk", "dairy")
        if item not in menu.MENU:
            return 400, {"error": f"{item!r} isn't on the menu"}
        if milk not in menu.MILKS:
            return 400, {"error": f"we don't have {milk!r} milk"}
        milk = milk if menu.MENU[item].milky else None
        with self.lock:
            order_id = self.next_id
            self.next_id += 1

        pence = menu.MENU[item].price
        take_payment(request.get("card"), pence)
        status, _ = web.post_json(f"{self.kitchen_url}/tickets", {"order": order_id, "item": item, "milk": milk})
        if status != 200:
            return 502, {"id": order_id, "error": "The kitchen couldn't make your order"}

        order = {
            "id": order_id,
            "customer": request.get("customer"),
            "item": item,
            "milk": milk,
            "total": menu.price(pence),
            "status": "ready",
        }
        self.orders[order_id] = order
        return 201, order


class OrdersHandler(web.Handler):
    def do_GET(self):
        if self.path == "/health":
            return self.send_json(200, {"status": "ok"})
        if self.path == "/menu":
            return self.send_json(200, {name: menu.price(item.price) for name, item in menu.MENU.items()})
        order_id = self.path.removeprefix("/orders/")
        if self.path.startswith("/orders/") and order_id.isdigit() and int(order_id) in self.server.orders.orders:
            return self.send_json(200, self.server.orders.orders[int(order_id)])
        self.send_json(404, {"error": "not found"})

    def do_POST(self):
        if self.path != "/orders":
            return self.send_json(404, {"error": "not found"})
        body = self.read_json()
        print(f"orders: got order {body}")
        status, reply = self.server.orders.place(body)
        if status == 201:
            print(f"orders: order {reply['id']} done")
        else:
            print("orders: order failed")
        self.send_json(status, reply)


def main(port=web.ORDERS_PORT):
    server = web.make_server(OrdersHandler, port, orders=Orders())
    print(f"orders: listening on http://127.0.0.1:{server.server_port}")
    web.run(server)


if __name__ == "__main__":
    main()
