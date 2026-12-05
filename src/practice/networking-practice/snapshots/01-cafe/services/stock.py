"""The stock room, on port 8003. It's only on the internal kitchen network, so only orders can reach it.

  GET /          everything in stock
  GET /latte     how many lattes are left (0 if the café doesn't sell it)
  GET /health    "ok" while the service is running
"""

from cafe_http import NAME, Handler, serve

STOCK = {"latte": 40, "flat white": 25, "tea": 60, "croissant": 12, "scone": 0}


class Stock(Handler):
    def do_GET(self):
        item = self.path.lstrip("/").replace("%20", " ")
        if item == "health":
            self.reply(200, "ok\n")
        elif item == "":
            self.reply(200, f"Stock room ({NAME}):\n" + "".join(f"  {k:<12} {v}\n" for k, v in STOCK.items()))
        else:
            self.reply(200, f"{STOCK.get(item, 0)}\n")


serve(Stock)
