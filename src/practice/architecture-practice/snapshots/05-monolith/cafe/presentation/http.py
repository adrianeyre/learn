"""The café's HTTP API. Only reading requests and writing answers happens here: no rules, no SQL."""

import json
import threading
from http.server import BaseHTTPRequestHandler

from cafe.application.services import InvalidOrder, NotFound
from cafe.domain.models import money


# Every route the café answers, and which parts of the café each one uses. One process serves them all.
ROUTES = [
    ("GET", "/health", "-"),
    ("GET", "/menu", "menu"),
    ("PUT", "/menu/{id}", "menu"),
    ("POST", "/orders", "ordering, loyalty, supplies"),
    ("GET", "/orders/{id}", "ordering"),
    ("GET", "/loyalty/{customer}", "loyalty"),
    ("GET", "/stock", "supplies"),
]


def menu_item_json(item):
    return {"id": item.id, "name": item.name, "price": money(item.price_pence), "kind": item.kind}


class CafeHandler(BaseHTTPRequestHandler):
    service = None
    lock = threading.Lock()

    def do_GET(self):
        parts = self.path.strip("/").split("/")
        with self.lock:
            try:
                if self.path == "/health":
                    self.send_json(200, {"status": "ok"})
                elif self.path == "/menu":
                    self.send_json(200, {"items": [menu_item_json(item) for item in self.service.list_menu()]})
                elif parts[0] == "orders" and len(parts) == 2:
                    row = self.service.get_order(parts[1])
                    self.send_json(200, {"id": row["id"], "customer": row["customer"], "items": row["items"],
                                         "total": money(row["total_pence"])})
                elif parts[0] == "loyalty" and len(parts) == 2:
                    card = self.service.loyalty_card(parts[1])
                    self.send_json(200, {"customer": card.customer, "stamps": card.stamps, "free_drinks": card.free_drinks})
                elif self.path == "/stock":
                    levels = self.service.stock_levels()
                    body = {level.ingredient: level.amount for level in levels}
                    body["reorder"] = [level.ingredient for level in levels if level.needs_reordering]
                    self.send_json(200, body)
                else:
                    self.send_json(404, {"error": "not found"})
            except NotFound as error:
                self.send_json(404, {"error": str(error)})

    def do_POST(self):
        with self.lock:
            if self.path != "/orders":
                self.send_json(404, {"error": "not found"})
                return
            body = self.read_json()
            try:
                order, card = self.service.place_order(body.get("customer"), body.get("items") or [])
            except InvalidOrder as error:
                self.send_json(400, {"error": str(error)})
                return
            self.send_json(201, {"id": order.id, "customer": order.customer, "items": [item.id for item in order.items],
                                 "total": money(order.total_pence), "stamps": card.stamps})

    def do_PUT(self):
        parts = self.path.strip("/").split("/")
        with self.lock:
            if parts[0] != "menu" or len(parts) != 2:
                self.send_json(404, {"error": "not found"})
                return
            body = self.read_json()
            item = self.service.change_menu_item(parts[1], body["name"], body["price"], body["kind"])
            self.send_json(200, menu_item_json(item))

    def read_json(self):
        return json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")

    def send_json(self, status, body):
        data = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, format, *args):
        pass

    def log_request(self, code="-", size="-"):
        print(f"cafe     {self.command} {self.path} {code}", flush=True)
