import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Concurrency & Async · Locks & Deadlocks — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. On the left, a violet lock gate stands in front of the teal stock count, letting one orange
 * barista through at a time while the others queue. On the right, the mocha station: Ana and Ben each hold one
 * tool (a teal milk jug, a pink chocolate tin) and reach for the other's, then the tools line up in one order.
 */
export default defineSceneMeta({
  title:
    'A lock lets one barista at a time reach the stock count, then two baristas each hold the tool the other needs until they agree on one order',
  fallback: {
    image: '/scenes/concurrency-and-async-locks-and-deadlocks.svg',
    alt: 'Two panels. Left, "A lock": a teal stock count behind a violet gate labelled "lock". One orange barista stands inside the gate, and three more queue outside it. A label reads "one at a time: 0 lost, about 2s". Right, "A deadlock": Ana holds a teal milk jug and Ben holds a pink chocolate tin; arrows from each point at the tool the other holds, in a circle, labelled "each waits for the other". Underneath, the fix: the jug and the tin in a row marked "1" and "2", labelled "always pick up in this order".',
  },
  initial: {
    camera: { position: [0, 8, 12], target: [0, 0.4, 0] },
    description:
      'The kitchen floor in two halves: the teal stock count on the left, and the empty mocha station on the right.',
  },
  steps: {
    'one-at-a-time': {
      camera: { position: [-3, 6, 8], target: [-3, 0.6, 0] },
      highlight: ['queue'],
      keyTerm: 'Mutual exclusion',
      description:
        'Four orange baristas line up in front of the teal stock count, one behind another, waiting their turn.',
    },
    'threading-lock': {
      camera: { position: [-3, 5, 7], target: [-3, 0.8, 0.4] },
      highlight: ['gate'],
      keyTerm: 'threading.Lock',
      description:
        'A violet gate drops between the queue and the count. Only the barista holding the lock can go through it.',
    },
    'lock-the-stock-count': {
      camera: { position: [-3, 5, 6], target: [-3, 0.8, 0] },
      highlight: ['gate', 'count'],
      keyTerm: 'Lock with the data',
      description:
        'The gate fits right around the count: every read and every write goes through the one lock, and nothing is lost.',
    },
    'the-price-of-a-lock': {
      camera: { position: [-3, 7, 9], target: [-3, 0.4, 1.4] },
      highlight: ['queue'],
      keyTerm: 'The price of a lock',
      description: 'The queue grows longer: inside the lock, the pours happen one at a time, so the rush takes longer.',
    },
    'what-is-a-deadlock': {
      camera: { position: [3, 6, 8], target: [3, 0.6, 0] },
      highlight: ['ana', 'ben', 'tools'],
      keyTerm: 'Deadlock',
      description:
        'At the mocha station, Ana holds the teal milk jug and Ben holds the pink chocolate tin. Each reaches for the other’s, and neither moves again.',
    },
    'lock-ordering': {
      camera: { position: [3, 7, 8], target: [3, 0.4, -0.6] },
      highlight: ['order'],
      keyTerm: 'Lock ordering',
      description:
        'The two tools move into a row, jug first, then tin. Both baristas pick them up in that order, so no circle can form.',
    },
    'timeouts-and-back-off': {
      camera: { position: [3, 6, 8], target: [3, 0.6, 0] },
      highlight: ['ana'],
      keyTerm: 'Timeout and back off',
      description:
        'Ana steps back and puts the jug down after waiting too long, so Ben can take it. Then she tries again.',
    },
    'prove-it-many-times': {
      camera: { position: [0, 8, 12], target: [0, 0.4, 0] },
      highlight: ['tests'],
      keyTerm: 'Run it many times',
      description:
        'A row of small violet blocks, standing for the 50 runs of the race test, lines up along the front. Every run passes.',
    },
  },
  hotspots: [],
});
