import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Monitoring with Prometheus & Grafana · From Principles to a Stack — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café and its kitchen on the left, the OpenTelemetry Collector in the middle, Prometheus, Loki and Tempo as three stores on the right, and Grafana and Alertmanager above them, with logs, metrics and spans travelling to their stores',
  fallback: {
    image: '/scenes/monitoring-with-prometheus-and-grafana-from-principles-to-a-stack.svg',
    alt: 'A map of the café\'s monitoring stack. On the left, two boxes, "café" and "kitchen", joined by an arrow labelled "POST /tickets". From them, a yellow arrow labelled "JSON log files" and a teal arrow labelled "spans (OTLP)" go to a grey box in the middle, "OpenTelemetry Collector: receivers, processors, exporters". From the Collector, a yellow arrow goes to "Loki: logs" and a teal arrow to "Tempo: traces". An orange arrow labelled "scrapes /metrics" goes from "Prometheus: metrics" back to the café and kitchen. To the right of the three stores, a pink box "Grafana" has arrows to Prometheus, Loki and Tempo, labelled "reads". Above Prometheus, an arrow labelled "fired alerts" goes to "Alertmanager", and from it to "pager".',
  },
  initial: {
    camera: { position: [0, 7, 13], target: [0, 1, 0] },
    description:
      'The café and its kitchen stand on the left. In the middle is the OpenTelemetry Collector, and on the right three stores in a row: Prometheus, Loki and Tempo. Above them is Grafana, and beside Prometheus is Alertmanager.',
  },
  steps: {
    'three-signals': {
      camera: { position: [-4, 4.5, 8], target: [-4, 1, 0] },
      highlight: ['services', 'signals'],
      keyTerm: 'Logs, metrics and traces',
      description:
        'Beside the café and the kitchen sit three small piles: yellow log lines (what happened), orange metric bars (how much, how often) and a teal trace (where the time went), one for each question you ask when something goes wrong.',
    },
    'one-store-per-signal': {
      camera: { position: [3, 5, 9], target: [3, 1, 0] },
      highlight: ['stores'],
      keyTerm: 'One store per signal',
      description:
        'Each signal moves into its own store on the right: metrics into Prometheus in orange, logs into Loki in yellow, and spans into Tempo in teal. Each store is built for the shape of its data.',
    },
    'grafana-and-alertmanager': {
      camera: { position: [4, 7, 10], target: [3, 2.5, -1] },
      highlight: ['grafana', 'alertmanager'],
      keyTerm: 'Data sources and alert routing',
      description:
        'Grafana, the pink panel above the stores, has a line down to each of them: it reads all three and stores almost nothing itself. Beside Prometheus, fired alerts go to Alertmanager, which passes them to the pager.',
    },
    'the-collector': {
      camera: { position: [-1, 5, 9], target: [-1, 1, 0] },
      highlight: ['collector', 'scrape'],
      keyTerm: 'OpenTelemetry Collector',
      description:
        'Logs and spans travel from the café and kitchen into the grey Collector in the middle, then out to Loki and Tempo. Metrics take another road: an orange line from Prometheus reaches back to scrape the café and kitchen directly.',
    },
    'meet-the-stack': {
      camera: { position: [0, 8, 13], target: [0, 1, 0] },
      highlight: ['services', 'collector', 'stores', 'grafana', 'alertmanager'],
      keyTerm: 'One Compose file',
      description:
        'The whole map is one Compose file: the café and kitchen on the left, the Collector in the middle, the three stores on the right, and Grafana and Alertmanager above them, each a service of its own.',
    },
    'start-the-stack': {
      camera: { position: [0, 9, 14], target: [0, 1, 0] },
      highlight: ['services', 'collector', 'stores', 'grafana', 'alertmanager'],
      keyTerm: 'docker compose up',
      description:
        'The whole map lights up at once: one Compose command starts the café, the kitchen, the Collector, the three stores, Alertmanager and Grafana, all on one network.',
    },
    'follow-the-orders': {
      camera: { position: [2, 6, 11], target: [1, 1, 0] },
      highlight: ['trace'],
      keyTerm: 'One trace, two services',
      description:
        'One order is followed all the way: its trace in Tempo is a long teal bar from the café with a shorter bar from the kitchen inside it, while its count sits in Prometheus and its log lines in Loki.',
    },
    'start-afresh': {
      camera: { position: [0, 7, 13], target: [0, 1, 0] },
      highlight: [],
      keyTerm: 'docker compose down --volumes',
      description:
        'The map goes quiet: stopping the stack with its volumes clears every store, so the next Lesson starts again from an empty Prometheus, Loki and Tempo.',
    },
  },
  hotspots: [],
});
