import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Monitoring with Prometheus & Grafana · The OpenTelemetry Collector — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café on the left, the OpenTelemetry Collector as a long grey platform in the middle with lanes for each pipeline, and Loki, Tempo and Prometheus on the right',
  fallback: {
    image: '/scenes/monitoring-with-prometheus-and-grafana-the-opentelemetry-collector.svg',
    alt: 'One OpenTelemetry Collector carrying all three signals. On the left, the "café" sends spans over OTLP and writes JSON log files. Inside a grey "OpenTelemetry Collector" box are three pipelines, each a row of receivers, processors and exporters. "logs": file_log, otlp, then memory_limiter, resource, batch, then otlp_http/loki, to "Loki". "traces": otlp, then memory_limiter, resource, then two exporters, span_metrics and forward. The span_metrics connector feeds the "metrics" pipeline: memory_limiter, resource, batch, then otlp_http/prometheus, to "Prometheus". The forward connector feeds "traces/sampled": tail_sampling (keep errors, keep slow, 10% of the rest), then batch, then otlp_grpc/tempo, to "Tempo". A note under the Collector says "its own metrics on :8888".',
  },
  initial: {
    camera: { position: [0, 9, 13], target: [0, 0.5, 0] },
    description:
      'A violet café stands on the left. A long grey platform, the Collector, fills the middle, with one teal lane of three stations across it, and three stores wait on the right: yellow Loki, teal Tempo and orange Prometheus.',
  },
  steps: {
    'why-a-collector': {
      camera: { position: [0, 9, 13], target: [0, 0.5, 0] },
      highlight: ['app', 'collector'],
      keyTerm: 'OpenTelemetry Collector',
      description:
        'The violet café and the grey Collector light up: the café only needs to know the Collector, and the Collector knows every store.',
    },
    'building-blocks': {
      camera: { position: [0, 5, 7], target: [0, 0.5, -0.5] },
      highlight: ['receivers', 'processors', 'exporters'],
      keyTerm: 'Receivers, processors, exporters',
      description:
        'On the teal lane, three stations light up in turn: a receiver where data comes in, a processor in the middle, and an exporter where data leaves.',
    },
    pipelines: {
      camera: { position: [0, 7, 9], target: [0, 0.5, 0] },
      highlight: ['lane-traces', 'tempo'],
      keyTerm: 'Pipeline',
      description:
        'Only one lane runs across the platform, the teal traces pipeline, ending at Tempo. Loki and Prometheus have no lane reaching them.',
    },
    'three-signals': {
      camera: { position: [0, 9, 12], target: [0, 0.5, 0] },
      highlight: ['lanes', 'connector', 'stores'],
      keyTerm: 'One Collector, three signals',
      description:
        'A yellow logs lane and an orange metrics lane join the teal traces lane, each with its own three stations and its own store. A small orange bridge, the span_metrics connector, runs from the traces lane across to the metrics lane.',
    },
    'processor-order': {
      camera: { position: [0, 6, 8], target: [0, 0.5, 0] },
      highlight: ['processors'],
      keyTerm: 'Processor order',
      description:
        'The middle station on every lane lights up: the processors, which run in order, from memory_limiter first to batch last.',
    },
    sampling: {
      camera: { position: [2, 5, 7], target: [1.5, 0.6, -0.5] },
      highlight: ['sampler'],
      keyTerm: 'Tail sampling',
      description:
        'A pink gate stands on the traces lane before the road to Tempo: only the traces it decides to keep pass through.',
    },
    'count-before-you-sample': {
      camera: { position: [2, 6, 8], target: [1.5, 0.5, 0.3] },
      highlight: ['forward', 'sampler', 'connector'],
      keyTerm: 'forward connector',
      description:
        'A second teal lane branches off the traces lane: every span still crosses the bridge to the metrics lane, and only the second lane, with the pink gate, carries traces on to Tempo.',
    },
    'collector-health': {
      camera: { position: [-2, 5, 8], target: [-2.5, 0.8, 2] },
      highlight: ['gauge'],
      keyTerm: "The Collector's own metrics",
      description:
        "An orange gauge stands on the corner of the Collector's platform: its own metrics, on port 8888, counting what each receiver accepted and each exporter sent.",
    },
  },
  hotspots: [],
});
