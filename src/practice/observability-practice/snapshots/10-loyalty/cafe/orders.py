"""The Orders service: takes each customer's order, sends it to the Kitchen and answers when it's ready.

`python -m cafe up` starts it on http://127.0.0.1:8401, next to the Kitchen service.
"""

import logging
import threading
import time
from urllib.parse import urlsplit

from opentelemetry import metrics, propagate, trace
from opentelemetry.semconv.attributes.error_attributes import ERROR_TYPE
from opentelemetry.semconv.attributes.http_attributes import HTTP_REQUEST_METHOD, HTTP_RESPONSE_STATUS_CODE, HTTP_ROUTE
from opentelemetry.semconv.attributes.server_attributes import SERVER_ADDRESS, SERVER_PORT
from opentelemetry.semconv.attributes.url_attributes import URL_FULL, URL_PATH
from opentelemetry.trace import SpanKind, Status, StatusCode

from cafe import context, logs, loyalty, menu, telemetry, web

logger = logging.getLogger("cafe.orders")

OUTCOMES = {201: "placed", 400: "turned away", 502: "failed"}


def take_payment(card, pence):
    """Asks the card machine for the money. (In the practice café it always says yes.)"""
    time.sleep(0.010)
    return True


class Orders:
    def __init__(self, kitchen_url=web.KITCHEN_URL, meter_provider=None, tracer_provider=None):
        self.kitchen_url = kitchen_url
        self.orders = {}
        self.next_id = 1
        self.in_progress = 0
        self.lock = threading.Lock()

        self.tracer = trace.get_tracer("cafe.orders", tracer_provider=tracer_provider)
        meter = metrics.get_meter("cafe.orders", meter_provider=meter_provider)
        # A counter only goes up: how many orders, by item and by how they turned out.
        self.orders_counter = meter.create_counter(
            "cafe.orders", unit="{order}", description="Orders, by item and outcome"
        )
        # A histogram keeps every measurement in buckets, so you can ask how many orders took 250 ms or less.
        self.order_duration = meter.create_histogram(
            "cafe.order.duration", unit="ms", description="How long each order took, from asking to answer"
        )
        # A gauge is a reading that can go up or down, taken each time the metrics are exported.
        meter.create_observable_gauge(
            "cafe.orders.in_progress",
            callbacks=[lambda options: [metrics.Observation(self.in_progress)]],
            unit="{order}",
            description="Orders being made right now",
        )

    def place(self, request):
        """Places one order, and records how it went. Returns (HTTP status, reply)."""
        started = time.perf_counter()
        with self.lock:
            self.in_progress += 1
        try:
            status, reply = self._place(request, started)
        finally:
            with self.lock:
                self.in_progress -= 1
        # Only menu items become attribute values: anything a customer types could make endless new time series.
        item = request.get("item") if request.get("item") in menu.MENU else "not on the menu"
        self.orders_counter.add(1, {"item": item, "outcome": OUTCOMES[status]})
        self.order_duration.record(since(started), {"item": item})
        return status, reply

    def _place(self, request, started):
        item = request.get("item")
        milk = request.get("milk", "dairy")
        if item not in menu.MENU:
            logger.warning("order turned away", extra={"reason": "not on the menu", "item": item})
            return 400, {"error": f"{item!r} isn't on the menu"}
        if milk not in menu.MILKS:
            logger.warning("order turned away", extra={"reason": "unknown milk", "item": item, "milk": milk})
            return 400, {"error": f"we don't have {milk!r} milk"}
        milk = milk if menu.MENU[item].milky else None
        with self.lock:
            order_id = self.next_id
            self.next_id += 1

        span = trace.get_current_span()  # the span for the whole request: add what we now know about the order
        span.set_attributes({"cafe.order_id": order_id, "cafe.item": item, "cafe.customer": request.get("customer", "")})
        if milk:
            span.set_attribute("cafe.milk", milk)

        pence = menu.MENU[item].price
        with self.tracer.start_as_current_span("take payment") as payment:
            payment.set_attribute("cafe.total_pence", pence)
            take_payment(request.get("card"), pence)

        url = f"{self.kitchen_url}/tickets"
        with self.tracer.start_as_current_span(
            "call kitchen",
            kind=SpanKind.CLIENT,
            attributes={
                HTTP_REQUEST_METHOD: "POST",
                URL_FULL: url,
                SERVER_ADDRESS: urlsplit(url).hostname,
                SERVER_PORT: urlsplit(url).port,
            },
        ) as call:
            headers = {context.HEADER: context.correlation_id.get()}  # so the Kitchen logs the same id
            propagate.inject(headers)  # adds a traceparent header, so the Kitchen's spans join this trace
            status, _ = web.post_json(url, {"order": order_id, "item": item, "milk": milk}, headers=headers)
            call.set_attribute(HTTP_RESPONSE_STATUS_CODE, status)
            if status != 200:
                call.set_attribute(ERROR_TYPE, str(status))
                call.set_status(Status(StatusCode.ERROR, f"the kitchen answered {status}"))
        if status != 200:
            logger.error(
                "kitchen couldn't make the order",
                extra={"order_id": order_id, "item": item, "kitchen_status": status, "duration_ms": since(started)},
            )
            return 502, {"id": order_id, "error": "The kitchen couldn't make your order"}

        with self.tracer.start_as_current_span("loyalty points") as lookup:
            points, pages = loyalty.points(request.get("customer"))
            lookup.set_attributes({"cafe.customer": request.get("customer", ""), "cafe.loyalty.pages_read": pages})
            logger.info("loyalty points read", extra={"order_id": order_id, "points": points, "pages_read": pages})

        order = {
            "id": order_id,
            "customer": request.get("customer"),
            "item": item,
            "milk": milk,
            "total": menu.price(pence),
            "points": points,
            "status": "ready",
        }
        self.orders[order_id] = order
        logger.info(
            "order placed",
            extra={"order_id": order_id, "item": item, "milk": milk, "total_pence": pence, "duration_ms": since(started)},
        )
        return 201, order


def since(started):
    """Milliseconds since `started` (a time.perf_counter() reading), to one decimal place."""
    return round((time.perf_counter() - started) * 1000, 1)


class OrdersHandler(web.Handler):
    def do_GET(self):
        if self.path == "/health":
            return self.send_json(200, {"status": "ok"})
        if self.path == "/menu":
            return self.send_json(200, {name: menu.price(item.price) for name, item in menu.MENU.items()})
        order_id = self.path.removeprefix("/orders/")
        if self.path.startswith("/orders/") and order_id.isdigit() and int(order_id) in self.server.orders.orders:
            return self.send_json(200, self.server.orders.orders[int(order_id)])
        self.send_json(404, {"error": "not found"})

    def do_POST(self):
        if self.path != "/orders":
            return self.send_json(404, {"error": "not found"})
        # One span for the whole request. Spans started inside it, such as "call kitchen", become its children.
        # Attribute names from OpenTelemetry's semantic conventions, so any tool knows what they mean.
        with self.server.orders.tracer.start_as_current_span(
            "POST /orders",
            kind=SpanKind.SERVER,
            attributes={HTTP_REQUEST_METHOD: "POST", URL_PATH: self.path, HTTP_ROUTE: "/orders"},
        ) as span:
            status, reply = self.server.orders.place(self.read_json())
            span.set_attribute(HTTP_RESPONSE_STATUS_CODE, status)
            if status >= 500:
                span.set_attribute(ERROR_TYPE, str(status))
                span.set_status(Status(StatusCode.ERROR, reply["error"]))
            self.send_json(status, reply)


def main(port=web.ORDERS_PORT):
    logs.setup("orders")
    telemetry.setup("orders")
    server = web.make_server(OrdersHandler, port, orders=Orders())
    logger.info("listening", extra={"url": f"http://127.0.0.1:{server.server_port}"})
    web.run(server, on_stop=telemetry.shutdown)


if __name__ == "__main__":
    main()
