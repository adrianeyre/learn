import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Observability · Why Observability? — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    "A dashboard of green health checks above the café's Orders and Kitchen services, while a blueberry muffin order quietly fails in the Kitchen, then logs, metrics and traces rising beside them to show the cause",
  fallback: {
    image: '/scenes/observability-why-observability.svg',
    alt: 'Three panels. First, "Monitoring: all green": a dashboard with three green lights labelled "Orders up", "Kitchen up" and "disk OK", above two boxes, Orders and Kitchen, joined by an arrow. Below them, one order is marked "ready" and one, a "blueberry muffin", is pink and crossed out, labelled "502: nobody noticed". The caption says "The health checks say ok. A customer goes without." Second, "Lesson 1: only free-text logs": a pile of five log lines, two of them pink, saying "kitchen: something went wrong", and the question "Which order? Why?", above two empty dashed boxes labelled "no metrics yet" and "no traces yet". Third, "Observability: ask why": three boxes, "logs: what happened, KeyError: \'blueberry muffin\'", "metrics: how many, 2 of 20 orders failed" and "traces: where the time went, one order, step by step", with an arrow from them down to the Kitchen\'s cake cabinet, labelled "the cause".',
  },
  initial: {
    camera: { position: [0, 6, 12], target: [0, 1, 0] },
    description:
      "The café's two services, Orders on the left and Kitchen on the right, with orders flowing between them. Behind them, a dashboard with three green lights.",
  },
  steps: {
    'all-green': {
      camera: { position: [0, 6, 12], target: [0, 1, 0] },
      highlight: ['lights', 'failed-orders'],
      keyTerm: 'Health check',
      description:
        'Every light on the dashboard is green, because both services answer their health checks. But beside the Kitchen, two blueberry muffin orders have turned pink: they failed, and nothing on the dashboard shows it.',
    },
    'known-and-unknown': {
      camera: { position: [-1, 5, 8], target: [-1, 2.2, -3] },
      highlight: ['lights'],
      keyTerm: 'Monitoring and observability',
      description:
        'Each green light is a check for a known problem: is Orders up, is Kitchen up, is the disk full? That is monitoring. The muffin failure is a problem nobody predicted, so no light was built for it.',
    },
    'build-practice-repo': {
      camera: { position: [1, 4.5, 9], target: [1, 0.8, 0] },
      highlight: ['services'],
      keyTerm: 'Two services',
      description:
        'The practice repository runs two real services on your own computer: Orders, in violet on the left, and Kitchen on the right. A thin bar joins them: Orders sends each order to the Kitchen as a web request.',
    },
    'see-the-failure': {
      camera: { position: [2, 5, 10], target: [1.5, 0.8, 0] },
      highlight: ['failed-orders', 'lights'],
      keyTerm: '502 Bad Gateway',
      description:
        'The load script sends its orders. Most, in teal, reach the ready counter on the right. Two blueberry muffins, in pink, stop at the Kitchen and fail. The health check lights stay green throughout.',
    },
    'logs-metrics-traces': {
      camera: { position: [3, 6, 11], target: [2, 1.4, -1] },
      highlight: ['telemetry', 'cabinet'],
      keyTerm: 'Logs, metrics and traces',
      description:
        "Three kinds of telemetry rise behind the Kitchen: a pile of log lines in yellow, metric bars in teal, and a trace's staggered waterfall in orange. Together they point at the Kitchen's cake cabinet, the small yellow box where the muffin goes missing.",
    },
    'read-the-logs': {
      camera: { position: [0.5, 4.5, 8], target: [0.5, 1.2, -1.5] },
      highlight: ['logs'],
      keyTerm: 'Free-text logs',
      description:
        'For now the café has only logs, and poor ones. Two of the log lines are pink: "something went wrong", with no order, no item and no reason. The places for metrics and traces are still empty.',
    },
  },
  hotspots: [],
});
