import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Redis & Caching · Cache Invalidation — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. A teal kitchen, a violet menu service and a pink Redis sit on a slate Docker platform. Redis holds
 * two copies of the flat white's price, menu:item:2 and menu:all, yellow when right and orange when stale. They go
 * stale, expire, are deleted on change and come back fresh; then ten requests stampede to the kitchen, until a lock
 * on Redis lets one through while nine wait.
 */
export default defineSceneMeta({
  title:
    'The kitchen, the menu service and Redis, with two cached copies of a price that go stale, expire, are deleted when the price changes, and a stampede of ten requests that a lock turns into one kitchen visit',
  fallback: {
    image: '/scenes/redis-and-caching-cache-invalidation.svg',
    alt: 'Left half, "Stale data and invalidation": the kitchen says £3.40; Redis holds menu:item:2 and menu:all, both still £3.20 and marked stale. Two boxes below say "TTL: Redis deletes the copy after 60 s; stale for up to the TTL" and "Explicit: change_price changes the kitchen, then runs DEL menu:all menu:item:2; fresh at once, if you delete every copy". Right half, "Stopping a stampede": without a lock, ten requests miss and all ten go to the kitchen (kitchen_queries 10). With SET lock:menu:all 1 NX EX 5, one request gets OK and goes to the kitchen, nine get (nil) and wait for the copy in Redis (kitchen_queries 1).',
  },
  initial: {
    camera: { position: [0, 6.5, 11], target: [0, 0.6, 0] },
    description:
      'The café on its Docker platform: the kitchen on the left, the menu service in the middle, Redis on the right.',
  },
  steps: {
    'stale-data': {
      camera: { position: [1.5, 5, 8.5], target: [1.5, 0.8, 0] },
      highlight: ['copy-item', 'copy-all', 'kitchen'],
      keyTerm: 'Stale data',
      description:
        'The kitchen has the new price, £3.40. On top of Redis, the two copies of the flat white, menu:item:2 and menu:all, turn orange: they still say £3.20, and nothing told them.',
    },
    'ttl-invalidation': {
      camera: { position: [3.5, 4.5, 7], target: [3.5, 1, 0] },
      highlight: ['redis', 'copy-all'],
      keyTerm: 'TTL-based invalidation',
      description:
        "menu:item:2's TTL runs out and Redis drops it. menu:all is still orange: it stays stale until its own time is up.",
    },
    'explicit-invalidation': {
      camera: { position: [1.5, 5, 8.5], target: [1.5, 0.8, 0] },
      highlight: ['service', 'redis'],
      keyTerm: 'Explicit invalidation',
      description:
        'The menu service changes the price in the kitchen, then deletes both copies in Redis at once. Redis is empty: the next read will miss and fetch £3.40.',
    },
    'every-copy': {
      camera: { position: [3.5, 4.5, 7], target: [3.5, 1, 0] },
      highlight: ['copy-item', 'copy-all'],
      keyTerm: 'Every copy',
      description:
        'Only menu:item:2 was deleted, so it came back yellow with the new price. menu:all was forgotten, and it is still orange: the full menu shows the old price.',
    },
    choose: {
      camera: { position: [1.5, 5, 8.5], target: [1.5, 0.8, 0] },
      highlight: ['service', 'copy-item', 'copy-all'],
      keyTerm: 'TTL and explicit, together',
      description:
        'Both copies are deleted on change and rebuilt yellow, each with a TTL as a safety net for any copy that is ever forgotten.',
    },
    'cache-stampede': {
      camera: { position: [-1.5, 5.5, 9], target: [-1.5, 0.6, 0.5] },
      highlight: ['requests', 'kitchen'],
      keyTerm: 'Cache stampede',
      description:
        'Redis is empty, and ten small violet requests arrive at once. All ten miss and crowd round the kitchen, which has to answer the same question ten times.',
    },
    'stampede-lock': {
      camera: { position: [0, 5.5, 9.5], target: [0, 0.6, 0.5] },
      highlight: ['lock', 'winner'],
      keyTerm: 'A lock with SET NX EX',
      description:
        'A small slate lock appears on Redis. One request won it and goes to the kitchen; the other nine wait beside Redis for its copy.',
    },
    'other-ways': {
      camera: { position: [0, 6.5, 11], target: [0, 0.6, 0] },
      highlight: ['copy-item', 'copy-all'],
      keyTerm: 'Jitter and early refresh',
      description:
        'The lock is gone and both copies are back, yellow and fresh. Their TTLs differ by a few seconds, so they will not expire at the same moment.',
    },
  },
  hotspots: [],
});
