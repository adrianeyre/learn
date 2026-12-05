import { defineSceneMeta } from '../../lib/scene/types';

/**
 * API Design · Choosing a Style: REST, RPC, GraphQL & Events — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'One café, four ways in: REST doors, an RPC hatch, a GraphQL window and an event bell',
  fallback: {
    image: '/scenes/api-design-choosing-an-api-style.svg',
    alt: 'Four panels showing the same latte order. REST: a row of three doors, one for each resource URL; the order goes in at the /v2/orders door and the answer is 201 Created. RPC: one hatch labelled /rpc; a note saying placeOrder goes in and the answer is always 200 OK, with any error inside. GraphQL: one window labelled /graphql; a tray comes back with only the three fields asked for, id, status and total. Events: a bell on the café rings cafe.order.placed, and the kitchen and loyalty scheme each hear it, with no reply.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.8, 0] },
    description:
      "A purple block in the middle: the café's code. Around it are four ways in: three orange doors on the left, a teal hatch at the front, a pink window on the right and, at the back, two small listeners.",
  },
  steps: {
    'one-order-four-ways': {
      camera: { position: [0, 7, 10], target: [0, 0.8, 0] },
      highlight: ['rest', 'rpc', 'graphql', 'bell'],
      keyTerm: 'Four styles',
      description:
        "A white cup, Sam's latte, waits by the REST doors, the RPC hatch and the GraphQL window, and a yellow bell stands on the café, ready to announce it. One order, four styles, and the same café code underneath.",
    },
    'rest-resources': {
      camera: { position: [-6, 4, 5], target: [-3, 0.8, 0] },
      highlight: ['rest'],
      keyTerm: 'REST',
      description:
        'Close up on the left: three orange doors in a row, one for each resource URL, such as /v2/menu and /v2/orders. The cup goes in through the middle door, the orders door, and the answer is 201 Created.',
    },
    'rpc-calls': {
      camera: { position: [2, 4, 8], target: [0, 0.8, 2.5] },
      highlight: ['rpc', 'note'],
      keyTerm: 'RPC',
      description:
        'At the front, a single teal hatch: /rpc. A note naming the procedure, placeOrder, goes through it with the cup. Every answer comes back through the same hatch as 200 OK, with any error written inside.',
    },
    'graphql-queries': {
      camera: { position: [6, 4, 5], target: [3, 0.8, 0] },
      highlight: ['graphql', 'tray'],
      keyTerm: 'GraphQL',
      description:
        'On the right, one pink window: /graphql. A tray slides back out carrying only three small blocks, the id, status and total the client asked for, and nothing else.',
    },
    'events-announce': {
      camera: { position: [0, 5, -7.5], target: [0, 1, -2] },
      highlight: ['bell', 'listeners'],
      keyTerm: 'Events',
      description:
        'From the back: a yellow bell rises on the café and rings cafe.order.placed. Notes fly to the kitchen and the loyalty scheme, which react in their own time. Nobody asked, and nobody replies.',
    },
    'choosing-a-style': {
      camera: { position: [0, 9, 8], target: [0, 0.6, 0] },
      highlight: ['rest', 'rpc', 'graphql', 'bell'],
      keyTerm: 'Choose by the job',
      description:
        'A high view of all four ways in, on the same café. Each one suits a different job, and a café can open several of them at once.',
    },
    'look-back-and-where-next': {
      camera: { position: [0, 8, 12], target: [0, 0.6, 0] },
      highlight: [],
      keyTerm: 'Look back',
      description:
        "The camera pulls right back over the whole café, its doors, hatch, window and bell. That's the whole Course, from a first draft to an API other developers can rely on.",
    },
  },
  hotspots: [],
});
