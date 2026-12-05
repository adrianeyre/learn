"""The café's kitchen: a second small service, so a trace has two hops (Monitoring with Prometheus & Grafana).

When the café is given ``KITCHEN_URL``, every ``POST /orders`` asks the kitchen to make the item first. The kitchen
takes a moment to make each item, and its fault switch (``FAULTS_ENABLED``, see ``app/telemetry.py``) can make it
slow or make it fail, so the slow hop or the failing hop shows up in Tempo, Prometheus and Loki.

- ``POST /tickets`` with ``{"item": "tea"}`` makes the item and answers 201 with the ticket number.
- ``GET /healthz`` and ``GET /metrics`` are the same as the café's.

Run it with the café's image: ``gunicorn --workers 1 --threads 8 app.kitchen:app``.
"""

from __future__ import annotations

import itertools
import threading
import time

from flask import Flask, jsonify, request
from prometheus_client import Counter

from app import telemetry

# How long each item takes to make, in seconds. Kept short: the fault switch adds the real slowness.
PREP_SECONDS = {"coffee": 0.03, "tea": 0.02, "hot chocolate": 0.04, "cake": 0.01, "toast": 0.06}

TICKETS = Counter("kitchen_tickets_total", "Tickets the kitchen has made, by menu item.", ["item"])


def create_app(config: dict | None = None) -> Flask:
    app = Flask(__name__)
    if config:
        app.config.update(config)
    tickets = itertools.count(1)
    lock = threading.Lock()

    @app.get("/healthz")
    def healthz():
        return jsonify(status="ok")

    @app.post("/tickets")
    def make_ticket():
        body = request.get_json(silent=True) or {}
        item = str(body.get("item", "")).strip().lower()
        if item not in PREP_SECONDS:
            return jsonify(error=f"item must be one of: {', '.join(PREP_SECONDS)}"), 400
        with telemetry.tracer().start_as_current_span(f"make {item}") as span:
            span.set_attribute("cafe.item", item)
            time.sleep(PREP_SECONDS[item])
        with lock:
            ticket = next(tickets)
        TICKETS.labels(item).inc()
        telemetry.event("ticket made", ticket=ticket, item=item)
        return jsonify(ticket=ticket, item=item), 201

    telemetry.init_app(app, "kitchen")
    return app


app = create_app()
