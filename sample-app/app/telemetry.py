"""Logs, metrics and traces for the Learn Café (Monitoring with Prometheus & Grafana Course, PRD §10.38).

``init_app(app, service)`` adds the three signals to a Flask app. The café (``app/main.py``) and the kitchen
(``app/kitchen.py``) both use it, so the two services look the same in Loki, Prometheus and Tempo.

- **Metrics** are always on: ``GET /metrics`` is a Prometheus endpoint (``prometheus-client``) with
  ``http_requests_total``, ``http_request_duration_seconds`` and ``http_requests_in_progress``, labelled by the
  route's pattern (``/api/menu/<item_id>``), never by the raw path, so the number of series stays small.
- **Logs** are opt-in: ``LOG_FORMAT=json`` writes one JSON object per line to stdout for every request and event,
  with the trace and span ids when tracing is on. ``LOG_FILE`` writes the same lines to a file too, which the
  OpenTelemetry Collector tails and ships to Loki. Without ``LOG_FORMAT`` nothing new is printed.
- **Traces** are opt-in: when ``OTEL_EXPORTER_OTLP_ENDPOINT`` is set, every request is a server span sent over
  OTLP/HTTP, and ``post_json`` passes the trace on to the next service in a ``traceparent`` header.
- **Faults** are opt-in: ``FAULTS_ENABLED=true`` adds ``GET``/``PUT``/``DELETE /faults``, a switch that makes the
  service slow (``delay_seconds``) or fail (``error_rate``, 0–1) so there is something to find.
  ``FAULT_DELAY_SECONDS`` and ``FAULT_ERROR_RATE`` set where it starts.

``/metrics``, ``/healthz`` and ``/faults`` are left out of the request metrics, logs and traces: they are for the
monitoring itself, and would only add noise. The same settings are read by both services; ``OTEL_SERVICE_NAME``
overrides the service name.
"""

from __future__ import annotations

import json
import logging
import math
import os
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import UTC, datetime
from logging.handlers import RotatingFileHandler
from typing import Any

from flask import Flask, Response, g, jsonify, request
from opentelemetry import context, propagate, trace
from opentelemetry.trace import SpanKind, Status, StatusCode
from prometheus_client import (
    CONTENT_TYPE_LATEST,
    Counter,
    Gauge,
    Histogram,
    disable_created_metrics,
    generate_latest,
)

# Leave out the extra *_created series (when each counter started): PromQL doesn't need them, and they're noise.
disable_created_metrics()

# Routes that are about the monitoring, not the café: no request metrics, logs or spans for them.
QUIET_PATHS = frozenset({"/metrics", "/healthz", "/faults"})

# Latency buckets in seconds. 0.25 and 0.5 are SLO thresholds the Course uses, so they are bucket edges.
BUCKETS = (0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0)

REQUESTS = Counter(
    "http_requests_total",
    "HTTP requests answered, by method, route pattern and status code.",
    ["method", "route", "status"],
)
DURATION = Histogram(
    "http_request_duration_seconds",
    "How long HTTP requests took to answer, in seconds.",
    ["method", "route"],
    buckets=BUCKETS,
)
IN_PROGRESS = Gauge("http_requests_in_progress", "HTTP requests being answered right now.")
FAULT_DELAY = Gauge("fault_delay_seconds", "The extra delay the fault switch adds to each request, in seconds.")
FAULT_ERROR_RATE = Gauge("fault_error_rate", "The share of requests (0-1) the fault switch makes fail.")

log = logging.getLogger("learn_cafe")


# ---- Logs ------------------------------------------------------------------------------------------------------


class JsonFormatter(logging.Formatter):
    """One JSON object per line: time, level, service and message first, then the record's fields."""

    def __init__(self, service: str) -> None:
        super().__init__()
        self.service = service

    def format(self, record: logging.LogRecord) -> str:
        line: dict[str, Any] = {
            "time": datetime.fromtimestamp(record.created, UTC)
            .isoformat(timespec="milliseconds")
            .replace("+00:00", "Z"),
            "level": record.levelname.lower(),
            "service": self.service,
            "msg": record.getMessage(),
        }
        line.update(getattr(record, "fields", {}))
        span = trace.get_current_span().get_span_context()
        if span.is_valid:
            line["trace_id"] = format(span.trace_id, "032x")
            line["span_id"] = format(span.span_id, "016x")
        return json.dumps(line, ensure_ascii=False)


def setup_logging(service: str, log_format: str = "", log_file: str = "") -> None:
    """Send the ``learn_cafe`` logger to stdout (and a file) as JSON, or nowhere when ``log_format`` isn't json."""
    for handler in list(log.handlers):
        log.removeHandler(handler)
        handler.close()
    log.propagate = False
    if log_format.lower() != "json":
        log.addHandler(logging.NullHandler())
        return
    log.setLevel(logging.INFO)
    handlers: list[logging.Handler] = [logging.StreamHandler(sys.stdout)]
    if log_file:
        os.makedirs(os.path.dirname(log_file) or ".", exist_ok=True)
        # Rotate at 10 MB and keep one old file, so steady traffic can't fill the disk. The Collector follows it.
        handlers.append(RotatingFileHandler(log_file, maxBytes=10_000_000, backupCount=1, encoding="utf-8"))
    for handler in handlers:
        handler.setFormatter(JsonFormatter(service))
        log.addHandler(handler)


def event(message: str, level: int = logging.INFO, **fields: Any) -> None:
    """Log one event with structured fields, for example ``event("order placed", order_id=3, item="tea")``."""
    log.log(level, message, extra={"fields": fields})


# ---- Traces ----------------------------------------------------------------------------------------------------


def setup_tracing(service: str, exporter: Any = None) -> None:
    """Export spans over OTLP/HTTP when ``OTEL_EXPORTER_OTLP_ENDPOINT`` is set (or to ``exporter``, in tests).

    Without either, the OpenTelemetry API's no-op tracer is used: spans cost nothing and nothing is sent.
    """
    if exporter is None and not os.environ.get("OTEL_EXPORTER_OTLP_ENDPOINT"):
        return
    from opentelemetry.sdk.resources import Resource
    from opentelemetry.sdk.trace import TracerProvider
    from opentelemetry.sdk.trace.export import BatchSpanProcessor, SimpleSpanProcessor

    if exporter is None:
        from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter

        processor: Any = BatchSpanProcessor(OTLPSpanExporter())
    else:
        processor = SimpleSpanProcessor(exporter)
    provider = TracerProvider(resource=Resource.create({"service.name": service}))
    provider.add_span_processor(processor)
    trace.set_tracer_provider(provider)


def tracer() -> trace.Tracer:
    return trace.get_tracer("learn_cafe")


def post_json(url: str, body: dict[str, Any], timeout: float = 5.0) -> tuple[int, dict[str, Any]]:
    """POST JSON to another service inside a client span, passing the trace on in a ``traceparent`` header.

    Returns the status code and the JSON body. A connection error or timeout returns status 0, so callers have
    one thing to check.
    """
    parts = urllib.parse.urlsplit(url)
    # Named after where it goes, such as "POST kitchen:8000/tickets", so it's easy to tell from the server's span.
    with tracer().start_as_current_span(f"POST {parts.netloc}{parts.path}", kind=SpanKind.CLIENT) as span:
        span.set_attribute("http.request.method", "POST")
        span.set_attribute("url.full", url)
        headers = {"Content-Type": "application/json"}
        propagate.inject(headers)
        req = urllib.request.Request(url, data=json.dumps(body).encode(), headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                status, payload = resp.status, resp.read()
        except urllib.error.HTTPError as err:
            status, payload = err.code, err.read()
        except (urllib.error.URLError, TimeoutError) as err:
            span.set_status(Status(StatusCode.ERROR, str(err)))
            return 0, {"error": str(err)}
        span.set_attribute("http.response.status_code", status)
        if status >= 500:
            span.set_status(Status(StatusCode.ERROR))
        try:
            return status, json.loads(payload or b"{}")
        except ValueError:
            return status, {}


# ---- Faults ----------------------------------------------------------------------------------------------------


class Faults:
    """A switch that makes a service slow or makes it fail, the same way every time.

    ``error_rate`` 0.1 fails exactly 1 request in 10 (the 10th, 20th, ...), not a random tenth, so a Lab's numbers
    come out the same on every run. Kept in memory: run one gunicorn worker (with threads) so there's one switch.
    """

    def __init__(self, delay_seconds: float = 0.0, error_rate: float = 0.0) -> None:
        self._lock = threading.Lock()
        self._count = 0
        self.set(delay_seconds, error_rate)

    def set(self, delay_seconds: float, error_rate: float) -> None:
        if not 0 <= delay_seconds <= 30:
            raise ValueError("delay_seconds must be between 0 and 30")
        if not 0 <= error_rate <= 1:
            raise ValueError("error_rate must be between 0 and 1")
        with self._lock:
            self.delay_seconds = float(delay_seconds)
            self.error_rate = float(error_rate)
            self._count = 0
        FAULT_DELAY.set(self.delay_seconds)
        FAULT_ERROR_RATE.set(self.error_rate)

    def as_dict(self) -> dict[str, float]:
        return {"delay_seconds": self.delay_seconds, "error_rate": self.error_rate}

    def should_fail(self) -> bool:
        with self._lock:
            self._count += 1
            n = self._count
        return math.floor(n * self.error_rate) > math.floor((n - 1) * self.error_rate)


def _fault_routes(app: Flask, faults: Faults) -> None:
    @app.get("/faults")
    def get_faults():
        return jsonify(faults.as_dict())

    @app.put("/faults")
    def set_faults():
        body = request.get_json(silent=True) or {}
        try:
            faults.set(
                float(body.get("delay_seconds", faults.delay_seconds)),
                float(body.get("error_rate", faults.error_rate)),
            )
        except (TypeError, ValueError) as err:
            return jsonify(error=str(err)), 400
        event("faults changed", logging.WARNING, **faults.as_dict())
        return jsonify(faults.as_dict())

    @app.delete("/faults")
    def clear_faults():
        faults.set(0, 0)
        event("faults cleared", **faults.as_dict())
        return jsonify(faults.as_dict())


# ---- Putting it together ---------------------------------------------------------------------------------------


def _env_flag(name: str) -> bool:
    return os.environ.get(name, "").lower() in ("1", "true", "yes", "on")


def init_app(app: Flask, service: str, exporter: Any = None) -> None:
    """Add metrics (always), and JSON logs, traces and the fault switch (when their settings are on)."""
    service = os.environ.get("OTEL_SERVICE_NAME", service)
    app.config.setdefault("LOG_FORMAT", os.environ.get("LOG_FORMAT", ""))
    app.config.setdefault("LOG_FILE", os.environ.get("LOG_FILE", ""))
    app.config.setdefault("FAULTS_ENABLED", _env_flag("FAULTS_ENABLED"))
    setup_logging(service, app.config["LOG_FORMAT"], app.config["LOG_FILE"])
    setup_tracing(service, exporter)

    faults = Faults(float(os.environ.get("FAULT_DELAY_SECONDS", "0")), float(os.environ.get("FAULT_ERROR_RATE", "0")))
    app.extensions["faults"] = faults
    if app.config["FAULTS_ENABLED"]:
        _fault_routes(app, faults)

    @app.get("/metrics")
    def metrics():
        return Response(generate_latest(), mimetype=CONTENT_TYPE_LATEST)

    @app.before_request
    def _start():
        if request.path in QUIET_PATHS:
            return None
        g.telemetry_start = time.perf_counter()
        IN_PROGRESS.inc()
        route = request.url_rule.rule if request.url_rule else "unmatched"
        parent = propagate.extract(request.headers)
        span = tracer().start_span(f"{request.method} {route}", context=parent, kind=SpanKind.SERVER)
        span.set_attribute("http.request.method", request.method)
        span.set_attribute("http.route", route)
        span.set_attribute("url.path", request.path)
        g.telemetry_span = span
        g.telemetry_token = context.attach(trace.set_span_in_context(span))
        if not app.config["FAULTS_ENABLED"]:
            return None
        if faults.delay_seconds:
            with tracer().start_as_current_span("fault: delay") as delay:
                delay.set_attribute("fault.delay_seconds", faults.delay_seconds)
                time.sleep(faults.delay_seconds)
        if faults.should_fail():
            event("fault switch failed this request", logging.ERROR, path=request.path)
            return jsonify(error="the fault switch failed this request"), 500
        return None

    @app.after_request
    def _finish(response: Response) -> Response:
        start = g.pop("telemetry_start", None)
        if start is None:
            return response
        elapsed = time.perf_counter() - start
        route = request.url_rule.rule if request.url_rule else "unmatched"
        status = response.status_code
        REQUESTS.labels(request.method, route, str(status)).inc()
        DURATION.labels(request.method, route).observe(elapsed)
        span = g.get("telemetry_span")
        if span is not None:
            span.set_attribute("http.response.status_code", status)
            if status >= 500:
                span.set_status(Status(StatusCode.ERROR))
        level = logging.ERROR if status >= 500 else logging.WARNING if status >= 400 else logging.INFO
        event(
            "request",
            level,
            method=request.method,
            path=request.path,
            route=route,
            status=status,
            duration_ms=round(elapsed * 1000, 1),
        )
        return response

    @app.teardown_request
    def _end(_error: BaseException | None) -> None:
        span = g.pop("telemetry_span", None)
        if span is None:
            return
        IN_PROGRESS.dec()
        token = g.pop("telemetry_token", None)
        if token is not None:
            context.detach(token)
        span.end()
