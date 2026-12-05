import io
import json
import logging
import threading
import urllib.error
import urllib.request

import pytest

from cafe import kitchen, logs, orders, web


def serve(handler, **state):
    server = web.make_server(handler, 0, **state)
    threading.Thread(target=server.serve_forever, kwargs={"poll_interval": 0.05}, daemon=True).start()
    return server


class Cafe:
    """Both services, running in this test on ports the computer chooses."""

    def __init__(self):
        self.kitchen_server = serve(kitchen.KitchenHandler, kitchen=kitchen.Kitchen())
        self.kitchen_url = f"http://127.0.0.1:{self.kitchen_server.server_port}"
        self.orders_server = serve(orders.OrdersHandler, orders=orders.Orders(self.kitchen_url))
        self.url = f"http://127.0.0.1:{self.orders_server.server_port}"

    def order(self, **body):
        return web.post_json(f"{self.url}/orders", {"card": "4242 4242 4242 4242", **body})

    def get(self, path, url=None):
        try:
            with urllib.request.urlopen(f"{url or self.url}{path}") as response:
                return response.status, json.loads(response.read())
        except urllib.error.HTTPError as error:
            return error.code, json.loads(error.read())

    def close(self):
        for server in (self.orders_server, self.kitchen_server):
            server.shutdown()
            server.server_close()


@pytest.fixture
def cafe():
    running = Cafe()
    yield running
    running.close()


@pytest.fixture
def lines():
    """Sets up the JSON logs as the services do, and returns a function that reads back what was logged."""
    stream = io.StringIO()
    logs.setup("orders", stream)
    yield lambda: [json.loads(line) for line in stream.getvalue().splitlines()]
    logging.basicConfig(force=True, handlers=[logging.NullHandler()])
