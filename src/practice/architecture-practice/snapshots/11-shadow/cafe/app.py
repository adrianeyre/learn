"""Puts the café together. It now runs as three processes, each started with `python -m cafe serve NAME`:

  router   the front door: sends each request on to the service that handles it
  cafe     the Ordering and Supplies modules
  loyalty  the Loyalty module, split out into a service of its own
  stock    the new Stock service, taking over the stockroom from the Supplies module (a strangler fig)

Loyalty and Stock have databases of their own, data/loyalty.db and data/stock.db. Ordering and Supplies share
data/cafe.db.
"""

import json
import os
import signal
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path

from cafe import loyalty, ordering, router, stock, supplies
from cafe.database import connect, create_database, tables
from cafe.events import Publisher
from cafe.migrations import copy_stock_data, move_loyalty_data
from cafe.web import Running, make_handler

DATA = Path(os.environ.get("CAFE_DATA", "data"))
# In the order they start: a service starts after the ones it calls.
PORTS = {"loyalty": 8002, "stock": 8003, "cafe": 8001, "router": 8000}
JOBS = {"loyalty": "loyalty", "stock": "stock, new", "cafe": "ordering, supplies", "router": "the front door"}


def build(name, data_dir, urls, cache_menu=0):
    """The routes one service serves, and the parts it's made of."""
    if name == "cafe":
        db = connect(data_dir)
        the_supplies = supplies.Supplies(db)
        events = Publisher({"menu-item-changed": [urls["loyalty"]], "order-placed": [urls["stock"]]})
        the_ordering = ordering.Ordering(db, loyalty.LoyaltyClient(urls["loyalty"]), the_supplies, events, cache_menu)
        return ordering.routes(the_ordering) + supplies.routes(the_supplies), {"ordering": the_ordering}
    if name == "loyalty":
        db = connect(data_dir, "loyalty.db")
        return loyalty.routes(loyalty.Loyalty(db), db), {}
    if name == "stock":
        db = connect(data_dir, "stock.db")
        return stock.routes(stock.Stock(db), db), {}
    raise ValueError(f"no such service: {name}")


def default_urls():
    if "CAFE_URLS" in os.environ:
        return dict(pair.split("=", 1) for pair in os.environ["CAFE_URLS"].split(","))
    return {name: f"http://127.0.0.1:{port}" for name, port in PORTS.items()}


def show_tables():
    found = tables(DATA)
    if not found:
        print("No databases yet: start the café with python -m cafe up")
        return
    width = max(len(str(DATA / name)) for name in found)
    for name, names in found.items():
        print(f"{str(DATA / name):<{width}}  {', '.join(names)}")


def compare():
    """Ask the old Supplies module and the new Stock service for the stock levels, and check they agree."""
    urls = default_urls()
    old, new = fetch_json(urls["cafe"] + "/stock"), fetch_json(urls["stock"] + "/stock")
    print(f"old  (Supplies module, cafe):  {json.dumps(old, ensure_ascii=False)}")
    print(f"new  (Stock service, stock):   {json.dumps(new, ensure_ascii=False)}")
    if old == new:
        print("✓ The old and new stock levels match.")
    else:
        sys.exit("✗ The old and new stock levels are different.")


def fetch_json(url):
    with urllib.request.urlopen(url, timeout=5) as response:
        return json.load(response)


def send_pending():
    """Send any stamps that couldn't reach Loyalty when their order was placed."""
    _, parts = build("cafe", DATA, default_urls())
    try:
        sent = parts["ordering"].send_pending_stamps()
    except loyalty.LoyaltyUnavailable:
        sys.exit("Loyalty is still unavailable. Try again later.")
    for order_id, card in sent:
        print(f"Order {order_id}: stamps sent. {card['customer']} has {card['stamps']} stamps and "
              f"{card['free_drinks']} free drinks.")
    if not sent:
        print("No stamps waiting to be sent.")


def serve(name, port, slow=0, cache_menu=0):
    """Run one service in this process until it's stopped."""
    urls = default_urls()
    if name == "router":
        handler = router.make_router(urls)
    else:
        routes, _ = build(name, DATA, urls, cache_menu)
        handler = make_handler(name, routes, slow)
    Running(name, handler, port)
    signal.signal(signal.SIGTERM, signal.default_int_handler)
    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        pass


class System:
    """Every service, started in this process on spare ports: for the tests."""

    def __init__(self, data_dir, cache_menu=0, slow=None):
        create_database(data_dir)
        move_loyalty_data(data_dir)
        copy_stock_data(data_dir)
        self.data_dir, self.services, urls = data_dir, {}, {}
        for name in ("loyalty", "stock", "cafe"):
            routes, parts = build(name, data_dir, urls, cache_menu)
            handler = make_handler(name, routes, (slow or {}).get(name, 0))
            self.services[name] = Running(name, handler, routes=routes, **parts)
            urls[name] = self.services[name].url
        self.services["router"] = Running("router", router.make_router(urls))
        self.url = self.services["router"].url
        self.ordering = self.services["cafe"].ordering
        # The routes the router lets the outside world reach.
        self.routes = [route for name in ("cafe", "loyalty", "stock") for route in self.services[name].routes
                       if router.service_for(route.method, route.path) == name]

    def stop(self, *names):
        for name in names or list(self.services):
            self.services.pop(name).stop()


def start(data_dir=DATA, port=0, cache_menu=0, slow=None):
    return System(data_dir, cache_menu, slow)


def up(down=(), slow=(), cache_menu=0):
    """Start every service as its own process, and stop them all on Ctrl+C."""
    create_database(DATA)
    urls = {name: f"http://127.0.0.1:{port}" for name, port in PORTS.items()}
    env = {**os.environ, "CAFE_URLS": ",".join(f"{name}={url}" for name, url in urls.items()), "CAFE_DATA": str(DATA)}
    signal.signal(signal.SIGTERM, signal.default_int_handler)
    print("Starting the Learn Café...", flush=True)
    cards, drinks = move_loyalty_data(DATA)
    print(f"  moved Loyalty's data to {DATA / 'loyalty.db'}: {cards} loyalty cards, {drinks} drinks", flush=True)
    print(f"  copied the stockroom to {DATA / 'stock.db'}: {copy_stock_data(DATA)} ingredients", flush=True)
    processes = []
    for name in PORTS:
        if name in down:
            print(f"  {name:<8} not started (--down {name})", flush=True)
            continue
        command = [sys.executable, "-m", "cafe", "serve", name, "--port", str(PORTS[name])]
        if name in slow:
            command += ["--slow", "3"]
        if cache_menu and name == "cafe":
            command += ["--cache-menu", str(cache_menu)]
        processes.append(subprocess.Popen(command, env=env))
        if not is_up(urls[name], processes[-1]):
            stop(processes)
            sys.exit(f"{name} didn't start. Is something else using port {PORTS[name]}?")
        print(f"  {name:<8} {urls[name]}  ({JOBS[name]}{', slow' if name in slow else ''})", flush=True)
    print("Press Ctrl+C to stop.", flush=True)
    try:
        for process in processes:
            process.wait()
    except KeyboardInterrupt:
        stop(processes)
        print("\nStopped the Learn Café.")


def stop(processes):
    for process in processes:
        process.terminate()
    for process in processes:
        process.wait()


def is_up(url, process):
    """Wait up to 5 seconds for a service to say it's healthy. False if its process stops first, which usually means
    something else is already using its port."""
    for _ in range(100):
        time.sleep(0.05)
        if process.poll() is not None:
            return False
        try:
            with urllib.request.urlopen(url + "/health", timeout=5) as response:
                if json.load(response).get("status") == "ok":
                    return process.poll() is None
        except (OSError, ValueError):
            pass
    return False
