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
from opentelemetry.semconv.attributes.service_attributes import SERVICE_NAME, SERVICE_VERSION

from cafe.processes import TELEMETRY

EXPORT_EVERY_MS = 2000
VERSION = "1.0.0"


def one_line(data):
    return data.to_json(indent=None) + "\n"


def setup(service):
    """Sends this service's metrics and spans to files in telemetry/."""
    TELEMETRY.mkdir(parents=True, exist_ok=True)
    # The resource says which program the telemetry came from. Resource.create also reads OTEL_SERVICE_NAME and
    # OTEL_RESOURCE_ATTRIBUTES from the environment, so you can add to it without changing any code.
    resource = Resource.create({SERVICE_NAME: service, SERVICE_VERSION: VERSION})

    exporter = ConsoleMetricExporter(out=open(TELEMETRY / f"{service}-metrics.jsonl", "a"), formatter=one_line)
    reader = PeriodicExportingMetricReader(exporter, export_interval_millis=EXPORT_EVERY_MS)
    metrics.set_meter_provider(MeterProvider(resource=resource, metric_readers=[reader]))

    spans = ConsoleSpanExporter(out=open(TELEMETRY / f"{service}-traces.jsonl", "a"), formatter=one_line)
    tracer_provider = TracerProvider(resource=resource)
    # SimpleSpanProcessor exports each span as soon as it ends, which suits a laptop. A busy service would use
    # BatchSpanProcessor instead, which sends spans in batches, in the background.
    tracer_provider.add_span_processor(SimpleSpanProcessor(spans))
    trace.set_tracer_provider(tracer_provider)


def shutdown():
    """Writes out anything still waiting to be exported. The services call this as they stop."""
    for provider in (metrics.get_meter_provider(), trace.get_tracer_provider()):
        if hasattr(provider, "shutdown"):
            provider.shutdown()
