import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Software Architecture Styles · How Services Talk — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A synchronous chain of calls waiting for a reply, beside an asynchronous message dropped onto a bus, as the café learns to cope when Loyalty fails',
  fallback: {
    image: '/scenes/software-architecture-styles-how-services-talk.svg',
    alt: 'Two panels side by side. Left, labelled Synchronous: four blocks in a row, a pink till, a slate router, an orange cafe and a teal loyalty block, joined by arrows that go out and come back, with a small hourglass above the cafe block because it waits for Loyalty. Right, labelled Asynchronous: an orange ordering block drops a small yellow message onto a long violet bus, and the message travels along the bus to a teal loyalty block, while the ordering block carries on. Underneath, a strip lists the habits that protect a synchronous call: timeout, retry with backoff, idempotent, fallback.',
  },
  initial: {
    camera: { position: [0, 3.5, 13], target: [0, 1, 0] },
    description:
      'Two groups of blocks stand on the floor. On the left, four blocks in a row: a till, a router, the cafe service and Loyalty. On the right, the cafe service stands at one end of a long violet bar, a message bus, with Loyalty at the other end.',
  },
  steps: {
    'two-ways-to-talk': {
      camera: { position: [0, 3.5, 13], target: [0, 1, 0] },
      highlight: ['sync', 'async'],
      keyTerm: 'Synchronous and asynchronous',
      description:
        "On the left, a request block has travelled from the till through the router and the cafe service to Loyalty, and every block on its way lights up, because each one waits for the reply. On the right, a small yellow message lies on the violet bus; the cafe service has already let go of it and doesn't wait.",
    },
    'when-loyalty-is-down': {
      camera: { position: [-3.2, 3, 9], target: [-3.2, 1, 0] },
      highlight: ['till', 'error'],
      keyTerm: 'A service is down',
      description:
        'On the left, the Loyalty block sinks into the floor. A pink error block travels back along the chain to the till, which lights up: one missing service has turned the whole order into an error.',
    },
    'when-loyalty-is-slow': {
      camera: { position: [-3.2, 3, 9], target: [-3.2, 1, 0] },
      highlight: ['queue', 'loyalty-sync'],
      keyTerm: 'Cascading failure',
      description:
        'On the left, Loyalty glows as it takes its time. A stack of grey request blocks piles up above the cafe service and the router, waiting behind it. The menu requests in the stack never needed Loyalty, but they wait anyway: a cascading failure.',
    },
    'timeouts-retries-and-idempotency': {
      camera: { position: [-2.4, 3, 9], target: [-2, 1, 0] },
      highlight: ['tries', 'stamp'],
      keyTerm: 'Timeout, retries and idempotency',
      description:
        'Between the cafe service and Loyalty, three small try blocks sit in a line, with a bigger gap before the third: retries with backoff. Each try gives up after a short timeout. On top of Loyalty sits a single stamp block, not three, because Loyalty ignores an order it has already stamped.',
    },
    'a-fallback': {
      camera: { position: [-3.2, 3, 9], target: [-3.2, 1, 0] },
      highlight: ['pending', 'till'],
      keyTerm: 'Fallback',
      description:
        'Loyalty has sunk into the floor again, but this time an order block reaches the till, which lights up. Beside the cafe service, a yellow block marked pending holds the stamps until Loyalty is back.',
    },
    'going-asynchronous': {
      camera: { position: [3.6, 3, 9], target: [3.6, 1, 0] },
      highlight: ['async'],
      keyTerm: 'Asynchronous messaging',
      description:
        "The right-hand group lights up. The cafe service drops a yellow message onto the violet bus and carries on. The message slides along the bus and waits at Loyalty's end until Loyalty is ready to pick it up.",
    },
  },
  hotspots: [
    {
      id: 'cafe-sync',
      label: 'A synchronous call',
      explanation: 'The cafe service calls Loyalty over HTTP and waits for the answer before it replies to the till.',
      position: [-3.2, 0.5, 0],
    },
    {
      id: 'bus',
      label: 'A message bus',
      explanation:
        'A message broker holds messages and passes them on, so the sender can carry on without waiting for the receiver.',
      position: [4.1, 0.15, 0],
    },
  ],
});
