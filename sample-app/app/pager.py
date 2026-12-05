"""A pretend pager: where Alertmanager sends the café's alerts (Monitoring with Prometheus & Grafana › Alerting).

A real team would get a phone call, a chat message or an email. Here, Alertmanager's webhook posts each
notification to ``POST /alerts``, and the pager prints one line per alert, so ``docker compose logs pager`` shows
who was paged, for what, and when the problem was resolved::

    [kitchen-pager] FIRING KitchenSlow (service=kitchen, severity=ticket): The kitchen is slow

``?receiver=`` names the receiver (Alertmanager also sends it in the body). ``GET /alerts`` lists the last 50.
Run it with the café's image: ``gunicorn --workers 1 app.pager:app``.
"""

from __future__ import annotations

from collections import deque
from typing import Any

from flask import Flask, jsonify, request

SHOWN_LABELS = ("service", "severity", "team")


def describe(alert: dict[str, Any], receiver: str) -> str:
    """One readable line for one alert in an Alertmanager webhook notification."""
    labels = alert.get("labels", {})
    shown = ", ".join(f"{key}={labels[key]}" for key in SHOWN_LABELS if key in labels)
    summary = alert.get("annotations", {}).get("summary", "")
    status = str(alert.get("status", "firing")).upper()
    line = f"[{receiver}] {status} {labels.get('alertname', '?')}"
    if shown:
        line += f" ({shown})"
    return f"{line}: {summary}" if summary else line


def create_app() -> Flask:
    app = Flask(__name__)
    received: deque[str] = deque(maxlen=50)

    @app.get("/healthz")
    def healthz():
        return jsonify(status="ok")

    @app.post("/alerts")
    def page():
        body = request.get_json(silent=True) or {}
        receiver = request.args.get("receiver") or body.get("receiver", "pager")
        for alert in body.get("alerts", []):
            line = describe(alert, receiver)
            received.append(line)
            print(line, flush=True)
        return jsonify(received=len(body.get("alerts", [])))

    @app.get("/alerts")
    def history():
        return jsonify(alerts=list(received))

    return app


app = create_app()
