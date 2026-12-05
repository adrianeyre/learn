import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Redis & Caching · Data Types — Scene data (no Three.js): per-Step camera and descriptions, and the static fallback
 * picture. A pink Redis server on a slate Docker platform has five bays in front of it, filled one Step at a time: a
 * yellow counter (string), violet field slabs (hash), a queue of orange orders (list), two groups of teal tags that
 * share two members (sets) and three pink bars ranked by height (sorted set). A slate block bounces off the
 * leaderboard to show WRONGTYPE.
 */
export default defineSceneMeta({
  title:
    "The Redis server with five bays in front of it, filled in turn with a counter, a menu item's fields, an order queue, two sets of tags and a loyalty leaderboard",
  fallback: {
    image: '/scenes/redis-and-caching-data-types.svg',
    alt: 'The Redis server above five labelled boxes, one for each data type. String: orders:next-id holding 106, with INCR. Hash: menu:item:2 with the fields name Flat white, price 3.40 and category coffee, with HSET and HGET. List: orders:queue with order:42, order:43 and order:44 in a row, an arrow showing RPUSH adding at the back and LPOP taking from the front. Set: menu:vegan and menu:hot as two overlapping circles, with Espresso and Oat latte in the overlap, labelled SINTER. Sorted set: loyalty:points as a leaderboard, alex 340, priya 125, sam 120, with ZADD and ZRANGE REV. Underneath: one key, one type; the wrong command answers WRONGTYPE.',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 0.5, 0] },
    description: 'An empty platform: Docker, ready to run the café.',
  },
  steps: {
    'value-types': {
      camera: { position: [0, 5.5, 10], target: [0, 0.6, 0.4] },
      highlight: ['server', 'bays'],
      keyTerm: 'Data types',
      description:
        'The pink Redis server stands at the back of the platform, with five empty bays in front of it: one for each data type.',
    },
    'strings-and-counters': {
      camera: { position: [-3.5, 4, 6.5], target: [-3.5, 0.5, 1] },
      highlight: ['string'],
      keyTerm: 'String',
      description:
        'A yellow block, a string, appears in the first bay: the order-number counter. INCR makes it one taller at a time.',
    },
    hashes: {
      camera: { position: [-2, 4, 6.5], target: [-2, 0.6, 1] },
      highlight: ['hash', 'price'],
      keyTerm: 'Hash',
      description:
        'Three violet slabs stack up in the second bay: the name, price and category fields of one menu item, under one key. The price slab glows as it changes on its own.',
    },
    lists: {
      camera: { position: [0, 4, 6.5], target: [0, 0.5, 1] },
      highlight: ['front'],
      keyTerm: 'List',
      description:
        'Three orange orders line up in the third bay, oldest at the front. The front one glows: LPOP is about to serve it.',
    },
    sets: {
      camera: { position: [2, 4, 6.5], target: [2, 0.5, 1.4] },
      highlight: ['both'],
      keyTerm: 'Set',
      description:
        'The served order has gone and a new one has joined the back of the queue. In the fourth bay, two rows of teal tags stand for the vegan and the hot drinks; the two violet tags are in both, the answer to SINTER.',
    },
    'sorted-sets': {
      camera: { position: [4, 4, 6.5], target: [4, 0.8, 1] },
      highlight: ['zset'],
      keyTerm: 'Sorted set',
      description:
        'Three pink bars rise in the last bay, tallest first: the loyalty leaderboard, kept in order by score.',
    },
    'one-key-one-type': {
      camera: { position: [4, 4.5, 7], target: [4, 1.2, 1] },
      highlight: ['wrong'],
      keyTerm: 'WRONGTYPE',
      description:
        'A slate block, a list command, hovers above the leaderboard and is turned away. The bars are unchanged: a key keeps one type.',
    },
    'choosing-a-type': {
      camera: { position: [0, 6, 11], target: [0, 0.5, 0.5] },
      highlight: ['string', 'hash', 'list', 'sets', 'zset'],
      keyTerm: 'Choosing a type',
      description: 'The camera pulls back to show all five bays at once, each holding the café data it suits best.',
    },
  },
  hotspots: [],
});
