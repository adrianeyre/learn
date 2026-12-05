"""Setting up OpenTelemetry for one service: where its metrics and traces go.

This is the only file that uses the OpenTelemetry **SDK**. The services only use the **API** (`metrics.get_meter`
and `trace.get_tracer`), so changing where telemetry goes, or how often, never means changing the services.

Both exporters here are the SDK's console exporters, writing one line of JSON at a time to files in telemetry/
rather than to the terminal, so `python -m cafe metrics` and `python -m cafe trace` can read them back:

- metrics every couple of seconds, to telemetry/<service>-metrics.jsonl;
- each span as soon as it ends, to telemetry/<service>-traces.jsonl.
"""

from opentelemetry import metrics, trace
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.metrics.export import ConsoleMetricExporter, PeriodicExportingMetricReader
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import ConsoleSpanExporter, SimpleSpanProcessor

from cafe.processes import TELEMETRY

EXPORT_EVERY_MS = 2000


def one_line(data):
    return data.to_json(indent=None) + "\n"


def setup(service):
    """Sends this service's metrics and spans to files in telemetry/."""
    TELEMETRY.mkdir(parents=True, exist_ok=True)
    resource = Resource.create({"service.name": service})

    exporter = ConsoleMetricExporter(out=open(TELEMETRY / f"{service}-metrics.jsonl", "a"), formatter=one_line)
    reader = PeriodicExportingMetricReader(exporter, export_interval_millis=EXPORT_EVERY_MS)
    metrics.set_meter_provider(MeterProvider(resource=resource, metric_readers=[reader]))

    spans = ConsoleSpanExporter(out=open(TELEMETRY / f"{service}-traces.jsonl", "a"), formatter=one_line)
    tracer_provider = TracerProvider(resource=resource)
    tracer_provider.add_span_processor(SimpleSpanProcessor(spans))  # export each span as soon as it ends
    trace.set_tracer_provider(tracer_provider)


def shutdown():
    """Writes out anything still waiting to be exported. The services call this as they stop."""
    for provider in (metrics.get_meter_provider(), trace.get_tracer_provider()):
        if hasattr(provider, "shutdown"):
            provider.shutdown()
