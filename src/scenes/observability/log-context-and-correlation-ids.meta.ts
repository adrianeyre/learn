import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Observability · Log Context & Correlation IDs — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'Two logs side by side, one from Orders and one from the Kitchen, whose lines from four orders are shuffled together until a shared correlation ID picks out every line of one order',
  fallback: {
    image: '/scenes/observability-log-context-and-correlation-ids.svg',
    alt: 'Two panels. First, "Without a correlation ID": two columns of log lines, headed "orders.log" and "kitchen.log", six grey lines in each, with no way to tell which lines belong together. Second, "With a correlation ID": the same two columns, each line now starting with a coloured id tag, one of four colours, one per order. An arrow from orders.log to kitchen.log is labelled "X-Correlation-ID: lab-order-1". The four yellow lines tagged "lab-order-1", two from each log, are pulled out underneath into one short list labelled "grep lab-order-1 telemetry/*.log: the whole order".',
  },
  initial: {
    camera: { position: [0, 3.2, 10], target: [0, 1.4, 0] },
    description:
      'Two logs stand side by side: the Orders log on the left and the Kitchen log on the right. Each is a stack of grey log lines, from four orders made at the same time.',
  },
  steps: {
    'which-line-is-which': {
      camera: { position: [0, 3.2, 10], target: [0, 1.4, 0] },
      highlight: ['lines'],
      keyTerm: 'Interleaved logs',
      description:
        'Every line is grey: lines from four orders are mixed together in both logs, in the order they finished. Nothing on them says which lines belong to the same order.',
    },
    'one-id-per-request': {
      camera: { position: [0, 3.2, 10], target: [0, 1.4, 0] },
      highlight: ['order-a'],
      keyTerm: 'Correlation ID',
      description:
        'Give one order an id and put it on every line it causes. Now its four lines, two in each log, light up yellow, and every other line stays grey.',
    },
    contextvars: {
      camera: { position: [-2, 4, 8], target: [-2, 2, 0] },
      highlight: ['threads'],
      keyTerm: 'Context variable',
      description:
        'Above the Orders log, four coloured blocks are the four orders being handled at once, each on its own thread. Each thread sees only its own id, so every line comes out in the colour of the order that wrote it.',
    },
    'a-filter-on-every-line': {
      camera: { position: [0, 3.2, 9], target: [0, 1.4, 0] },
      highlight: ['tags'],
      keyTerm: 'Logging filter',
      description:
        'A logging filter stamps the current id on each line on its way out: a small coloured tag now sits at the start of every line, in both logs, without changing a single log call.',
    },
    'pass-it-on': {
      camera: { position: [0, 3.6, 9], target: [0, 1.8, 0] },
      highlight: ['header'],
      keyTerm: 'X-Correlation-ID',
      description:
        'An orange block, the X-Correlation-ID header, crosses from the Orders log to the Kitchen log. It carries the id with the request, so the lines in the Kitchen log get the same tag as the lines in the Orders log.',
    },
    'good-correlation-ids': {
      camera: { position: [0, 4, 11], target: [0, 1, 1] },
      highlight: ['order-a'],
      keyTerm: 'One search, one order',
      description:
        'One search for the id pulls the four lines of the yellow order out of both logs into one short list at the front: the whole story of one order, with nothing else mixed in.',
    },
  },
  hotspots: [],
});
