import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Observability · Debugging Production with Telemetry — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A slow-order mystery solved in three stops: a metric chart with two spiking columns, the slowest trace as a waterfall with one long loyalty points bar, and the log lines, one of them picked out by the trace id',
  fallback: {
    image: '/scenes/observability-debugging-production-with-telemetry.svg',
    alt: 'Three panels joined by arrows, under a lit alarm marked "Orders are ready within 500 ms: MISSED". First, "Metric": eight columns for the menu items, the slowest order of each; "flat white 1087 ms" and "cheese toastie 835 ms" are tall and pink; a note says "no customer attribute". An arrow marked "--slowest" leads to the second, "Trace 1f929ba6": a waterfall of nine bars; "fetch oat milk 300 ms" is medium, and "loyalty points 667 ms" is the longest, pink, labelled "cafe.customer = C-1004, pages_read = 61". An arrow marked "grep trace id" leads to the third, "Logs": six log lines, one highlighted, reading "loyalty points read, points 6000, pages_read 61". Underneath: "61 reads of 10 ms each. Fix: read the balance in one go. Objective met again."',
  },
  initial: {
    camera: { position: [0, 6, 14], target: [0, 1.2, 0] },
    description:
      'Three stops in a row. On the left, a chart of how long orders took, one column per item. In the middle, the slowest order’s trace, as a waterfall of bars. On the right, the log lines. Above the chart is the alarm.',
  },
  steps: {
    'the-alert-fires': {
      camera: { position: [-3, 5, 11], target: [-4, 2, 0] },
      highlight: ['alarm'],
      keyTerm: 'Symptom',
      description:
        'The alarm above the chart lights up orange: the latency objective has been missed. It says customers are being let down, not why.',
    },
    'what-the-metrics-say': {
      camera: { position: [-4.5, 3.5, 7], target: [-4.5, 1.5, 0] },
      highlight: ['spikes'],
      keyTerm: 'Metric spike',
      description:
        'Two columns spike, in pink: the flat white and the cheese toastie. The chart shows which items, but it has no customer attribute, so it cannot say whose orders they were.',
    },
    'observe-hypothesise-test': {
      camera: { position: [-1.5, 4, 10], target: [-1.5, 1.5, 0] },
      highlight: ['oat-milk', 'spikes'],
      keyTerm: 'Hypothesis',
      description:
        'First guess: the oat milk, glowing in the waterfall. But one of the spikes is a cheese toastie, which has no milk, so the guess cannot be the whole story.',
    },
    'from-metric-to-trace': {
      camera: { position: [2, 4, 9], target: [2, 1.5, 0] },
      highlight: ['loyalty', 'log-line'],
      keyTerm: 'Metric to trace to logs',
      description:
        'In the slowest trace, the longest bar is the new loyalty points step, in pink, for customer C-1004. Its trace id picks out one log line on the right, in yellow: loyalty points read, 61 pages.',
    },
    'the-cause': {
      camera: { position: [2.5, 3.5, 7.5], target: [2.5, 1.5, 0] },
      highlight: ['pages'],
      keyTerm: 'One read per page',
      description:
        'A stack of 61 thin pages rises beside the loyalty bar: one read of the loyalty database for every 100 of C-1004’s 6,000 past orders, at about 10 ms each.',
    },
    'fix-and-recheck': {
      camera: { position: [-1, 5, 12], target: [-1, 1.2, 0] },
      highlight: ['loyalty', 'chart'],
      keyTerm: 'Check the symptom',
      description:
        'The fix reads the balance in one go. The pages collapse to one, the loyalty bar shrinks to a sliver, the two spikes drop back to normal and turn teal, and the alarm goes out.',
    },
    'the-debugging-mindset': {
      camera: { position: [0, 7, 15], target: [0, 1.2, 0] },
      highlight: ['chart', 'trace', 'logs'],
      keyTerm: 'Observe, hypothesise, test',
      description:
        'The whole path again, left to right: the metric said where, the trace said which step and for whom, and the logs said exactly what happened. No debugger needed.',
    },
  },
  hotspots: [],
});
