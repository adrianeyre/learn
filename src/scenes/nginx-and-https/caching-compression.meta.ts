import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Nginx & HTTPS · Caching & Compression — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and
 * the static fallback picture. Your laptop (left, slate) has a browser cache beside it (a white shelf) where the
 * latte picture (orange) is kept for 7 days. Nginx (centre, a teal platform) has its own cache (a violet shelf behind
 * it) where the menu (yellow) is kept. Behind Nginx stand two copies of the café's app (pink). The menu answer
 * travels back to the laptop full size, then squeezed small by gzip. Sam's basket (red) goes straight from the app to
 * the laptop and never lands on the cache shelf.
 */
export default defineSceneMeta({
  title:
    "Caching and compression at the Learn Café: the browser keeps pictures for 7 days, Nginx keeps the menu in its own cache and answers hits itself, gzip squeezes the menu, and Sam's basket is never cached",
  fallback: {
    image: '/scenes/nginx-and-https-caching-compression.svg',
    alt: "On the left, your laptop with its browser cache, holding the latte picture for 7 days because Nginx sent expires 7d: Cache-Control max-age=604800. In the middle, Nginx on port 8443 with its own cache, cafe_cache, holding a copy of the menu for 5 minutes, as the app's Cache-Control public, max-age=300 allows. The first request for the menu is a MISS and goes to the app; the next is a HIT, answered by Nginx alone. On the way out, gzip squeezes the 897-byte menu to 292 bytes. On the right, two copies of the café's app. Sam's basket, sent with no-store, goes past the cache and is never kept.",
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.4, 0] },
    description:
      "Your laptop and its browser cache on the left, Nginx and its own cache in the middle, and two copies of the café's app on the right.",
  },
  steps: {
    'expires-for-static-files': {
      camera: { position: [-4, 4.5, 6], target: [-4.5, 0.4, -0.5] },
      highlight: ['browser-cache', 'picture'],
      keyTerm: 'expires 7d',
      description:
        'Nginx sends the latte picture with Cache-Control max-age=604800. The orange picture lands in the browser cache beside your laptop and stays there for 7 days, so the next page needs no request for it.',
    },
    'proxy-cache': {
      camera: { position: [1, 5.5, 7], target: [1, 0.4, -0.6] },
      highlight: ['cache', 'cafe'],
      keyTerm: 'proxy_cache',
      description:
        "The first request for the menu is a MISS: Nginx asks the app, and keeps the yellow menu on its own cache shelf for 5 minutes, as the app's Cache-Control public, max-age=300 allows.",
    },
    'hits-and-misses': {
      camera: { position: [-1.5, 5, 7], target: [-1.5, 0.4, -0.5] },
      highlight: ['cache', 'answer'],
      keyTerm: 'X-Cache-Status: HIT',
      description:
        'The next request for the menu is a HIT. Nginx answers from its cache shelf, the app is never asked, and X-Cache-Status says HIT.',
    },
    gzip: {
      camera: { position: [-3, 4.5, 6], target: [-3, 0.4, 0] },
      highlight: ['answer'],
      keyTerm: 'gzip',
      description:
        'The client sent Accept-Encoding: gzip, so Nginx squeezes the menu on its way out. The yellow answer shrinks to about a third of its size, from 897 bytes to 292.',
    },
    'never-cache': {
      camera: { position: [0, 6, 8], target: [0, 0.4, -0.3] },
      highlight: ['basket', 'cache'],
      keyTerm: 'no-store',
      description:
        "Sam's red basket comes from the app with no-store and goes straight to the laptop. It never lands on the cache shelf, which still holds only the public menu.",
    },
  },
  hotspots: [
    {
      id: 'browser-cache',
      label: 'Browser cache',
      explanation: 'Keeps pictures and CSS for as long as expires 7d allows: 7 days.',
      position: [-5.5, 0.6, -1.5],
    },
    {
      id: 'cache',
      label: 'cafe_cache',
      explanation: "Nginx's own shared cache, made by proxy_cache_path and turned on for /api/menu with proxy_cache.",
      position: [-1, 0.8, -1.7],
    },
    {
      id: 'cafe',
      label: 'The café app',
      explanation: 'Two copies, cafe-1 and cafe-2. A HIT never reaches them.',
      position: [3.6, 1.4, 0.6],
    },
  ],
});
