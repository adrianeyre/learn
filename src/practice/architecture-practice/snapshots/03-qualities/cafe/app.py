"""The whole café in one file: web requests, prices, loyalty stamps, stock and the database, all mixed together.

It works, and the tests pass. But every change means reading all of it.
"""

import json
import sqlite3
import sys
import threading
import time
from decimal import Decimal
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DATA = Path("data")


def connect(data_dir):
    db = sqlite3.connect(Path(data_dir) / "cafe.db", check_same_thread=False)
    db.row_factory = sqlite3.Row
    return db


def create_database(data_dir):
    Path(data_dir).mkdir(parents=True, exist_ok=True)
    (Path(data_dir) / "cafe.db").unlink(missing_ok=True)
    db = connect(data_dir)
    db.executescript(
        """
        CREATE TABLE menu (id TEXT PRIMARY KEY, name TEXT, price_pence INTEGER, kind TEXT,
                           milk_ml INTEGER, coffee_g INTEGER, croissants INTEGER);
        CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT, items TEXT, total_pence INTEGER);
        CREATE TABLE loyalty_cards (customer TEXT PRIMARY KEY, stamps INTEGER, free_drinks INTEGER);
        CREATE TABLE stock (ingredient TEXT PRIMARY KEY, amount INTEGER, reorder_below INTEGER);
        INSERT INTO menu VALUES ('latte', 'Latte', 320, 'drink', 250, 18, 0),
                                ('flat_white', 'Flat white', 300, 'drink', 150, 18, 0),
                                ('espresso', 'Espresso', 220, 'drink', 0, 18, 0),
                                ('croissant', 'Croissant', 260, 'food', 0, 0, 1);
        INSERT INTO loyalty_cards VALUES ('C7', 6, 0), ('C19', 2, 1);
        INSERT INTO stock VALUES ('milk_ml', 5000, 1000), ('coffee_g', 1000, 200), ('croissants', 5, 4);
        """
    )
    db.commit()
    return db


def money(pence):
    return f"£{pence // 100}.{pence % 100:02d}"


class CafeHandler(BaseHTTPRequestHandler):
    db = None
    lock = threading.Lock()
    # Keeping the menu in memory saves a database read on every request (performance), but a price change can
    # take up to this many seconds to show (correctness). 0 means "don't cache".
    menu_cache_seconds = 0
    menu_cache = None
    menu_cache_expires = 0.0
    menu_reads = 0

    def do_GET(self):
        with self.lock:
            if self.path == "/health":
                self.send_json(200, {"status": "ok"})
            elif self.path == "/menu":
                if CafeHandler.menu_cache is None or time.monotonic() >= CafeHandler.menu_cache_expires:
                    CafeHandler.menu_reads += 1
                    rows = self.db.execute("SELECT * FROM menu ORDER BY rowid").fetchall()
                    items = [{"id": r["id"], "name": r["name"], "price": money(r["price_pence"]), "kind": r["kind"]} for r in rows]
                    CafeHandler.menu_cache = {"items": items}
                    CafeHandler.menu_cache_expires = time.monotonic() + self.menu_cache_seconds
                self.send_json(200, CafeHandler.menu_cache)
            elif self.path.startswith("/orders/"):
                row = self.db.execute("SELECT * FROM orders WHERE id = ?", (self.path.split("/")[2],)).fetchone()
                if row is None:
                    self.send_json(404, {"error": "no such order"})
                else:
                    self.send_json(200, {"id": row["id"], "customer": row["customer"],
                                         "items": row["items"].split(","), "total": money(row["total_pence"])})
            elif self.path.startswith("/loyalty/"):
                customer = self.path.split("/")[2]
                row = self.db.execute("SELECT * FROM loyalty_cards WHERE customer = ?", (customer,)).fetchone()
                stamps, free = (row["stamps"], row["free_drinks"]) if row else (0, 0)
                self.send_json(200, {"customer": customer, "stamps": stamps, "free_drinks": free})
            elif self.path == "/stock":
                rows = self.db.execute("SELECT * FROM stock ORDER BY rowid").fetchall()
                body = {r["ingredient"]: r["amount"] for r in rows}
                body["reorder"] = [r["ingredient"] for r in rows if r["amount"] < r["reorder_below"]]
                self.send_json(200, body)
            else:
                self.send_json(404, {"error": "not found"})

    def do_POST(self):
        with self.lock:
            if self.path != "/orders":
                self.send_json(404, {"error": "not found"})
                return
            body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
            customer, items = body.get("customer"), body.get("items") or []
            if not customer or not items:
                self.send_json(400, {"error": "an order needs a customer and at least one item"})
                return
            total, drinks = 0, 0
            for item in items:
                row = self.db.execute("SELECT * FROM menu WHERE id = ?", (item,)).fetchone()
                if row is None:
                    self.db.rollback()
                    self.send_json(400, {"error": f"unknown item: {item}"})
                    return
                total += row["price_pence"]
                if row["kind"] == "drink":
                    drinks += 1
                for ingredient in ("milk_ml", "coffee_g", "croissants"):
                    self.db.execute("UPDATE stock SET amount = amount - ? WHERE ingredient = ?", (row[ingredient], ingredient))
            cursor = self.db.execute("INSERT INTO orders (customer, items, total_pence) VALUES (?, ?, ?)",
                                     (customer, ",".join(items), total))
            card = self.db.execute("SELECT * FROM loyalty_cards WHERE customer = ?", (customer,)).fetchone()
            stamps, free = (card["stamps"], card["free_drinks"]) if card else (0, 0)
            stamps += drinks
            if stamps >= 8:
                free += stamps // 8
                stamps = stamps % 8
            self.db.execute("INSERT OR REPLACE INTO loyalty_cards VALUES (?, ?, ?)", (customer, stamps, free))
            self.db.commit()
            self.send_json(201, {"id": cursor.lastrowid, "customer": customer, "items": items,
                                 "total": money(total), "stamps": stamps})

    def do_PUT(self):
        with self.lock:
            if not self.path.startswith("/menu/"):
                self.send_json(404, {"error": "not found"})
                return
            item = self.path.split("/")[2]
            body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
            pence = int(Decimal(body["price"]) * 100)
            self.db.execute(
                "INSERT INTO menu VALUES (?, ?, ?, ?, 0, 0, 0) ON CONFLICT(id) DO UPDATE SET name = excluded.name, "
                "price_pence = excluded.price_pence, kind = excluded.kind",
                (item, body["name"], pence, body["kind"]),
            )
            self.db.commit()
            self.send_json(200, {"id": item, "name": body["name"], "price": money(pence), "kind": body["kind"]})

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


class Running:
    """A café started in the background, for the tests."""

    def __init__(self, server):
        self.server = server
        self.url = f"http://127.0.0.1:{server.server_port}"
        threading.Thread(target=server.serve_forever, kwargs={"poll_interval": 0.05}, daemon=True).start()

    def stop(self):
        self.server.shutdown()
        self.server.server_close()


def start(data_dir=DATA, port=0, cache_menu=0):
    CafeHandler.db = create_database(data_dir)
    CafeHandler.menu_cache_seconds, CafeHandler.menu_cache, CafeHandler.menu_reads = cache_menu, None, 0
    return Running(ThreadingHTTPServer(("127.0.0.1", port), CafeHandler))


def serve_forever(port, cache_menu=0):
    running = start(DATA, port, cache_menu)
    print("Starting the Learn Café...")
    print(f"  cafe     {running.url}  (everything)")
    print("Press Ctrl+C to stop.", flush=True)
    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        running.stop()
        print("\nStopped the Learn Café.")
        sys.exit(0)
