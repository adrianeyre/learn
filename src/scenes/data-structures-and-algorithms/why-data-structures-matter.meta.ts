import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Data Structures & Algorithms · Why Data Structures Matter — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café’s morning rush slowing to a crawl while the till checks loyalty cards one by one along a long row, then flowing once the cards move into a set of labelled pigeonholes',
  fallback: {
    image: '/scenes/data-structures-and-algorithms-why-data-structures-matter.svg',
    alt: 'Two panels. First, "A list": ten loyalty cards stand in one long row, and an arrow walks along all ten to reach the last card, LC-09999. A long queue of eight customers waits at the till, and a stopwatch reads "53 µs". Second, "A set": the same cards sit in a grid of eight pigeonholes, and an arrow points straight at the one pigeonhole holding LC-09999. Only two customers wait at the till, and the stopwatch reads "23 ns".',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
    description:
      'The Learn Café at the start of the morning rush. On the right is the till, a purple block. On the left, the loyalty club’s cards stand in one long row, a list.',
  },
  steps: {
    'same-job-two-speeds': {
      camera: { position: [1, 7, 10], target: [0, 0.5, 0] },
      highlight: ['pointer', 'queue'],
      keyTerm: 'Data structure',
      description:
        'A customer hands over a card. An orange arrow starts at the first card in the row and walks along every card to reach the last one, while the queue at the till grows longer and longer.',
    },
    'build-then-built-in': {
      camera: { position: [-2, 5, 8], target: [-2, 0.5, 2.5] },
      highlight: ['handmade', 'built-in', 'stopwatch'],
      keyTerm: 'Build, then built-in',
      description:
        'At the front, a workbench holds two blocks: a small orange one built by hand, and a solid purple one that Python has built in. A yellow stopwatch stands between them, ready to time both.',
    },
    'meet-timeit': {
      camera: { position: [-1, 4, 6], target: [-1.5, 0.8, 2.5] },
      highlight: ['stopwatch'],
      keyTerm: 'timeit',
      description:
        'The stopwatch rises and glows. It runs the same line many times over, five rounds of it, and keeps the best round.',
    },
    'a-list-checks-every-card': {
      camera: { position: [-2, 6, 8], target: [-2.5, 0.3, -1.5] },
      highlight: ['cards', 'pointer'],
      keyTerm: 'Linear search',
      description:
        'The camera follows the row of cards. The arrow stops at the very last card, after checking every one before it: ten thousand comparisons for one customer.',
    },
    'swap-in-a-set': {
      camera: { position: [0, 7, 9], target: [-1, 0.3, -1] },
      highlight: ['buckets', 'pointer'],
      keyTerm: 'Set',
      description:
        'The cards lift out of the row and drop into a grid of eight pigeonholes, each card in the one its number points to. The arrow jumps straight to the right pigeonhole, and the queue at the till shrinks to two.',
    },
    'choose-for-the-job': {
      camera: { position: [0, 8, 11], target: [0, 0.5, 0] },
      highlight: ['buckets', 'order-row'],
      keyTerm: 'Trade-off',
      description:
        'The members stay in their pigeonholes, quick to check. Beside the till, the waiting orders stand in a row of their own, a list, because the queue needs to remember who came first.',
    },
  },
  hotspots: [],
});
