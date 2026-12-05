"""A tiny benchmark: how fast is GET /menu, and does a price change show up straight away?"""

import http.client
import json
import tempfile
import time

from cafe.app import start


def bench(requests, cache_menu):
    with tempfile.TemporaryDirectory() as data_dir:
        running = start(data_dir, cache_menu=cache_menu)
        port = running.services["router"].server.server_port
        for service in running.services.values():
            service.server.RequestHandlerClass.log_request = lambda *args: None
        conn = http.client.HTTPConnection("127.0.0.1", port)

        def call(method, path, body=None):
            conn.request(method, path, body=json.dumps(body) if body else None)
            return json.loads(conn.getresponse().read())

        began = time.perf_counter()
        for _ in range(requests):
            call("GET", "/menu")
        seconds = time.perf_counter() - began
        print(f"Sent {requests} requests to GET /menu" + (f" with a {cache_menu}-second menu cache" if cache_menu else ""))
        print(f"  database reads:    {running.ordering.menu_reads}")
        print(f"  time taken:        {seconds:.2f}s ({requests / seconds:,.0f} requests a second)")

        call("PUT", "/menu/latte", {"name": "Latte", "price": "3.40", "kind": "drink"})
        fresh = sum(call("GET", "/menu")["items"][0]["price"] == "£3.40" for _ in range(10))
        print("Changed the latte's price to £3.40, then sent 10 more requests")
        print(f"  saw the new price: {fresh} of 10")
        conn.close()
        running.stop()
