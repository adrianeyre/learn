"""Setting up OpenTelemetry for one service: where its metrics go.

This is the only file that uses the OpenTelemetry **SDK**. The services only use the **API** (`metrics.get_meter`),
so changing where telemetry goes, or how often, never means changing the services.

The metric exporter here is the SDK's console exporter, writing one line of JSON every few seconds to
telemetry/<service>-metrics.jsonl rather than to the terminal, so `python -m cafe metrics` can read it back.
"""

from opentelemetry import metrics
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.metrics.export import ConsoleMetricExporter, PeriodicExportingMetricReader
from opentelemetry.sdk.resources import Resource

from cafe.processes import TELEMETRY

EXPORT_EVERY_MS = 2000


def one_line(data):
    return data.to_json(indent=None) + "\n"


def setup(service):
    """Sends this service's metrics to telemetry/<service>-metrics.jsonl, every couple of seconds."""
    TELEMETRY.mkdir(parents=True, exist_ok=True)
    resource = Resource.create({"service.name": service})
    exporter = ConsoleMetricExporter(out=open(TELEMETRY / f"{service}-metrics.jsonl", "a"), formatter=one_line)
    reader = PeriodicExportingMetricReader(exporter, export_interval_millis=EXPORT_EVERY_MS)
    metrics.set_meter_provider(MeterProvider(resource=resource, metric_readers=[reader]))


def shutdown():
    """Writes out anything still waiting to be exported. The services call this as they stop."""
    provider = metrics.get_meter_provider()
    if hasattr(provider, "shutdown"):
        provider.shutdown()
