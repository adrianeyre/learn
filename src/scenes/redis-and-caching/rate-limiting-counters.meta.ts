import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Redis & Caching · Rate Limiting & Counters — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. A pink Redis on a slate Docker platform holds a yellow counter that stacks up with each
 * INCR; two orange tills count into it, and a teal clock shows its TTL. A violet menu service with a slate gate lets
 * five requests through and stops two; two windows show the burst at their edge; and a timeline of requests with a
 * teal frame over the last 10 seconds is the sliding window.
 */
export default defineSceneMeta({
  title:
    'A counter in Redis that grows with INCR, then a rate limiter in front of the menu service: five requests pass and two are refused, a burst crosses the edge of two fixed windows, and a sliding window counts only the last 10 seconds',
  fallback: {
    image: '/scenes/redis-and-caching-rate-limiting-counters.svg',
    alt: 'Top left, "Counting": INCR visits:menu answers 1, 2, 3, and two tills both running INCR on the same key take it from 7 to 8 to 9, never losing a sale. Top right, "Fixed window": the key ratelimit:fixed:till-1:179633104 counts requests 1 to 5, which get 200, and requests 6 and 7, which get 429 Too Many Requests; the key expires after 10 seconds. A timeline shows 5 requests at the end of one window and 5 at the start of the next: 10 in two seconds, all allowed. Bottom, "Sliding window": a sorted set ratelimit:sliding:till-1 holds request times as scores; requests older than 10 seconds are removed with ZREMRANGEBYSCORE, the new one is added with ZADD and ZCARD counts 3, all inside MULTI and EXEC.',
  },
  initial: {
    camera: { position: [0, 6.5, 11], target: [0, 0.6, 0] },
    description: 'The café on its Docker platform, with Redis at the back on the right.',
  },
  steps: {
    'count-with-incr': {
      camera: { position: [2.5, 4.5, 7], target: [2.5, 1.2, -1] },
      highlight: ['counter'],
      keyTerm: 'INCR',
      description: 'A yellow counter on top of Redis grows by one block with each INCR: 1, 2, 3.',
    },
    'why-incr-is-safe': {
      camera: { position: [0, 5.5, 9], target: [0, 0.8, -1] },
      highlight: ['tills', 'counter'],
      keyTerm: 'Atomic',
      description:
        'Two orange tills count sales into the same counter at once. Each INCR adds its own block, so the counter never loses one.',
    },
    'counters-that-expire': {
      camera: { position: [2.5, 4.5, 7], target: [2.5, 1.2, -1] },
      highlight: ['ttl', 'counter'],
      keyTerm: 'A counter with a TTL',
      description:
        "A new day's counter starts at one block, with a small teal clock beside it: its TTL, counting down.",
    },
    'why-rate-limit': {
      camera: { position: [-1, 5.5, 9], target: [-1, 0.5, 0.5] },
      highlight: ['service', 'gate', 'allowed', 'refused'],
      keyTerm: 'Rate limiting',
      description:
        'The violet menu service appears with a slate gate in front of it. Seven requests from one client queue up in a line.',
    },
    'fixed-window': {
      camera: { position: [-1, 5, 8.5], target: [-1, 0.5, 1] },
      highlight: ['allowed', 'refused', 'gate'],
      keyTerm: 'Fixed window',
      description:
        'Five violet requests pass through the gate. The last two turn orange and stay outside: 429 Too Many Requests.',
    },
    'edge-burst': {
      camera: { position: [0, 4.5, 7.5], target: [0, 0.3, 1.4] },
      highlight: ['windows', 'burst'],
      keyTerm: 'The burst at the edge',
      description:
        'Two flat windows lie side by side, teal then yellow. Five requests sit at the very end of the first and five at the very start of the second: ten close together, all allowed.',
    },
    'sliding-window': {
      camera: { position: [-0.5, 4.5, 7.5], target: [-0.5, 0.3, 1.6] },
      highlight: ['frame', 'members'],
      keyTerm: 'Sliding window',
      description:
        'A timeline of request blocks, oldest on the left. A teal frame covers the last 10 seconds: three violet requests inside it count, and two grey ones outside it are removed.',
    },
    'choose-a-limiter': {
      camera: { position: [0.5, 6, 10], target: [0.5, 0.6, 0] },
      highlight: ['counter', 'members'],
      keyTerm: 'Fixed or sliding',
      description:
        'The small counter on Redis and the timeline of requests side by side: one number per window, or one member per request.',
    },
  },
  hotspots: [],
});
