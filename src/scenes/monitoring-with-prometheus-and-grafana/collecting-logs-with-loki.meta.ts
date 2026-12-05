import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Monitoring with Prometheus & Grafana · Collecting Logs with Loki — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café and the kitchen on the left, each with a log file, the OpenTelemetry Collector in the middle, and Loki on the right as a cabinet of two drawers, one stream per service, with a small index in front',
  fallback: {
    image: '/scenes/monitoring-with-prometheus-and-grafana-collecting-logs-with-loki.svg',
    alt: 'A map of how the café\'s logs reach Loki. On the left, boxes "café" and "kitchen", each with a yellow arrow to a file, "cafe.log" and "kitchen.log", holding JSON lines. Yellow arrows labelled "file_log: tail and parse" go from both files to a grey box, "OpenTelemetry Collector", and one yellow arrow labelled "OTLP to /otlp" goes on to "Loki". Inside Loki is a small "index: labels only" box and two drawers, "stream {service_name="cafe"}" and "stream {service_name="kitchen"}", each holding compressed chunks of lines. Underneath, a LogQL query is split into its parts: "{service_name="cafe"}" labelled "choose streams (index)", then "|= "kitchen"" labelled "filter lines", "| json | status >= 500" labelled "parse and compare fields", and "count_over_time(… [5m])" labelled "turn lines into numbers". On the right, "Grafana" reads Loki, with a link labelled "trace_id: View trace" to "Tempo".',
  },
  initial: {
    camera: { position: [0, 7, 13], target: [0, 1, 0] },
    description:
      'The café and the kitchen stand on the left, each with a yellow log file beside it. In the middle is the grey OpenTelemetry Collector, and on the right is Loki: two yellow drawers, one per service, with a small slate index in front of them.',
  },
  steps: {
    'json-logs': {
      camera: { position: [-5, 4.5, 7], target: [-5, 0.8, 0] },
      highlight: ['services', 'files'],
      keyTerm: 'Structured (JSON) logs',
      description:
        'Each service has a yellow log file beside it, a neat stack of lines that are all the same shape: one JSON object per line, with the same named fields in each.',
    },
    'from-file-to-loki': {
      camera: { position: [-1, 5, 9], target: [-1, 0.8, 0] },
      highlight: ['files', 'collector', 'roads'],
      keyTerm: 'file_log receiver',
      description:
        'Yellow roads run from both log files into the grey Collector, which tails and parses each line, and one road runs on from the Collector into Loki.',
    },
    'labels-and-streams': {
      camera: { position: [3, 5, 7], target: [2.5, 0.8, 0] },
      highlight: ['index', 'streams'],
      keyTerm: 'Labels and streams',
      description:
        "Loki's cabinet has two drawers, one stream for the café and one for the kitchen, each full of compressed chunks of lines. The small slate box in front is the index: it only records the labels on the drawer fronts.",
    },
    cardinality: {
      camera: { position: [6, 7, 9], target: [5, 0.5, 0] },
      highlight: ['bad-streams', 'index'],
      keyTerm: 'High cardinality',
      description:
        'Fifty tiny orange drawers appear beside the two good ones, one for every order id that was made a label. Each holds a single line, and the index in front has to grow to list them all.',
    },
    'logql-selectors': {
      camera: { position: [5, 5, 8], target: [4.5, 0.8, 0] },
      highlight: ['cafe-stream', 'results'],
      keyTerm: 'Stream selector and line filters',
      description:
        "Only the café's drawer lights up: the selector chose it using the index. Beside Loki, the lines that pass the line filter stand in a short yellow row, fewer than the drawer holds.",
    },
    'logql-json': {
      camera: { position: [5, 5, 8], target: [4.5, 0.8, 0] },
      highlight: ['cafe-stream', 'results'],
      keyTerm: '| json',
      description:
        'The row of lines shrinks to the two failed requests, each now split into its fields, with a teal trace id at its end.',
    },
    'logql-metrics': {
      camera: { position: [5, 5, 8], target: [4.5, 0.8, 0] },
      highlight: ['counts'],
      keyTerm: 'count_over_time and rate',
      description:
        'The lines turn into orange bars: one bar for each stretch of time, as tall as the number of matching lines in it.',
    },
    'logs-in-grafana': {
      camera: { position: [5, 7, 10], target: [5, 1.5, 0] },
      highlight: ['grafana', 'tempo'],
      keyTerm: 'Derived field: View trace',
      description:
        "A pink Grafana panel stands over Loki and reads from it. From the failed line, a teal link runs to a teal Tempo block: the trace id leads straight to the request's trace.",
    },
  },
  hotspots: [],
});
