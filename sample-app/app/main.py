"""The Learn Café: the Sample App used throughout the Docker, Kubernetes, Kafka and HTTP & curl Courses (PRD §10.1).

A small web service with just enough moving parts for every Lesson:

- ``GET /`` says hello and names the machine (container or Pod) that answered,
  which makes scaling and load balancing visible.
- ``GET /healthz`` is a health check for Docker, Kubernetes probes and CI.
- ``GET /orders`` and ``POST /orders`` keep orders in a JSON file under
  ``DATA_DIR``, so you can see data vanish with a container, or survive in a
  volume.
- ``/api/...`` is a bigger café API for the HTTP & curl Course: every common method and status code, redirects,
  content negotiation, a cookie session, caching with ETags, CORS, three kinds of authentication and a flaky
  endpoint. It lives in ``app/api.py`` (which lists its own settings) and changes nothing above.
- ``GET /metrics`` is a Prometheus endpoint, and JSON logs, traces and a fault switch can be turned on, for the
  Monitoring with Prometheus & Grafana Course. They live in ``app/telemetry.py``, which lists their settings.

Settings come from environment variables, so the same image runs anywhere:

- ``GREETING``: the welcome message (a ConfigMap in Kubernetes).
- ``CAFE_NAME``: shown in the welcome message.
- ``DATA_DIR``: where orders are saved (a volume or PersistentVolumeClaim).
- ``ADMIN_TOKEN``: when set, ``DELETE /orders`` needs it (a Secret in Kubernetes).
- ``KITCHEN_URL``: when set (for example ``http://kitchen:8000``), ``POST /orders`` sends each order to the kitchen
  service (``app/kitchen.py``) first, and answers 502 if the kitchen can't take it. Unset, nothing changes.
- ``KITCHEN_TIMEOUT_SECONDS``: how long to wait for the kitchen (default 5).
"""

from __future__ import annotations

import json
import logging
import os
import socket
import threading
from datetime import UTC, datetime
from pathlib import Path

from flask import Flask, jsonify, request
from prometheus_client import Counter

from app import api, telemetry

MENU = ("coffee", "tea", "hot chocolate", "cake", "toast")

_lock = threading.Lock()

ORDERS = Counter("cafe_orders_total", "Orders placed at the café, by menu item.", ["item"])


def _orders_file(app: Flask) -> Path:
    return Path(app.config["DATA_DIR"]) / "orders.json"


def _load(app: Flask) -> list[dict]:
    path = _orders_file(app)
    if not path.exists():
        return []
    return json.loads(path.read_text(encoding="utf-8"))


def _save(app: Flask, orders: list[dict]) -> None:
    path = _orders_file(app)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(orders, indent=2), encoding="utf-8")
    tmp.replace(path)


def create_app(config: dict | None = None) -> Flask:
    app = Flask(__name__)
    app.config.update(
        GREETING=os.environ.get("GREETING", "Welcome to the Learn Café!"),
        CAFE_NAME=os.environ.get("CAFE_NAME", "Learn Café"),
        DATA_DIR=os.environ.get("DATA_DIR", "/data"),
        ADMIN_TOKEN=os.environ.get("ADMIN_TOKEN", ""),
        KITCHEN_URL=os.environ.get("KITCHEN_URL", ""),
        KITCHEN_TIMEOUT_SECONDS=float(os.environ.get("KITCHEN_TIMEOUT_SECONDS", "5")),
    )
    if config:
        app.config.update(config)

    @app.get("/")
    def index():
        return jsonify(
            message=app.config["GREETING"],
            cafe=app.config["CAFE_NAME"],
            served_by=socket.gethostname(),
            menu=list(MENU),
        )

    @app.get("/healthz")
    def healthz():
        return jsonify(status="ok")

    @app.get("/orders")
    def list_orders():
        with _lock:
            return jsonify(orders=_load(app))

    @app.post("/orders")
    def place_order():
        body = request.get_json(silent=True) or {}
        item = str(body.get("item", "")).strip().lower()
        customer = str(body.get("customer", "")).strip()
        if item not in MENU:
            return jsonify(error=f"item must be one of: {', '.join(MENU)}"), 400
        if not customer:
            return jsonify(error="customer is required"), 400
        kitchen = app.config["KITCHEN_URL"]
        if kitchen:
            status, _ticket = telemetry.post_json(
                f"{kitchen.rstrip('/')}/tickets", {"item": item}, app.config["KITCHEN_TIMEOUT_SECONDS"]
            )
            if status != 201:
                telemetry.event("the kitchen could not take the order", logging.ERROR, item=item, kitchen_status=status)
                return jsonify(error="the kitchen could not take the order"), 502
        with _lock:
            orders = _load(app)
            order = {
                "id": len(orders) + 1,
                "item": item,
                "customer": customer,
                "placed_at": datetime.now(UTC).isoformat(timespec="seconds"),
            }
            orders.append(order)
            _save(app, orders)
        ORDERS.labels(item).inc()
        telemetry.event("order placed", order_id=order["id"], item=item)
        return jsonify(order), 201

    @app.delete("/orders")
    def clear_orders():
        token = app.config["ADMIN_TOKEN"]
        if token and request.headers.get("Authorization") != f"Bearer {token}":
            return jsonify(error="a valid admin token is required"), 401
        with _lock:
            _save(app, [])
        return "", 204

    api.init_app(app)
    telemetry.init_app(app, "cafe")
    return app


app = create_app()
