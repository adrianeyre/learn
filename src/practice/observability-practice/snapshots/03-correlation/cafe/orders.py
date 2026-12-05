"""The Orders service: takes each customer's order, sends it to the Kitchen and answers when it's ready.

`python -m cafe up` starts it on http://127.0.0.1:8401, next to the Kitchen service.
"""

import logging
import threading
import time

from cafe import context, logs, menu, web

logger = logging.getLogger("cafe.orders")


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
        started = time.perf_counter()
        item = request.get("item")
        milk = request.get("milk", "dairy")
        if item not in menu.MENU:
            logger.warning("order turned away", extra={"reason": "not on the menu", "item": item})
            return 400, {"error": f"{item!r} isn't on the menu"}
        if milk not in menu.MILKS:
            logger.warning("order turned away", extra={"reason": "unknown milk", "item": item, "milk": milk})
            return 400, {"error": f"we don't have {milk!r} milk"}
        milk = milk if menu.MENU[item].milky else None
        with self.lock:
            order_id = self.next_id
            self.next_id += 1

        pence = menu.MENU[item].price
        take_payment(request.get("card"), pence)
        status, _ = web.post_json(
            f"{self.kitchen_url}/tickets",
            {"order": order_id, "item": item, "milk": milk},
            headers={context.HEADER: context.correlation_id.get()},  # so the Kitchen logs the same id
        )
        if status != 200:
            logger.error(
                "kitchen couldn't make the order",
                extra={"order_id": order_id, "item": item, "kitchen_status": status, "duration_ms": since(started)},
            )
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
        logger.info(
            "order placed",
            extra={"order_id": order_id, "item": item, "milk": order["milk"], "total_pence": pence, "duration_ms": since(started)},
        )
        return 201, order


def since(started):
    """Milliseconds since `started` (a time.perf_counter() reading), to one decimal place."""
    return round((time.perf_counter() - started) * 1000, 1)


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
        status, reply = self.server.orders.place(self.read_json())
        self.send_json(status, reply)


def main(port=web.ORDERS_PORT):
    logs.setup("orders")
    server = web.make_server(OrdersHandler, port, orders=Orders())
    logger.info("listening", extra={"url": f"http://127.0.0.1:{server.server_port}"})
    web.run(server)


if __name__ == "__main__":
    main()
