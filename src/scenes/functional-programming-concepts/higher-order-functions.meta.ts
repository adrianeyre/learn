import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Functional Programming Concepts · Higher-Order Functions — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. A conveyor carries teal orders through a violet map arch (they turn
 * violet, priced), an orange filter gate (only discounted orders pass) and a yellow reduce till (one teal total comes
 * out). A pink module-level total doubles on a second run, then is replaced by two equal totals; a second belt with
 * one teal box shows a comprehension.
 */
export default defineSceneMeta({
  title: 'A conveyor of café orders passing through map, filter and reduce stations to become one total',
  fallback: {
    image: '/scenes/functional-programming-concepts-higher-order-functions.svg',
    alt: 'A conveyor belt running left to right. On the left, teal squares labelled "sales". They pass under a violet arch labelled "map: price each one" and come out violet. Next, an orange gate labelled "filter: discounted only" lets two of them through and drops one. Then a yellow till labelled "reduce: add them up" turns them into one tall teal bar labelled "total". Below, two panels. On the left, "Running total": a short pink bar labelled "£92.86, first run" and a bar twice as tall labelled "£185.72, second run". On the right, "Worked out each time": two equal teal bars, both labelled "£92.86".',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
    description: 'An empty floor, ready for a conveyor of café orders.',
  },
  steps: {
    'what-is-a-higher-order-function': {
      camera: { position: [0, 6, 10], target: [0, 0.6, 0] },
      highlight: ['orders', 'map', 'filter', 'reduce'],
      keyTerm: 'Higher-order function',
      description:
        'A grey conveyor belt appears with a row of teal orders on it. Along the belt stand three stations, a violet arch, an orange gate and a yellow till, each waiting to be handed a small function.',
    },
    'the-running-total-bug': {
      camera: { position: [4, 5.5, 7], target: [4.5, 1.2, -0.8] },
      highlight: ['running-total'],
      keyTerm: 'Running total',
      description:
        'Beside the belt, a pink bar, the module-level running total, stands twice as tall as it should: the report ran twice, and the second run added the same orders on top of the first.',
    },
    map: {
      camera: { position: [-2, 5, 7], target: [-2, 0.6, 0] },
      highlight: ['map', 'mapped'],
      keyTerm: 'map',
      description:
        'The pink bar is gone. Every order that passes under the violet map arch turns violet: the same function, working out its price, has been applied to each one.',
    },
    filter: {
      camera: { position: [0.8, 5, 7], target: [0.8, 0.6, 0] },
      highlight: ['filter', 'kept'],
      keyTerm: 'filter',
      description:
        'At the orange filter gate, only the discounted orders carry on along the belt. The others are dropped; none of the orders is changed.',
    },
    reduce: {
      camera: { position: [3.5, 5, 7], target: [4, 0.8, 0] },
      highlight: ['reduce', 'total'],
      keyTerm: 'reduce',
      description:
        'The orders that reach the yellow reduce till are combined one at a time into a single tall teal bar: the total.',
    },
    'totals-without-an-accumulator': {
      camera: { position: [4.5, 5, 7], target: [5, 0.8, 0.5] },
      highlight: ['total'],
      keyTerm: 'No running total',
      description:
        'The report runs again and a second teal bar rises beside the first, exactly the same height. With nothing kept between runs, every run gives the same total.',
    },
    'map-or-comprehension': {
      camera: { position: [-1, 6.5, 8], target: [-1, 0.6, -1.4] },
      highlight: ['comprehension', 'map', 'filter'],
      keyTerm: 'Comprehension',
      description:
        'Behind the belt, a shorter second belt appears with a single teal box: a comprehension, doing the map and filter jobs in one step that reads like a sentence.',
    },
  },
  hotspots: [],
});
