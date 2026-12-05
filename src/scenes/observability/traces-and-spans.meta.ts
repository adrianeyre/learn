import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Observability · Traces & Spans — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    'One oat-milk order drawn as a waterfall of spans on a timeline: a long POST /orders bar, with a short take payment bar and a long call kitchen bar nested under it, the slow step standing out',
  fallback: {
    image: '/scenes/observability-traces-and-spans.svg',
    alt: 'A waterfall titled "Trace 3010cc3d: one order, 423 ms". A timeline runs from 0 ms on the left to 423 ms on the right. Three bars sit under it. The top bar, "POST /orders (SERVER), 423 ms", runs the whole width; its attributes are listed beside it: cafe.item = flat white, cafe.milk = oat, cafe.customer = C-1004. Indented under it, "take payment (INTERNAL), 11 ms" is a sliver at the start. Below that, also indented, "call kitchen (CLIENT), 411 ms" runs almost the whole width and is outlined as the slow step. Lines join the two children to their parent. A note says "the longest child bar is the slow step (waiting for the Kitchen to make an oat-milk drink)".',
  },
  initial: {
    camera: { position: [0, 3, 10], target: [0, 1.8, 0] },
    description:
      'An empty timeline, a long grey rail running from 0 ms on the left to the end of one order on the right.',
  },
  steps: {
    'where-does-the-time-go': {
      camera: { position: [0, 3, 10], target: [0, 1.8, 0] },
      highlight: ['root'],
      keyTerm: 'What, not where',
      description:
        'One long teal bar fills the timeline: the whole order, about 450 ms. That is all the metrics can show. It says the order was slow, but not which step inside it took the time.',
    },
    'traces-and-spans': {
      camera: { position: [0, 3, 10], target: [0, 1.8, 0] },
      highlight: ['root', 'payment', 'kitchen'],
      keyTerm: 'Trace and span',
      description:
        "Two more bars appear under the first. Each bar is a span, one timed step, and the three together are one trace, the story of one order. They share a trace id, so they're drawn on the same timeline.",
    },
    'parents-children-and-kinds': {
      camera: { position: [-2.5, 3, 8], target: [-2.5, 1.8, 0] },
      highlight: ['links', 'payment', 'kitchen'],
      keyTerm: 'Parent and child spans',
      description:
        'Grey links join the two lower bars to the top one: take payment and call kitchen are children of POST /orders. The colours are their kinds: teal for the SERVER span, purple for the INTERNAL one, orange for the CLIENT call to the Kitchen.',
    },
    'attributes-and-status': {
      camera: { position: [1.5, 3.5, 8], target: [1.5, 2.4, 0] },
      highlight: ['attributes'],
      keyTerm: 'Attributes and status',
      description:
        'Small yellow tags sit along the top of the POST /orders bar: its attributes, such as the item, the customer and cafe.milk = oat. Spans can carry detailed attributes like these, because each one describes a single request.',
    },
    'add-the-spans': {
      camera: { position: [0, 3, 10], target: [0, 1.8, 0] },
      highlight: ['root', 'payment', 'kitchen'],
      keyTerm: 'start_as_current_span',
      description:
        'The whole waterfall, as the Orders service now builds it: POST /orders around the request, then take payment and call kitchen inside it, each a child of the span that was current when it started.',
    },
    'read-the-waterfall': {
      camera: { position: [0.5, 2.5, 7], target: [0.5, 1.4, 0] },
      highlight: ['kitchen'],
      keyTerm: 'The longest bar',
      description:
        'The camera moves in on the orange call kitchen bar, glowing. It runs from just after the start almost to the end: 411 of the 423 ms. The purple take payment bar is a sliver. The slow step stands out at a glance.',
    },
    'traces-metrics-and-logs': {
      camera: { position: [0, 4, 12], target: [0, 1.8, 0] },
      highlight: ['kitchen', 'attributes'],
      keyTerm: 'Where, then why',
      description:
        'The whole waterfall again. The long call kitchen bar shows where the time went, and the tags on the request span show why: this order asked for oat milk.',
    },
  },
  hotspots: [],
});
