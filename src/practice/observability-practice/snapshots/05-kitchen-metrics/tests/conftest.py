import io
import json
import logging
import threading
import urllib.error
import urllib.request

import pytest
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.metrics.export import InMemoryMetricReader

from cafe import kitchen, logs, orders, web


def serve(handler, **state):
    server = web.make_server(handler, 0, **state)
    threading.Thread(target=server.serve_forever, kwargs={"poll_interval": 0.05}, daemon=True).start()
    return server


class Cafe:
    """Both services, running in this test on ports the computer chooses, with their metrics kept in memory."""

    def __init__(self):
        self.metric_reader = InMemoryMetricReader()
        self.meter_provider = MeterProvider(metric_readers=[self.metric_reader])
        self.kitchen_server = serve(kitchen.KitchenHandler, kitchen=kitchen.Kitchen(meter_provider=self.meter_provider))
        self.kitchen_url = f"http://127.0.0.1:{self.kitchen_server.server_port}"
        self.orders_server = serve(
            orders.OrdersHandler, orders=orders.Orders(self.kitchen_url, meter_provider=self.meter_provider)
        )
        self.url = f"http://127.0.0.1:{self.orders_server.server_port}"

    def order(self, **body):
        return web.post_json(f"{self.url}/orders", {"card": "4242 4242 4242 4242", **body})

    def get(self, path, url=None):
        try:
            with urllib.request.urlopen(f"{url or self.url}{path}") as response:
                return response.status, json.loads(response.read())
        except urllib.error.HTTPError as error:
            return error.code, json.loads(error.read())

    def metric(self, name):
        """{attributes: value} for a counter or gauge, or {attributes: data point} for a histogram."""
        data = self.metric_reader.get_metrics_data()
        for resource in data.resource_metrics if data else []:
            for scope in resource.scope_metrics:
                for metric in scope.metrics:
                    if metric.name == name:
                        return {
                            tuple(sorted(point.attributes.items())): getattr(point, "value", point)
                            for point in metric.data.data_points
                        }
        return {}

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
