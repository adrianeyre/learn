"""The Learn Café's menu service: a small web API in front of the kitchen's slow database (kitchen.py).

  GET  /menu               the whole menu
  GET  /menu/<id>          one item on the menu
  PUT  /menu/<id>          change an item's price, sending {"price": "3.40"}
  POST /orders/<id>/ready  tell everyone that order <id> is ready
  GET  /stats              how many times the kitchen has been asked
  GET  /health             says "ok" when the service is up

The X-Served-From header on each answer says where the menu came from: "kitchen" or, once you add caching, "cache".
After you change this file, run your new code with: docker compose restart menu
"""

import json
import logging
import os
import re
import signal
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import redis

import kitchen
import ratelimit

# The café's Redis server. decode_responses=True gives back text (str) rather than bytes.
cache = redis.Redis(host=os.environ.get("REDIS_HOST", "redis"), port=6379, decode_responses=True)
CACHE_SECONDS = 60  # how long a copy of the menu stays in the cache


def cache_aside(key, load):
    """Cache-aside: look in the cache first. On a miss, ask the kitchen (load) and keep a copy for next time."""
    cached = cache.get(key)
    if cached is not None:
        return json.loads(cached), "cache"
    # Stop a stampede: only the request that gets the lock asks the kitchen. The lock expires by itself after
    # 5 seconds, in case that request never finishes.
    lock = f"lock:{key}"
    if cache.set(lock, "1", nx=True, ex=5):
        try:
            value = load()
            if value is not None:
                cache.set(key, json.dumps(value), ex=CACHE_SECONDS)
            return value, "kitchen"
        finally:
            cache.delete(lock)
    # Everyone else waits for that copy, checking every 0.1 seconds, while the lock is still there.
    while cache.exists(lock):
        time.sleep(0.1)
        cached = cache.get(key)
        if cached is not None:
            return json.loads(cached), "cache"
    return load(), "kitchen"


def get_menu():
    """The whole menu, and where it came from."""
    return cache_aside("menu:all", kitchen.read_menu)


def get_item(item_id):
    """One item (None if there's no such item), and where it came from."""
    return cache_aside(f"menu:item:{item_id}", lambda: kitchen.read_item(item_id))


def change_price(item_id, price):
    """Changes an item's price in the kitchen, and returns the changed item (None if there's no such item)."""
    item = kitchen.update_price(item_id, price)
    # Explicit invalidation: delete the copies that are now out of date, so the next read gets the new price.
    cache.delete("menu:all", f"menu:item:{item_id}")
    return item


def order_ready(order_id):
    """Tells everyone listening right now that an order is ready, and keeps a record of it in a stream."""
    message = f"Order {order_id} is ready"
    listeners = cache.publish("orders:ready", message)
    entry_id = cache.xadd("orders:events", {"order": order_id, "status": "ready"})
    return {"order": order_id, "message": message, "listeners": listeners, "stream_id": entry_id}


def allowed(client):
    """May this client make another request? Returns (yes or no, how many requests it has left, or None)."""
    return ratelimit.fixed_window(cache, client)  # or ratelimit.sliding_window(cache, client)


# ---- The web server: you shouldn't need to change anything below here. ----------------------------------------

ITEM = re.compile(r"/menu/(\d+)")
READY = re.compile(r"/orders/(\d+)/ready")
PRICE = re.compile(r"\d{1,3}\.\d\d")
log = logging.getLogger("menu")


def to_json(value):
    """JSON, with each item of a list on its own line so a whole menu is easy to read."""
    if isinstance(value, list):
        return "[\n" + ",\n".join("  " + json.dumps(item) for item in value) + "\n]"
    return json.dumps(value)


class Handler(BaseHTTPRequestHandler):
    def version_string(self):
        return "LearnCafeMenu/1.0"

    def do_GET(self):
        if self.path == "/health":
            return self.reply(200, "ok")
        if self.path == "/stats":
            return self.reply(200, {"kitchen_queries": kitchen.queries})
        if self.too_many_requests():
            return
        if self.path == "/menu":
            return self.reply(200, *self.call(get_menu))
        if match := ITEM.fullmatch(self.path):
            item, source = self.call(get_item, int(match[1]))
            return self.reply(200, item, source) if item else self.reply(404, {"error": "no such item"})
        self.reply(404, {"error": "not found"})

    def do_PUT(self):
        if not (match := ITEM.fullmatch(self.path)):
            return self.reply(404, {"error": "not found"})
        if self.too_many_requests():
            return
        try:
            price = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))))["price"]
        except (ValueError, KeyError, TypeError):
            return self.reply(400, {"error": 'send a price, like {"price": "3.40"}'})
        if not isinstance(price, str) or not PRICE.fullmatch(price):
            return self.reply(400, {"error": 'send a price, like {"price": "3.40"}'})
        item = self.call(change_price, int(match[1]), price)
        return self.reply(200, item) if item else self.reply(404, {"error": "no such item"})

    def do_POST(self):
        if self.too_many_requests():
            return
        if match := READY.fullmatch(self.path):
            return self.reply(200, self.call(order_ready, int(match[1])))
        self.reply(404, {"error": "not found"})

    def call(self, function, *args):
        """Runs one of the functions above, and answers 503 if Redis can't be reached."""
        try:
            return function(*args)
        except redis.ConnectionError:
            self.reply(503, {"error": "can't reach Redis"})
            raise _Answered from None

    def too_many_requests(self):
        """Asks allowed() about this client (its X-Api-Key header), and answers 429 if it has had its share."""
        ok, self.remaining = self.call(allowed, self.headers.get("X-Api-Key", "anonymous"))
        if not ok:
            self.reply(429, {"error": "too many requests: try again in a few seconds"})
        return not ok

    def parse_request(self):
        self.remaining = None
        self.started = time.perf_counter()
        return super().parse_request()

    def reply(self, status, body, source=None):
        data = (body if isinstance(body, str) else to_json(body)).encode() + b"\n"
        self.send_response(status)
        self.send_header("Content-Type", "text/plain" if isinstance(body, str) else "application/json")
        self.send_header("Content-Length", str(len(data)))
        if source:
            self.send_header("X-Served-From", source)
        if self.remaining is not None:
            self.send_header("X-RateLimit-Remaining", str(self.remaining))
        self.end_headers()
        self.wfile.write(data)
        if self.path != "/health":
            took = (time.perf_counter() - self.started) * 1000
            log.info("%s %s -> %d in %d ms", self.command, self.path, status, took)

    def handle_one_request(self):
        try:
            super().handle_one_request()
        except _Answered:
            pass

    def log_message(self, format, *args):
        pass  # reply() logs each request instead


class _Answered(Exception):
    """Raised once an error has already been sent, to stop handling the request."""


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(0))  # stop at once on `docker compose stop`
    server = ThreadingHTTPServer(("0.0.0.0", 8000), Handler)
    server.daemon_threads = True
    log.info("The menu service is listening on port 8000 (the kitchen takes %g s to answer)", kitchen.DELAY)
    server.serve_forever()
