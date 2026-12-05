import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Redis & Caching · Caching Patterns — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. An orange customer, the violet menu service and a slate kitchen sit in a row, with pink Redis
 * beside the service. Yellow requests show cache-aside's miss and hits; a teal block of new code appears in the
 * service; Redis slides into the line for read-through; orange writes land on the kitchen and Redis for
 * write-through, and on Redis alone, with a teal queue waiting, for write-behind.
 */
export default defineSceneMeta({
  title:
    'The customer, the menu service, Redis and the kitchen, showing the path of reads and writes in cache-aside, read-through, write-through and write-behind',
  fallback: {
    image: '/scenes/redis-and-caching-caching-patterns.svg',
    alt: 'Four panels, one for each pattern, each with the menu service, Redis and the kitchen database. Cache-aside: the service asks Redis first; on a miss it asks the kitchen itself, then stores a copy in Redis with SET EX 60. Read-through: the service only asks Redis, and Redis\'s cache layer asks the kitchen on a miss. Write-through: a price change goes to the kitchen and then Redis before the service answers. Write-behind: a change goes to Redis only, and reaches the kitchen later in a batch; labelled "fast, but can lose changes". Underneath: a hit takes about 2 ms, a miss about 1 s.',
  },
  initial: {
    camera: { position: [0, 6.5, 11], target: [0, 0.5, -0.5] },
    description: 'An empty platform: Docker, ready to run the café.',
  },
  steps: {
    'the-patterns': {
      camera: { position: [0, 6.5, 11], target: [0, 0.6, -0.5] },
      highlight: ['service', 'redis', 'kitchen'],
      keyTerm: 'Caching patterns',
      description:
        'Four blocks rise: an orange customer, the violet menu service, the slate kitchen at the far end, and pink Redis beside the service.',
    },
    'cache-aside': {
      camera: { position: [0, 5.5, 9], target: [0, 0.8, -0.5] },
      highlight: ['requests', 'trips'],
      keyTerm: 'Cache-aside',
      description:
        'A yellow request goes from the service to Redis and finds nothing, then travels on to the kitchen. One slab appears beside the kitchen: one trip. The answer is stored in Redis on the way back.',
    },
    'add-cache-aside': {
      camera: { position: [-2, 4.5, 6.5], target: [-2, 1, -0.5] },
      highlight: ['code'],
      keyTerm: 'cache_aside()',
      description: 'A small teal block, the new cache_aside function, appears on top of the menu service.',
    },
    'measure-the-speed-up': {
      camera: { position: [-1, 5, 8], target: [-1, 0.6, -1] },
      highlight: ['requests', 'redis'],
      keyTerm: 'Hit ratio',
      description:
        'Three yellow requests line up between the service and Redis: hits, answered in milliseconds. Only two slabs stand beside the kitchen, however many requests come.',
    },
    'read-through': {
      camera: { position: [0, 5.5, 9], target: [0.5, 0.6, 0] },
      highlight: ['redis', 'requests'],
      keyTerm: 'Read-through',
      description:
        "Redis slides into the line between the service and the kitchen. Requests go to Redis only, and Redis's cache layer fetches from the kitchen when it misses.",
    },
    'write-through': {
      camera: { position: [0.5, 5.5, 9.5], target: [1, 0.8, -0.8] },
      highlight: ['write'],
      keyTerm: 'Write-through',
      description:
        'Redis is back beside the service. An orange price change lands on the kitchen and on Redis together, so the copy is never stale.',
    },
    'write-behind': {
      camera: { position: [-0.5, 5.5, 9], target: [-0.5, 0.6, -1.2] },
      highlight: ['write', 'pending'],
      keyTerm: 'Write-behind',
      description:
        'The orange change lands on Redis only; the one on the kitchen fades to glass. Teal blocks queue beside Redis: changes waiting to reach the kitchen later.',
    },
    'choosing-a-pattern': {
      camera: { position: [0, 6.5, 11], target: [0, 0.6, -0.5] },
      highlight: ['service', 'redis'],
      keyTerm: 'Choosing a pattern',
      description:
        'The camera pulls back to the café as you built it: cache-aside, with hits answered by Redis and the kitchen asked rarely.',
    },
  },
  hotspots: [],
});
