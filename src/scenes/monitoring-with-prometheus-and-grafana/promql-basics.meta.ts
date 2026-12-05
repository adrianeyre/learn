import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Monitoring with Prometheus & Grafana · PromQL Basics — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A PromQL query as a production line: rows of time series on the left, a selector gate, a rate machine, a sum funnel and a percentile scale, ending in three RED answers on the right',
  fallback: {
    image: '/scenes/monitoring-with-prometheus-and-grafana-promql-basics.svg',
    alt: 'A PromQL query drawn as a production line from left to right. On the left, many rows of time series labelled "http_requests_total{job, route, status}". A gate labelled "selector {job="cafe", status=~"5.."}" lets only some rows through. A window labelled "[5m] range vector" takes the last five minutes of samples. A machine labelled "rate()" turns each climbing counter into a speed. A funnel labelled "sum by (job)" joins the rows into one per service. A separate branch of bucket rows with "le" labels goes through "sum by (le)" into a scale labelled "histogram_quantile(0.95, …)". On the right, three answer boards: "Rate: 2 req/s", "Errors: 2.2%" and "Duration p95: 0.35 s".',
  },
  initial: {
    camera: { position: [0, 7, 13], target: [0, 1, 0] },
    description:
      'Rows of orange time series wait on the left. A production line runs to the right through a gate, a window, a machine and a funnel, to three answer boards at the end.',
  },
  steps: {
    selectors: {
      camera: { position: [-4, 5, 8], target: [-4, 0.6, 0] },
      highlight: ['series', 'gate'],
      keyTerm: 'Label matchers',
      description:
        'A slate gate stands in front of the rows of series. Only the rows whose labels match pass through it; the others stay behind.',
    },
    'range-vectors': {
      camera: { position: [-2, 5, 8], target: [-2, 0.6, 0] },
      highlight: ['window'],
      keyTerm: 'Range vector',
      description:
        'Past the gate, a yellow window frames the last few samples of each row: every sample in the time range, not just the newest.',
    },
    rate: {
      camera: { position: [0, 5, 8], target: [0, 0.8, 0] },
      highlight: ['rate'],
      keyTerm: 'rate()',
      description:
        'The samples go into a teal machine. What comes out is no longer a climbing count but one steady number for each series: how fast it went up, per second.',
    },
    'sum-by': {
      camera: { position: [2, 5, 8], target: [2, 0.8, 0] },
      highlight: ['funnel'],
      keyTerm: 'sum by',
      description: 'A violet funnel joins many rows into a few: one for each value of the label in the by.',
    },
    ratios: {
      camera: { position: [4, 5, 8], target: [4.5, 1, 0] },
      highlight: ['funnel', 'answers'],
      keyTerm: 'Dividing two queries',
      description:
        'The funnel and the answer boards light up together: the summed rate of failed requests is divided by the summed rate of all requests, label by label, to give each board its share.',
    },
    'histogram-quantile': {
      camera: { position: [1, 5, 9], target: [1, 0.8, 2.5] },
      highlight: ['buckets', 'scale'],
      keyTerm: 'histogram_quantile',
      description:
        'A second line of bucket rows, each tagged with an le label, goes through its own funnel and onto a pink scale, which reads off the 95th percentile.',
    },
    'red-method': {
      camera: { position: [5, 6, 9], target: [5.5, 1, 0] },
      highlight: ['answers'],
      keyTerm: 'RED',
      description:
        'Three answer boards light up at the end of the line: Rate, Errors and Duration, one each for the café and the kitchen.',
    },
    'mistakes-and-the-ui': {
      camera: { position: [0, 7, 13], target: [0, 1, 0] },
      highlight: ['gate', 'window', 'rate', 'funnel', 'scale'],
      keyTerm: 'Rate first, then sum',
      description:
        'The whole line lights up in order: select, take a window, rate, then sum. Swapping any two parts gives a wrong answer.',
    },
  },
  hotspots: [],
});
