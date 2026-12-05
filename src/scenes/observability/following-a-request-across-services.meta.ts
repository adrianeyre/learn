import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Observability · Following a Request Across Services — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The Orders service passing a traceparent header to the Kitchen service, so that both services’ spans join one trace waterfall',
  fallback: {
    image: '/scenes/observability-following-a-request-across-services.svg',
    alt: 'Two boxes, "Orders" on the left and "Kitchen" on the right, joined by an arrow labelled "POST /tickets". On the arrow is a tag, "traceparent", split into four parts: "00" (version), "4bf92f35…" (trace id), "00f067aa…" (parent span id) and "01" (flags: sampled). Orders is marked "inject" and the Kitchen "extract". Below is one trace waterfall with eight bars across two services: from Orders, "POST /orders", "take payment" and "call kitchen"; then from the Kitchen, indented under "call kitchen", "POST /tickets", with "grind beans", "pull shot", "fetch oat milk" and "steam milk" under it. "fetch oat milk" is the longest Kitchen bar, coloured orange. At the bottom, a line from kitchen.log carries "trace_id": "4bf92f35…", with an arrow to the same trace.',
  },
  initial: {
    camera: { position: [0, 5, 13], target: [0, 1.6, 0] },
    description:
      'Two services side by side: Orders on the left and the Kitchen on the right. Behind them is a board where each span of one order’s trace is drawn as a bar.',
  },
  steps: {
    'where-the-trace-stops': {
      camera: { position: [-2, 5, 12], target: [-1, 1.8, 0] },
      highlight: ['orders-bars'],
      keyTerm: 'One service’s spans',
      description:
        'Only the Orders service makes spans, so the trace has three violet bars: the whole order, taking payment and calling the Kitchen. The long call kitchen bar is all there is; what the Kitchen did inside it is missing.',
    },
    'the-traceparent-header': {
      camera: { position: [0, 3.5, 8], target: [0, 1.2, 1.5] },
      highlight: ['header'],
      keyTerm: 'traceparent',
      description:
        'A small tag leaves Orders on its way to the Kitchen: the traceparent header. Its four parts are the version, the trace id, the parent span id and the flags.',
    },
    'inject-and-extract': {
      camera: { position: [2, 4.5, 10], target: [1.5, 1.6, 0] },
      highlight: ['header', 'kitchen-request'],
      keyTerm: 'Inject and extract',
      description:
        'Orders injected the header and the Kitchen has extracted it. The Kitchen’s first span, POST /tickets in teal, now appears on the same board, under call kitchen, in the same trace.',
    },
    'a-span-for-each-kitchen-step': {
      camera: { position: [1, 5, 12], target: [0.5, 2, -1] },
      highlight: ['oat-milk'],
      keyTerm: 'One trace, two services',
      description:
        'The Kitchen adds a span for each step, so one order is eight bars across two services. The orange bar, fetch oat milk, is by far the longest: that is where the time goes.',
    },
    'logs-that-lead-to-traces': {
      camera: { position: [5, 4.5, 10], target: [3, 1.6, 0] },
      highlight: ['error-log'],
      keyTerm: 'Trace id in the logs',
      description:
        'Log lines stack up beside the Kitchen. The pink one is an error, and it carries the same trace id as the waterfall, so the log leads to the trace and the trace leads to the log.',
    },
  },
  hotspots: [],
});
