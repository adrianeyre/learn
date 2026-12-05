"""The menu service: what the café sells. Two copies run, menu-1 and menu-2, on port 8001.

  GET /          the menu
  GET /request   the request as this service received it (see what the proxy changed)
  GET /slow      the menu, after a 3-second wait (to see how a load balancer copes)
  GET /health    "ok" while the service is running
"""

import time

from cafe_http import NAME, Handler, serve

MENU = {"Latte": "3.20", "Flat white": "3.10", "Tea": "2.00", "Croissant": "2.60", "Scone": "2.40"}


class Menu(Handler):
    def do_GET(self):
        if self.path == "/health":
            self.reply(200, "ok\n")
        elif self.path == "/request":
            self.show_request()
        elif self.path in ("/", "/slow"):
            if self.path == "/slow":
                time.sleep(3)
            lines = [f"Learn Café menu (from {NAME})"] + [f"  {item:<12} £{price}" for item, price in MENU.items()]
            self.reply(200, "\n".join(lines) + "\n")
        else:
            self.reply(404, f"{NAME}: there's nothing at {self.path}\n")


serve(Menu)
