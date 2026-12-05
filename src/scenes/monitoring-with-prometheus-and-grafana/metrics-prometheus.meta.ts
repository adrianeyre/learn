import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Monitoring with Prometheus & Grafana · Metrics & Prometheus — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café and the kitchen on the left, each with a /metrics page, and Prometheus on the right, pulling from both pages along two scrape roads and storing rows of time series',
  fallback: {
    image: '/scenes/monitoring-with-prometheus-and-grafana-metrics-prometheus.svg',
    alt: 'A map of how Prometheus collects the café\'s metrics. On the left, boxes "café" and "kitchen", each with a page labelled "GET /metrics" listing lines such as "http_requests_total{route="/orders"} 83". On the right, a box "Prometheus" with a small "prometheus.yml: scrape_configs" card listing "job: cafe, target cafe:8000" and "job: kitchen, target kitchen:8000". Arrows labelled "scrape every 10s (pull)" point from Prometheus to each page. Inside Prometheus are rows of time series, each tagged with job and instance labels. Underneath, three panels show the kinds of metric: "counter: only goes up" with a rising staircase, "gauge: up and down" with a wavy line, and "histogram: cumulative le buckets" with bars labelled 0.05, 0.1, 0.25, 0.5 and +Inf. A note at the bottom says "every label combination is a new series: route × method × status × 10 buckets".',
  },
  initial: {
    camera: { position: [0, 7, 13], target: [0, 1, 0] },
    description:
      'The café and the kitchen stand on the left, each with a yellow /metrics page in front of it. On the right is the orange Prometheus block, with rows of small time series blocks beside it.',
  },
  steps: {
    'time-series': {
      camera: { position: [3, 5, 8], target: [3, 0.6, 0] },
      highlight: ['series'],
      keyTerm: 'Time series',
      description:
        'Beside Prometheus, rows of small orange blocks line up: each row is one time series, a metric name and its labels, with a new sample added at every scrape.',
    },
    'metrics-page': {
      camera: { position: [-4, 4.5, 7], target: [-4, 0.8, 0] },
      highlight: ['pages'],
      keyTerm: '/metrics',
      description:
        'In front of the café and the kitchen, a yellow page lights up: the plain-text list of numbers each service keeps ready for Prometheus to read.',
    },
    'scrape-config': {
      camera: { position: [0, 6, 10], target: [0, 0.8, 0] },
      highlight: ['config', 'roads'],
      keyTerm: 'Scrape job',
      description:
        "A small slate card appears on Prometheus, its scrape config. Two roads light up from Prometheus to the café's and the kitchen's pages: Prometheus pulls from both every 10 seconds.",
    },
    counters: {
      camera: { position: [0, 4, 8], target: [0, 1, -3] },
      highlight: ['counter'],
      keyTerm: 'Counter',
      description: 'Behind the stage, a staircase of orange bars rises step by step and never comes down: a counter.',
    },
    gauges: {
      camera: { position: [0, 4, 8], target: [0, 1, -3] },
      highlight: ['gauge'],
      keyTerm: 'Gauge',
      description: 'Next to the staircase, a row of teal bars goes up and down: a gauge, read as it is right now.',
    },
    histograms: {
      camera: { position: [0, 4, 8], target: [0, 1, -3] },
      highlight: ['histogram'],
      keyTerm: 'Histogram buckets',
      description:
        'A row of violet bars appears, each taller than the last or the same height: cumulative buckets, where each bucket counts every request that took that long or less.',
    },
    'labels-and-cardinality': {
      camera: { position: [4, 7, 9], target: [3.5, 0.5, 1] },
      highlight: ['series', 'extra-series'],
      keyTerm: 'Cardinality',
      description:
        'The rows of time series multiply: a crowd of extra orange blocks spreads out beside Prometheus, one for every new combination of label values.',
    },
    'prometheus-ui': {
      camera: { position: [3, 6, 10], target: [3, 1.5, 0] },
      highlight: ['ui'],
      keyTerm: 'Prometheus UI',
      description:
        'A flat pink screen rises above Prometheus: its own web page, for running queries, checking targets and counting series.',
    },
  },
  hotspots: [],
});
