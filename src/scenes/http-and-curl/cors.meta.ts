import { defineSceneMeta } from '../../lib/scene/types';

/**
 * HTTP & curl · CORS — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and the static fallback
 * picture. A browser (left) holds two pages on two lanes: the café's website (port 3000, teal) and Priya's new
 * ordering page (port 5173, orange). A gate in the browser is the same-origin policy. The café's API (right) sends
 * answers back; an answer with a yellow Access-Control-Allow-Origin stamp opens the gate, one without is held there.
 */
export default defineSceneMeta({
  title:
    "A browser with two pages on different origins, the same-origin policy as a gate, and the café's API answering with or without CORS headers",
  fallback: {
    image: '/scenes/http-and-curl-cors.svg',
    alt: "On the left, a browser holding two pages: the café's website at http://localhost:3000 and Priya's ordering page at http://localhost:5173. On the right, the café's API at http://localhost:8000. Each page has its own lane to the API, with a gate inside the browser labelled same-origin policy. On the website's lane, a small OPTIONS preflight goes first and comes back with Access-Control-Allow-Origin: http://localhost:3000, so the gate opens and the answer reaches the page. On Priya's lane, the answer comes back with no Access-Control-Allow-Origin header and is stopped at the gate. Underneath, the fix: CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173. A note reads: curl ignores CORS; only browsers enforce it.",
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.4, 0] },
    description:
      "A browser stands on the left with two pages in it, and the café's API stands on the right. Each page has its own lane to the API.",
  },
  steps: {
    origins: {
      camera: { position: [-1, 5, 8], target: [-1, 0.6, 0] },
      highlight: ['website', 'priya', 'api'],
      keyTerm: 'Origin',
      description:
        "Three origins light up: the café's website on port 3000 (teal), Priya's page on port 5173 (orange) and the API on port 8000 (violet). Same laptop, but three different origins.",
    },
    'same-origin-policy': {
      camera: { position: [-2.5, 4.5, 6.5], target: [-2.5, 0.5, 0] },
      highlight: ['gates'],
      keyTerm: 'Same-origin policy',
      description:
        'A gate rises across both lanes inside the browser: the same-origin policy. Answers from the API arrive on both lanes and wait at the gates, because neither page shares the API’s origin.',
    },
    'cors-headers': {
      camera: { position: [-2, 4.5, 7], target: [-2, 0.5, 0] },
      highlight: ['stamp'],
      keyTerm: 'Access-Control-Allow-Origin',
      description:
        "The website's answer carries a yellow stamp, Access-Control-Allow-Origin: http://localhost:3000, so its gate opens and the answer reaches the page. Priya's answer has no stamp and stays at the gate.",
    },
    'simple-or-preflight': {
      camera: { position: [0, 5, 7.5], target: [0, 0.5, -0.7] },
      highlight: ['preflight'],
      keyTerm: 'Preflighted request',
      description:
        "On the website's lane, an order with a JSON body waits inside the browser while a small white box, the preflight, goes ahead to the API to ask first.",
    },
    preflight: {
      camera: { position: [0, 5, 7.5], target: [0, 0.5, 0] },
      highlight: ['preflight', 'stamp'],
      keyTerm: 'Preflight (OPTIONS)',
      description:
        "The website's preflight comes back stamped, and the real order follows it to the API. Priya's preflight comes back with no stamp, so her real request is never sent.",
    },
    credentials: {
      camera: { position: [-2, 4.5, 6.5], target: [-2, 0.5, -0.7] },
      highlight: ['cookie', 'stamp'],
      keyTerm: 'Credentials',
      description:
        "A pink cookie rides along with the website's request. Its answer's stamp names the exact origin and allows credentials, so the gate still opens. A * stamp would not.",
    },
    'fix-blocked-request': {
      camera: { position: [0, 6, 9], target: [0, 0.4, 0] },
      highlight: ['priya-answer', 'api'],
      keyTerm: 'CORS_ALLOWED_ORIGINS',
      description:
        "The API now trusts http://localhost:5173 too. Priya's answer comes back stamped with her origin, her gate opens, and her ordering page gets its answer. Both lanes are open.",
    },
  },
  hotspots: [
    {
      id: 'gates',
      label: 'Same-origin policy',
      explanation:
        'The browser only lets a page read answers from its own origin, unless the answer carries Access-Control-Allow-Origin naming the page.',
      position: [-2.6, 1.2, 0],
    },
    {
      id: 'preflight',
      label: 'Preflight',
      explanation:
        'An OPTIONS request with Access-Control-Request-Method, sent before any request that is not simple, such as a JSON POST or a PATCH.',
      position: [0.5, 0.6, -0.7],
    },
    {
      id: 'api',
      label: "The café's API",
      explanation:
        'It decides which origins to trust, from CORS_ALLOWED_ORIGINS, and adds the Access-Control-* headers to its answers.',
      position: [4.5, 2.3, 0],
    },
  ],
});
