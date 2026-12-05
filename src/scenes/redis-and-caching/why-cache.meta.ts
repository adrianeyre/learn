import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Redis & Caching · Why Cache? — Scene data (no Three.js): per-Step camera and descriptions, and the static fallback
 * picture. An orange customer sends yellow requests to the violet menu service, which carries each one along a long
 * track to the slate kitchen database far away. A stack of slate blocks beside the kitchen counts its trips. A pink
 * Redis block appears next to the menu service: hits turn back there, the long track empties and the stack stops
 * growing. Last, a teal Valkey block slides in beside Redis, the same shape.
 */
export default defineSceneMeta({
  title:
    'A customer, the menu service, Redis beside it and the slow kitchen database far away, with requests that either travel all the way to the kitchen or turn back at Redis',
  fallback: {
    image: '/scenes/redis-and-caching-why-cache.svg',
    alt: 'Two panels. First, "No cache": a customer on the left sends a request to the menu service, which sends it along a long arrow to the kitchen database on the far right, marked "1 second". A stack of blocks beside the kitchen is labelled "13 kitchen trips". Second, "With Redis": the same customer and menu service, with a red Redis box next to the service. Most requests go only as far as Redis, marked "hit: 1 microsecond", and one dashed arrow goes to the kitchen, marked "miss". The kitchen\'s stack is a single block. A small teal Valkey box sits behind Redis, labelled "same commands".',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.4, 0] },
    description:
      'A customer stands on the left, the menu service in the middle, and the kitchen database far away on the right, at the end of a long track.',
  },
  steps: {
    'slow-menu': {
      camera: { position: [0, 6, 11], target: [0, 0.4, 0] },
      highlight: ['request', 'kitchen'],
      keyTerm: 'The slow menu',
      description:
        'A yellow request leaves the customer, passes the menu service and travels the whole long track to the kitchen and back. It takes a second.',
    },
    'latency-and-load': {
      camera: { position: [4, 6, 9], target: [3, 0.6, 0] },
      highlight: ['trips'],
      keyTerm: 'Latency and load',
      description:
        'Ten requests travel the track at once. Beside the kitchen, a stack of blocks grows by ten: one trip for every request, all for the same menu.',
    },
    'what-a-cache-is': {
      camera: { position: [-1, 6, 9], target: [-1, 0.4, 0] },
      highlight: ['redis'],
      keyTerm: 'Cache hit and miss',
      description:
        'A pink block, the cache, appears right next to the menu service. The first request still goes to the kitchen, a miss; the ones after it turn back at the cache, hits.',
    },
    'what-is-cacheable': {
      camera: { position: [-1, 6, 9], target: [-1, 0.4, 0] },
      highlight: ['redis'],
      keyTerm: 'Safe to cache',
      description:
        'Inside the cache sit only the things that are read often and change rarely: the menu. A payment never goes in.',
    },
    'where-caches-sit': {
      camera: { position: [0, 8, 12], target: [0, 0.4, 0] },
      highlight: ['customer', 'redis', 'kitchen'],
      keyTerm: 'Where caches sit',
      description:
        'The camera pulls back to show the whole path. A cache could sit with the customer, next to the service, or inside the kitchen; Redis sits next to the service, shared by every copy of it.',
    },
    'meet-redis': {
      camera: { position: [-2, 5, 7], target: [-1, 0.6, 0] },
      highlight: ['redis', 'trips'],
      keyTerm: 'Redis',
      description:
        'The menu has been copied into Redis. Requests turn back at Redis in a microsecond, the long track to the kitchen stays empty, and the kitchen stack stops growing.',
    },
    'licence-and-valkey': {
      camera: { position: [-2, 5, 7], target: [-1, 0.6, 0] },
      highlight: ['valkey'],
      keyTerm: 'Valkey',
      description:
        'A teal block, Valkey, slides in beside Redis. It is the same shape: the same commands, and the menu service can use either.',
    },
  },
  hotspots: [],
});
