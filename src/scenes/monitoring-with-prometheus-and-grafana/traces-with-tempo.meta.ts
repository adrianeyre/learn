import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Monitoring with Prometheus & Grafana · Traces with Tempo — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café and the kitchen on the left, the OpenTelemetry Collector in the middle and Tempo on the right holding stored traces, with one order's waterfall of five span bars in front",
  fallback: {
    image: '/scenes/monitoring-with-prometheus-and-grafana-traces-with-tempo.svg',
    alt: 'How a café order\'s trace reaches Tempo and how to read it. On the left, "café" calls "kitchen" with a "traceparent" header. Both send spans over OTLP to a grey "OpenTelemetry Collector", which sends them to a teal "Tempo" store, searched with the TraceQL query "{ span.http.route = "/orders" && duration > 300ms }". Below is one trace\'s waterfall: "POST /orders" (café, 444 ms), under it "POST kitchen:8000/tickets" (café, 443 ms), under that "POST /tickets" (kitchen, 441 ms), and under that "fault: delay" (kitchen, 400 ms, in orange, marked "the slow hop") and "make hot chocolate" (kitchen, 40 ms). On the right, "Loki" is linked to Tempo by "trace_id", labelled "logs for this span" one way and "View trace" the other, and "Prometheus" receives "span metrics" from the Collector.',
  },
  initial: {
    camera: { position: [-0.5, 8, 13], target: [-0.5, 0.8, 1] },
    description:
      'Two violet blocks, the café and the kitchen, stand on the left. Teal roads lead to the grey Collector and on to Tempo, a teal floor of small stored-trace blocks. In front lies a waterfall of five bars, one per span.',
  },
  steps: {
    'spans-and-traces': {
      camera: { position: [-2.5, 5, 9], target: [-2.5, 0.2, 3.8] },
      highlight: ['waterfall'],
      keyTerm: 'Spans and traces',
      description:
        'The five span bars of one order light up: two violet café spans on top, and three teal kitchen spans under them, each bar starting when its span started and as long as it took.',
    },
    'sending-traces': {
      camera: { position: [-4, 6, 7], target: [-4, 0.6, -0.4] },
      highlight: ['traceparent', 'roads', 'collector'],
      keyTerm: 'Context propagation and OTLP',
      description:
        "A short teal link joins the café to the kitchen: the traceparent header. Teal roads carry both services' spans to the grey Collector, and one road carries them on to Tempo.",
    },
    'tempo-stores-traces': {
      camera: { position: [2, 5, 6], target: [1.5, 0.4, -0.3] },
      highlight: ['tempo', 'stored'],
      keyTerm: 'Tempo',
      description:
        "Tempo's teal floor holds a neat grid of stored traces, each one a whole request kept by its trace id.",
    },
    traceql: {
      camera: { position: [2, 5, 6], target: [1.5, 0.6, -0.3] },
      highlight: ['picked'],
      keyTerm: 'TraceQL',
      description:
        "Three of Tempo's trace blocks rise up and turn orange: the traces that match the TraceQL search for slow orders.",
    },
    'find-the-slow-hop': {
      camera: { position: [-2, 4.5, 8], target: [-2.5, 0.2, 4] },
      highlight: ['slow-span', 'picked'],
      keyTerm: 'Waterfall and self time',
      description:
        "In the waterfall, the kitchen's long fault: delay bar turns orange. It takes most of the order's time with nothing under it, while the short make hot chocolate bar starts only when it ends.",
    },
    'trace-to-logs': {
      camera: { position: [3.5, 5, 6], target: [3.5, 0.6, -1] },
      highlight: ['loki', 'tempo'],
      keyTerm: 'Trace to logs',
      description:
        'A yellow Loki block appears beside Tempo, joined to it by a yellow road: the shared trace id links a trace to its log lines, and a log line back to its trace.',
    },
    'traces-in-grafana': {
      camera: { position: [2, 8, 10], target: [2, 1.5, 0] },
      highlight: ['grafana'],
      keyTerm: 'Explore with Tempo',
      description:
        'A pink Grafana panel floats over Tempo and Loki, showing the trace and its logs side by side, with the slow span still orange in the waterfall.',
    },
    'traces-to-metrics': {
      camera: { position: [1, 7, 10], target: [1.5, 0.6, 1] },
      highlight: ['prometheus', 'collector'],
      keyTerm: 'Span metrics',
      description:
        'An orange Prometheus block appears at the front right, with an orange road from the Collector: every span is also counted as request-rate and duration metrics.',
    },
  },
  hotspots: [],
});
