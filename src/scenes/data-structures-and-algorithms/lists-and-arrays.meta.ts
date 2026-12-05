import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Data Structures & Algorithms · Lists & Arrays — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'Orders sitting in a row of numbered slots, which move to a block twice as big when full, and all shuffle one slot along when a rush order is inserted at the front',
  fallback: {
    image: '/scenes/data-structures-and-algorithms-lists-and-arrays.svg',
    alt: 'Three rows of numbered slots, 0 to 7. First, "Append": five teal orders sit in slots 0 to 4 of a block of 8, a sixth drops into slot 5 with the label "1 step", and a faded block of 4 above it is marked "copied across when full". Second, "Insert at the front": a pink rush order goes into slot 0 and arrows show every teal order moving one slot to the right, labelled "every order shuffles along: O(n)". Third, "Index and slice": an arrow points straight down to slot 5, labelled "orders[5]: one jump, O(1)", and slots 0 to 2 are copied into a small new row below, labelled "orders[:3]: a copy of 3 items, O(k)".',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.3, 0] },
    description:
      'A row of four slate-grey slots sits on the floor, side by side, each one the same size. They are the block of memory behind the café’s list of orders.',
  },
  steps: {
    'numbered-slots': {
      camera: { position: [0, 6, 9], target: [0, 0.3, 0] },
      highlight: ['pointer', 'order-2'],
      keyTerm: 'Index',
      description:
        'Four teal orders sit in slots 0 to 3. A yellow marker drops straight onto slot 2 without passing over slots 0 and 1: reading a slot by its number is one jump.',
    },
    'build-a-dynamic-array': {
      camera: { position: [1, 6, 10], target: [1, 0.3, 0] },
      highlight: ['big-block', 'new-order'],
      keyTerm: 'Capacity',
      description:
        'All four slots are full and a fifth order waits at the end. Behind the row, a new block of eight slots appears, twice as big as the old one.',
    },
    'appending-is-fast': {
      camera: { position: [1, 7, 9], target: [1, 0.3, -1] },
      highlight: ['new-order'],
      keyTerm: 'Amortised O(1)',
      description:
        'The four orders have been copied across into the bigger block and the old block has gone. The fifth order drops into the next empty slot, and three empty slots are left for the orders still to come.',
    },
    'inserting-at-the-front': {
      camera: { position: [0, 5, 8], target: [0.5, 0.3, -1] },
      highlight: ['rush'],
      keyTerm: 'O(n) insert',
      description:
        'A pink rush order arrives at the front. Every teal order slides one slot to the right to make room, and the rush order drops into slot 0.',
    },
    'compare-with-list': {
      camera: { position: [4, 6, 9], target: [2, 0.6, -1] },
      highlight: ['timer-hand', 'timer-list'],
      keyTerm: 'timeit',
      description:
        'Two timer bars rise beside the row. The orange bar for the hand-made array is about four times taller than the teal bar for Python’s list: the same steps, done faster in C.',
    },
    'indexing-and-slicing': {
      camera: { position: [0, 7, 10], target: [0.5, 0, 0] },
      highlight: ['pointer', 'slice'],
      keyTerm: 'Slice',
      description:
        'The yellow marker drops straight onto slot 5. Then copies of the first three orders lift out into a small new row in front: a slice is a copy, and it costs one step for each item it copies.',
    },
    'using-lists-well': {
      camera: { position: [0, 8, 11], target: [0.5, 0.3, -1] },
      highlight: ['end-marker'],
      keyTerm: 'Use the end',
      description:
        'The whole row is in view, with a teal marker at its end, where adding and taking are quick, and a pink marker at its front, where every order has to shuffle.',
    },
  },
  hotspots: [],
});
