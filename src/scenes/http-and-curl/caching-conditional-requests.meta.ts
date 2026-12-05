import { defineSceneMeta } from '../../lib/scene/types';

/**
 * HTTP & curl · Caching & Conditional Requests — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture. A laptop with its own browser cache (left), a shared cache in the middle
 * and the café's API (right). Copies of the menu, an order and a basket show which may be kept where; a thin ETag
 * strip sits on each kept copy, and a flat 304 answer comes back with no body.
 */
export default defineSceneMeta({
  title: "Copies of the café's answers kept in a browser cache and a shared cache, checked with ETags and 304 answers",
  fallback: {
    image: '/scenes/http-and-curl-caching-conditional-requests.svg',
    alt: 'On the left, a laptop with a small shelf beside it labelled browser cache (private). In the middle, a larger shelf labelled shared cache (proxy or CDN). On the right, the café\'s API. The menu, a violet box marked Cache-Control: public, max-age=300, sits on both shelves with an ETag tag "682f40b3…" and a freshness bar. An orange order marked no-cache sits only with a tag and a note: check every time. A pink basket marked no-store sits only at the API and never on a shelf. Underneath, a conditional request travels from the browser cache to the API carrying If-None-Match: "f250cb19…", and a flat answer comes back reading 304 Not Modified, no body. The shared cache holds three menu copies side by side, JSON, text and CSV, labelled Vary: Accept.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.4, 0.4] },
    description:
      "A laptop with its own small cache stands on the left, a shared cache in the middle, and the café's API on the right.",
  },
  steps: {
    'why-caches': {
      camera: { position: [0, 6, 9], target: [-1, 0.5, 0] },
      highlight: ['browser-cache', 'shared-cache'],
      keyTerm: 'Cache',
      description:
        "A violet copy of the menu sits in the browser's cache and in the shared cache, so most requests for it never need to reach the café.",
    },
    'cache-control': {
      camera: { position: [1, 6, 9], target: [1, 0.4, 0.6] },
      highlight: ['menu', 'order', 'basket'],
      keyTerm: 'Cache-Control',
      description:
        'Three answers, three rules: the violet menu may be kept anywhere for 5 minutes, the orange order may be kept but must be checked, and the pink basket stays at the API and is never kept.',
    },
    'expires-and-age': {
      camera: { position: [-2, 4.5, 6.5], target: [-2.5, 0.6, 0] },
      highlight: ['freshness'],
      keyTerm: 'Fresh and stale',
      description:
        'A yellow freshness bar above the menu copy in the browser cache shrinks as the copy ages. When it runs out, after max-age seconds, the copy is stale.',
    },
    validators: {
      camera: { position: [-2, 4.5, 6.5], target: [-2.5, 0.6, 0] },
      highlight: ['etag'],
      keyTerm: 'ETag',
      description:
        'A thin teal tag on top of each kept copy lights up: its ETag, the fingerprint of that exact version of the body.',
    },
    'conditional-requests': {
      camera: { position: [0, 5, 8], target: [0.5, 0.3, 1.6] },
      highlight: ['not-modified'],
      keyTerm: '304 Not Modified',
      description:
        'A small request carrying only the ETag travels to the API, and a flat answer with no body comes back: 304 Not Modified. The menu copy stays where it is and its freshness bar fills up again.',
    },
    'no-cache-no-store': {
      camera: { position: [1, 6, 9], target: [1, 0.4, 0.6] },
      highlight: ['order', 'basket'],
      keyTerm: 'no-cache and no-store',
      description:
        'The orange order sits in the browser cache with its tag, but with no freshness bar: it is checked every time. The pink basket never leaves the API.',
    },
    'browser-and-shared-caches': {
      camera: { position: [0, 5.5, 8], target: [0, 0.6, 0] },
      highlight: ['shared-cache', 'browser-cache'],
      keyTerm: 'Private and shared caches',
      description:
        "The shared cache in the middle holds three menu copies side by side, JSON, text and CSV, one for each Accept, because of Vary. The browser's small cache serves only its own user.",
    },
  },
  hotspots: [
    {
      id: 'browser-cache',
      label: 'Browser cache',
      explanation: 'Private: serves one person, so it may keep private answers.',
      position: [-3, 1.2, 1.2],
    },
    {
      id: 'shared-cache',
      label: 'Shared cache',
      explanation: 'A proxy or CDN that hands the same copy to many people. Never for personal answers.',
      position: [0.5, 1.6, -0.6],
    },
    {
      id: 'not-modified',
      label: '304 Not Modified',
      explanation: 'The answer to a conditional request when nothing changed: headers only, no body.',
      position: [0.5, 0.6, 1.6],
    },
  ],
});
