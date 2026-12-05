import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Observability · OpenTelemetry — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    'The OpenTelemetry pipeline: the services call the API, the SDK’s provider and processor pass the telemetry on, and an exporter sends it to files or to a real backend',
  fallback: {
    image: '/scenes/observability-opentelemetry.svg',
    alt: 'A pipeline drawn left to right. First, "Your code (orders.py, kitchen.py)" calls a thin layer labelled "API: get_tracer, start_as_current_span, set_attribute". An arrow leads into a large box labelled "SDK (only in telemetry.py)", which holds three boxes in a row: "Provider (TracerProvider, MeterProvider, with the resource: service.name, service.version)", "Processor or reader (SimpleSpanProcessor or BatchSpanProcessor; PeriodicExportingMetricReader)" and "Exporter". From the exporter, a solid arrow goes to "telemetry/ files (console exporter)" and a dashed arrow goes to "A real backend (OTLP exporter, often through a Collector)". A note under the code says "the same span names and attributes whichever exporter: http.request.method, http.route, http.response.status_code, error.type".',
  },
  initial: {
    camera: { position: [0, 6, 13], target: [0, 1, 0] },
    description:
      'A pipeline from left to right: the café’s two services, then the API, then the SDK’s provider, processor and exporter, and at the end a pile of telemetry files.',
  },
  steps: {
    'api-and-sdk': {
      camera: { position: [-3, 5, 10], target: [-2.5, 1, 0] },
      highlight: ['api', 'sdk'],
      keyTerm: 'API and SDK',
      description:
        'The two services, in violet, only touch the thin teal API in front of them. Everything behind it, in the grey SDK, is set up once and decides what happens to what they record.',
    },
    'the-pipeline': {
      camera: { position: [1, 5, 10], target: [1, 1, 0] },
      highlight: ['provider', 'processor', 'exporter'],
      keyTerm: 'Provider, processor, exporter',
      description:
        'Telemetry moves through the SDK in order: the provider hands out tracers and meters, the processor or reader passes spans and metrics on, and the exporter writes them out to the files.',
    },
    'the-resource': {
      camera: { position: [0, 4, 8], target: [0, 1.3, 0] },
      highlight: ['resource'],
      keyTerm: 'Resource',
      description:
        'Each packet of telemetry now carries a yellow label: the resource. It says which program sent it, such as service.name orders and service.version 1.0.0, whatever the work was.',
    },
    'made-up-names': {
      camera: { position: [0, 4, 8], target: [0, 1.3, 0] },
      highlight: ['packets'],
      keyTerm: 'Made-up names',
      description:
        'The packets are pink and all different shapes: attributes named method, path and status, which mean something to the café’s developers but nothing to a tool.',
    },
    'semantic-conventions': {
      camera: { position: [0, 4, 8], target: [0, 1.3, 0] },
      highlight: ['packets'],
      keyTerm: 'Semantic conventions',
      description:
        'Now every packet is the same teal shape: attributes named by the semantic conventions, such as http.request.method and http.response.status_code, which every tool understands.',
    },
    'swap-the-exporter': {
      camera: { position: [4, 5, 10], target: [4, 1, 0.5] },
      highlight: ['exporter', 'backend'],
      keyTerm: 'Swap the exporter',
      description:
        'A real backend appears beside the files, and the packets now flow to it instead. Only the exporter at the end of the SDK changed. The services and the API, on the left, did not move.',
    },
  },
  hotspots: [],
});
