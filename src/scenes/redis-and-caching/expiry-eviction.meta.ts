import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Redis & Caching · Expiry & Eviction — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. A pink Redis server has a memory tray in front of it; yellow keys sit in the tray, teal timers on
 * some of them shrink as their TTL counts down, one key expires and one loses its timer. A glass wall marks maxmemory;
 * when the tray is full an orange write waits outside, then the least used key is evicted and the write takes its
 * place, while the violet menu key stays.
 */
export default defineSceneMeta({
  title:
    "Redis's memory tray of keys, with timers counting down on keys that expire, and a maxmemory wall where the least used key is evicted to make room for a new write",
  fallback: {
    image: '/scenes/redis-and-caching-expiry-eviction.svg',
    alt: 'Two panels. Left, Expiry: three keys with TTLs. menu:all has a timer showing TTL 42, menu:special shows TTL -1 after PERSIST or a plain SET, and menu:soup is crossed out with TTL -2, expired. Notes: SET key value EX 60 sets a value and expiry together; TTL answers seconds left, -1 for no expiry and -2 for no key. Right, Eviction: a memory box filled up to a line marked maxmemory 10mb. With noeviction, a new write is turned away with "OOM command not allowed". With allkeys-lru, the least recently used key, menu:special, is lifted out and the new write goes in; with allkeys-lfu, the least frequently used key goes instead. The menu key, read all the time, stays.',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.5, 0] },
    description: 'An empty platform: Docker, ready to run the café.',
  },
  steps: {
    'why-expire': {
      camera: { position: [-1.5, 5, 9], target: [-1.5, 0.6, 0.5] },
      highlight: ['menu', 'timers'],
      keyTerm: 'Time to live',
      description:
        'The pink Redis server rises with an empty memory tray in front of it. A violet key, the cached menu, lands in the tray with a teal timer on top: its use-by time.',
    },
    'expire-and-ttl': {
      camera: { position: [-1.5, 4.5, 8], target: [-1.5, 0.7, 1] },
      highlight: ['timers'],
      keyTerm: 'EXPIRE and TTL',
      description:
        "Two yellow keys join it, the daily special and the soup of the day, each with a teal timer. The timers shrink as the seconds count down; TTL reads each one's height.",
    },
    'changing-expiry': {
      camera: { position: [-1.5, 4.5, 8], target: [-1.5, 0.7, 1] },
      highlight: ['special'],
      keyTerm: 'PERSIST and KEEPTTL',
      description:
        "The special's timer disappears: PERSIST, or a plain SET, has removed its expiry, so it stays for ever.",
    },
    'how-expiry-works': {
      camera: { position: [-1.5, 4.5, 8], target: [-1.5, 0.7, 1] },
      highlight: ['soup'],
      keyTerm: 'Expired keys',
      description:
        "The soup's timer runs out and the key vanishes from the tray. Anyone who asks for it now gets nothing back.",
    },
    maxmemory: {
      camera: { position: [0, 5, 9.5], target: [0, 0.9, 1] },
      highlight: ['limit', 'write'],
      keyTerm: 'maxmemory',
      description:
        'More keys fill every slot in the tray, up to a glass wall marking maxmemory. An orange new write hovers outside: with noeviction, Redis refuses it.',
    },
    'eviction-policies': {
      camera: { position: [0, 5, 9.5], target: [0, 0.7, 1] },
      highlight: ['timers', 'others'],
      keyTerm: 'Eviction policies',
      description:
        'The keys glow by group: allkeys policies may evict any key in the tray, volatile policies only those with a teal timer.',
    },
    'lru-and-lfu': {
      camera: { position: [-1.5, 4.5, 8], target: [-1.5, 0.7, 1] },
      highlight: ['write', 'menu'],
      keyTerm: 'LRU and LFU',
      description:
        'The special, unused for longest, is lifted out of the tray, and the orange write drops into its slot. The violet menu key, read all the time, stays put.',
    },
    'choosing-ttl-and-policy': {
      camera: { position: [0, 6, 10], target: [0, 0.6, 0.5] },
      highlight: ['tray'],
      keyTerm: 'Choosing',
      description:
        'The camera pulls back: a full tray that never refuses a write, with the popular menu kept and its timer still counting down.',
    },
  },
  hotspots: [],
});
