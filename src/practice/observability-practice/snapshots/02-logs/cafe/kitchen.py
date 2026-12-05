"""The Kitchen service: makes each ticket the Orders service sends it.

`python -m cafe up` starts it on http://127.0.0.1:8402, next to the Orders service.
"""

import logging
import threading
import time

from cafe import logs, menu, web

logger = logging.getLogger("cafe.kitchen")

# How long each step takes, in seconds.
STEP_SECONDS = {
    "grind beans": 0.020,
    "pull shot": 0.025,
    "fetch oat milk": 0.300,  # the oat milk lives in the fridge in the back room
    "steam milk": 0.040,
    "stir in chocolate": 0.010,
    "boil water": 0.030,
    "brew tea": 0.020,
    "build toastie": 0.020,
    "toast in oven": 0.120,
    "take from cabinet": 0.005,
}

# Where each cake lives in the cabinet.
CABINET = {"croissant": "top shelf", "muffin": "middle shelf"}


class Kitchen:
    def __init__(self):
        self.oven = threading.Semaphore(1)  # one oven, so one toastie at a time

    def steps_for(self, item, milk="dairy"):
        steps = list(menu.MENU[item].steps)
        if milk == "oat" and "steam milk" in steps:
            steps.insert(steps.index("steam milk"), "fetch oat milk")
        return steps

    def make(self, item, milk="dairy"):
        for step in self.steps_for(item, milk):
            self.do(step, item)

    def do(self, step, item):
        if step == "take from cabinet":
            CABINET[item]  # find the cake's shelf
        if step == "toast in oven":
            with self.oven:
                time.sleep(STEP_SECONDS[step])
            return
        time.sleep(STEP_SECONDS[step])


class KitchenHandler(web.Handler):
    def do_GET(self):
        if self.path == "/health":
            return self.send_json(200, {"status": "ok"})
        self.send_json(404, {"error": "not found"})

    def do_POST(self):
        if self.path != "/tickets":
            return self.send_json(404, {"error": "not found"})
        ticket = self.read_json()
        about = {"order_id": ticket.get("order"), "item": ticket.get("item"), "milk": ticket.get("milk")}
        started = time.perf_counter()
        try:
            self.server.kitchen.make(ticket["item"], ticket.get("milk") or "dairy")
        except Exception:
            logger.exception("ticket failed", extra=about)
            return self.send_json(500, {"error": "something went wrong"})
        logger.info("ticket made", extra={**about, "duration_ms": round((time.perf_counter() - started) * 1000, 1)})
        self.send_json(200, {"status": "made"})


def main(port=web.KITCHEN_PORT):
    logs.setup("kitchen")
    server = web.make_server(KitchenHandler, port, kitchen=Kitchen())
    logger.info("listening", extra={"url": f"http://127.0.0.1:{server.server_port}"})
    web.run(server)


if __name__ == "__main__":
    main()
