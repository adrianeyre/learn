import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Data Structures & Algorithms · Dictionaries, Sets & Hashing — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'Menu item names passing through a hash function and dropping straight into their buckets, where some buckets collect more than one name',
  fallback: {
    image: '/scenes/data-structures-and-algorithms-dictionaries-sets-and-hashing.svg',
    alt: 'Two panels. First, "A list: check every item": 22 menu cards in one long line from Espresso to Brownie, with a magnifying glass that has walked along all of them to reach Brownie at the end, labelled "22 checks". Second, "A hash table: go straight there": a card labelled "Latte" goes into a box labelled "hash function", which prints "73192496 % 8 = 0", and drops into bucket 0 of a row of 8 buckets numbered 0 to 7. The buckets hold 1, 2, 6, 4, 2, 2, 2 and 3 cards; bucket 2, holding 6 cards including Brownie, is labelled "collision: 6 share a bucket". Below the machine, a card shaped like a list, labelled "[\'Latte\']", bounces off with the label "unhashable: a list can change".',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.3, 0.5] },
    description:
      'On the left is a violet box, the hash function. On the right is a row of eight slate-grey buckets, numbered 0 to 7 from left to right. They are empty.',
  },
  steps: {
    'finding-by-name': {
      camera: { position: [0, 7, 11], target: [0, 0.2, 2.5] },
      highlight: ['searcher'],
      keyTerm: 'Linear search',
      description:
        'The 22 menu items lie in one long line of teal cards at the front. A yellow marker has walked along the whole line, card by card, to reach Brownie at the far end.',
    },
    'hash-functions': {
      camera: { position: [-3, 5, 8], target: [-2.5, 0.8, 0] },
      highlight: ['machine', 'latte'],
      keyTerm: 'Hash',
      description:
        'One card, Latte, rises off the line and goes into the violet hash function box, which turns its name into a number.',
    },
    'build-a-hash-table': {
      camera: { position: [0, 6, 9], target: [1.5, 0.4, 0] },
      highlight: ['latte', 'bucket-0'],
      keyTerm: 'Bucket',
      description:
        'Latte comes out of the box and drops straight into bucket 0, the first bucket on the left. Nothing else had to be looked at on the way.',
    },
    collisions: {
      camera: { position: [2, 6, 8], target: [3, 0.8, 0] },
      highlight: ['bucket-2'],
      keyTerm: 'Collision',
      description:
        'Every menu card has dropped into its bucket. The stacks are 1, 2, 6, 4, 2, 2, 2 and 3 cards high. Bucket 2, third from the left, has the tallest stack, 6 cards that share it, Brownie among them.',
    },
    'swap-in-a-dict': {
      camera: { position: [2, 7, 9], target: [3, 0.4, 0] },
      highlight: ['more-buckets'],
      keyTerm: 'dict',
      description:
        'Three more rows of eight buckets appear, making thirty-two, and the cards spread out across them, the way a dict grows its table. Now the tallest stack is three cards and most buckets hold one card or none, so every lookup is short.',
    },
    'what-can-be-a-key': {
      camera: { position: [-3, 5, 8], target: [-2.5, 0.6, 0] },
      highlight: ['list-key', 'tuple-key'],
      keyTerm: 'Hashable',
      description:
        'A tall pink block, a list, tries to enter the hash function and bounces back: it can change, so it can’t be hashed. A pair of teal cards joined together, a tuple, goes straight through.',
    },
    'dicts-and-sets-in-practice': {
      camera: { position: [0, 9, 12], target: [1, 0.3, 0] },
      highlight: ['machine'],
      keyTerm: 'Look it up',
      description:
        'The whole table is in view: the hash function on the left and thirty-two buckets holding short stacks of cards on the right.',
    },
  },
  hotspots: [],
});
