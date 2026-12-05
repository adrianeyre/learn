"""The orders service, on port 8002. Before taking an order it asks the stock room (on the kitchen network).

  GET  /              every order so far
  POST /  item=latte  place an order (201 Created), or 409 Conflict if the item is out of stock
  GET  /request       the request as this service received it
  GET  /health        "ok" while the service is running
"""

from urllib.parse import parse_qs, quote
from urllib.request import urlopen

from cafe_http import NAME, Handler, serve

ORDERS = ["1 latte", "2 croissant"]


class Orders(Handler):
    def do_GET(self):
        if self.path == "/health":
            self.reply(200, "ok\n")
        elif self.path == "/request":
            self.show_request()
        elif self.path == "/":
            self.reply(200, f"Orders ({NAME}):\n" + "".join(f"  {order}\n" for order in ORDERS))
        else:
            self.reply(404, f"{NAME}: there's nothing at {self.path}\n")

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        item = parse_qs(self.rfile.read(length).decode()).get("item", [""])[0].lower()
        if self.path != "/" or not item:
            self.reply(400, "Send an item, e.g. item=latte\n")
            return
        with urlopen(f"http://stock:8003/{quote(item)}", timeout=2) as answer:
            left = int(answer.read())
        if left == 0:
            self.reply(409, f"Sorry, we're out of {item}\n")
            return
        ORDERS.append(f"{len(ORDERS) + 1} {item}")
        self.reply(201, f"Order {len(ORDERS)}: {item}\n")


serve(Orders)
