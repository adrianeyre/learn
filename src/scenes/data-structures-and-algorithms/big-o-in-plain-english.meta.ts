import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Data Structures & Algorithms · Big-O in Plain English — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'Five rows of bars rising side by side as the café’s order count grows, one row each for O(1), O(log n), O(n), O(n log n) and O(n²)',
  fallback: {
    image: '/scenes/data-structures-and-algorithms-big-o-in-plain-english.svg',
    alt: 'A line chart titled "When the orders grow". The horizontal axis is the number of orders, n, from 1 to 6; the vertical axis is the work. Five labelled lines start near the bottom left. O(1) stays flat. O(log n) rises very slowly. O(n) is a straight sloping line. O(n log n) curves a little above it. O(n²) curves steeply upwards and leaves the others far behind. A note at n = 3 and n = 6 reads "double the orders: O(n) doubles, O(n²) is four times".',
  },
  initial: {
    camera: { position: [0, 7, 14], target: [0, 1, 0] },
    description:
      'An empty chart on the café floor. Along the front runs the order count, n, growing from one to six steps from left to right. Five rows of short stubs stand behind it, waiting.',
  },
  steps: {
    'what-big-o-means': {
      camera: { position: [0, 7, 14], target: [0, 1, 0] },
      highlight: ['axis'],
      keyTerm: 'n',
      description:
        'Pink order blocks line up along the front, more of them at each step to the right: that is n, the size of the input. Big-O asks how tall each row of bars grows as you move right.',
    },
    'constant-and-logarithmic': {
      camera: { position: [2, 6, 12], target: [0, 0.6, 1.8] },
      highlight: ['constant', 'logarithmic'],
      keyTerm: 'O(1) and O(log n)',
      description:
        'The front row, O(1), rises to the same low height all the way along: more orders, no more work. The second row, O(log n), climbs only a little from left to right, one small step each time n doubles.',
    },
    'linear-and-n-log-n': {
      camera: { position: [4, 7, 12], target: [0, 1, 0] },
      highlight: ['linear', 'n-log-n'],
      keyTerm: 'O(n) and O(n log n)',
      description:
        'The middle row, O(n), rises in an even slope: twice the orders, twice the height. The fourth row, O(n log n), curves up a little faster than that.',
    },
    quadratic: {
      camera: { position: [6, 8, 13], target: [0, 2, -1] },
      highlight: ['quadratic'],
      keyTerm: 'O(n²)',
      description:
        'The back row, O(n²), shoots upwards and towers over the rest: every order compared with every other, so twice the orders makes four times the work.',
    },
    'predict-then-measure': {
      camera: { position: [3, 6, 13], target: [0, 1, 0] },
      highlight: ['doubling'],
      keyTerm: 'Double n',
      description:
        'Two columns glow, at three orders and at six: n, then twice n. Compare each row between them: the front row stays level, the middle row doubles and the back row is four times as tall.',
    },
    'fix-the-nested-loop': {
      camera: { position: [6, 7, 13], target: [0, 1, -1] },
      highlight: ['quadratic'],
      keyTerm: 'O(n²) to O(n)',
      description:
        'The tall back row, repeat customers with a loop inside a loop, sinks down to an even slope like the middle row: one pass with a dictionary, O(n).',
    },
    'best-average-worst': {
      camera: { position: [0, 5, 10], target: [0, 0.4, 3.6] },
      highlight: ['best', 'average', 'worst'],
      keyTerm: 'Worst case',
      description:
        'In front of the chart, ten loyalty cards stand in a row. A marker sits on the first card, the best case; another halfway along, the average case; and a third on the last card, the worst case.',
    },
    'space-as-well-as-time': {
      camera: { position: [6, 6, 11], target: [4.6, 1, 0] },
      highlight: ['list-bytes', 'set-bytes'],
      keyTerm: 'Space',
      description:
        'To the right of the chart stand two blocks holding the same cards: a low one for the list, and one over six times as tall for the set. The set’s speed is paid for in memory.',
    },
  },
  hotspots: [],
});
