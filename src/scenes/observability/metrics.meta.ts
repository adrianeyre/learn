import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Observability · Metrics — Scene data (no Three.js): per-Step camera and descriptions, and the static fallback
 * picture.
 */
export default defineSceneMeta({
  title:
    'The three kinds of metric side by side: a counter whose stack of blocks only grows, a gauge that rises and falls, and a histogram whose latency buckets fill up as orders are timed',
  fallback: {
    image: '/scenes/observability-metrics.svg',
    alt: 'Three panels. First, "Counter: only goes up": a stack of eight blocks labelled cafe.orders, with an arrow pointing up and "+1 for every order". Second, "Gauge: up and down": a dial labelled cafe.orders.in_progress with its needle at 4, between 0 and 4, and the words "4 while orders are being made, 0 once they are answered". Third, "Histogram: buckets": six bars labelled ≤ 25, ≤ 50, ≤ 75, ≤ 100, ≤ 250 and ≤ 500 milliseconds, holding 3, 1, 3, 1, 7 and 5 orders, labelled cafe.order.duration, with the p50 marked at the ≤ 250 bar and the p95 at the ≤ 500 bar. Underneath, a note: "Label by item and outcome: at most 30 time series. Label by customer: one more for every customer."',
  },
  initial: {
    camera: { position: [0, 5, 12], target: [0, 1.2, 0] },
    description:
      'Three kinds of metric stand side by side. On the left, a counter: a short stack of violet blocks. In the middle, a gauge: a teal column. On the right, a histogram: a row of six empty buckets.',
  },
  steps: {
    'three-kinds-of-number': {
      camera: { position: [0, 5, 12], target: [0, 1.2, 0] },
      highlight: ['counter', 'gauge', 'histogram'],
      keyTerm: 'Counter, gauge and histogram',
      description:
        'The counter on the left only ever grows. The gauge in the middle is a reading that can go up or down. The histogram on the right sorts each measurement into one of six buckets.',
    },
    'meters-and-instruments': {
      camera: { position: [0, 5.5, 12], target: [0, 0.8, 0] },
      highlight: ['meter'],
      keyTerm: 'Meter and instruments',
      description:
        'A violet base slides in under all three: the meter, cafe.orders. Each metric standing on it is one instrument the meter made: a counter, a gauge and a histogram.',
    },
    'counting-orders': {
      camera: { position: [-3, 4, 8], target: [-4, 1.5, 0] },
      highlight: ['counter'],
      keyTerm: 'Counter',
      description:
        'The counter ticks up: one more block lands on its stack for every order, placed, turned away or failed. It never goes down, so a missed reading loses nothing.',
    },
    'timing-orders': {
      camera: { position: [3, 4, 8], target: [3.5, 1.2, 0] },
      highlight: ['histogram'],
      keyTerm: 'Histogram buckets',
      description:
        'The histogram fills: each order drops into the bucket for its time. Quick orders, in yellow, land in the 25 to 100 millisecond buckets on the left. Slower ones, in orange, fill the 250 bucket, and the oat-milk drinks the 500 bucket on the right.',
    },
    'orders-in-progress': {
      camera: { position: [0, 4, 8], target: [0, 1.5, 0] },
      highlight: ['gauge'],
      keyTerm: 'Gauge',
      description:
        'The gauge rises to four blocks while four orders are being made at once. When the orders are answered it will fall back to nothing.',
    },
    'reading-the-metrics': {
      camera: { position: [0, 5, 12], target: [0, 1.2, 0] },
      highlight: ['export'],
      keyTerm: 'Exporting metrics',
      description:
        'The load is over: the gauge has fallen to zero, the counter stands at its total and the histogram holds all 20 orders. A grey slab at the front is the line of JSON the exporter writes every 2 seconds.',
    },
    cardinality: {
      camera: { position: [-3, 6, 11], target: [-3, 1, -1] },
      highlight: ['explosion'],
      keyTerm: 'Cardinality',
      description:
        'If every customer had their own counter, the one stack would split into a crowd of small pink stacks behind it, one per customer, growing with every new customer. That is a cardinality explosion.',
    },
  },
  hotspots: [],
});
