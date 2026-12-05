import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Data Structures & Algorithms · Searching & Sorting — Scene data (no Three.js): per-shot camera and descriptions,
 * and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A binary search halving a sorted row of sixteen café receipts until it lands on the one it wants, compared with a linear search that checks them one by one',
  fallback: {
    image: '/scenes/data-structures-and-algorithms-searching-and-sorting.svg',
    alt: 'Two rows of sixteen receipt slips, numbered 1 to 16 and getting taller from left to right because they are sorted. The receipt we want is number 11. Top row, "Linear search: 11 looks": slips 1 to 10 are crossed out one by one and slip 11 is found. Bottom row, "Binary search: 3 looks": look 1 is at slip 9 in the middle, so slips 1 to 9 are thrown away; look 2 is at slip 13, so slips 13 to 16 are thrown away; look 3 is at slip 11, the one we want. A note says "Halving only works because the receipts are sorted".',
  },
  initial: {
    camera: { position: [0, 5, 12], target: [0, 0.8, 0] },
    description:
      'Sixteen receipt slips stand in a row on the counter, in the order they were printed. Each one is a little taller than the one before, because their numbers only go up: the row is sorted. We want the eleventh.',
  },
  steps: {
    'look-at-every-receipt': {
      camera: { position: [-2, 5, 11], target: [-1, 0.8, 0] },
      highlight: ['receipt-10', 'pointer'],
      keyTerm: 'Linear search',
      description:
        'A linear search starts at the left and checks each slip in turn. The ten slips it has checked turn grey and sink a little. It finds the receipt at its eleventh look. With 100,000 receipts, the last one takes 100,000 looks.',
    },
    'open-in-the-middle': {
      camera: { position: [0, 5, 12], target: [0, 0.8, 0] },
      highlight: ['receipt-8', 'pointer'],
      keyTerm: 'Binary search',
      description:
        'Start again with binary search. The pointer jumps straight to the slip in the middle, the ninth, which turns orange. Its number is smaller than the one we want, so the receipt must be somewhere to its right.',
    },
    'throw-away-half': {
      camera: { position: [3, 5, 10], target: [3, 0.8, 0] },
      highlight: ['receipt-12', 'pointer'],
      keyTerm: 'Halve it',
      description:
        'The left half, the middle slip and everything before it, drops out of sight: none of them can be the one. Seven slips are left. The pointer jumps to the middle of those, the thirteenth, which is too big.',
    },
    'halve-again': {
      camera: { position: [4, 4.5, 8], target: [4, 0.8, 0] },
      highlight: ['receipt-10', 'pointer'],
      keyTerm: 'Halve again',
      description:
        'The thirteenth slip and everything after it drop away. Only three slips are left, and the pointer jumps to the middle one, the eleventh.',
    },
    'land-on-the-receipt': {
      camera: { position: [3, 4, 7], target: [3, 1, 0] },
      highlight: ['receipt-10'],
      keyTerm: 'Found in 3 looks',
      description:
        'The eleventh slip has exactly the number we want. It rises up and turns yellow: found in 3 looks instead of 11. With 100,000 receipts, binary search needs only about 17 looks.',
    },
    'sorted-makes-it-work': {
      camera: { position: [0, 6, 13], target: [0, 0.8, 0] },
      highlight: ['receipt-0', 'receipt-15'],
      keyTerm: 'Sorted first',
      description:
        'Every slip comes back. The row rises steadily from the shortest on the left to the tallest on the right. That order is what makes halving safe: in a jumbled row, the half thrown away could have held the receipt.',
    },
  },
  hotspots: [],
});
