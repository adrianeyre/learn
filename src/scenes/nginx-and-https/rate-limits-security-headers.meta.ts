import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Nginx & HTTPS · Rate Limits & Security Headers — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture. Your laptop (left, slate) sends requests (white boxes) to Nginx (centre,
 * a teal platform). Beside Nginx, the orders zone (a violet tray) has six slots: one for the rate and five for the
 * burst. Requests that fit go on to the café's app (pink, right); the rest bounce back as red 429s. Answers going back
 * carry three thin security-header slabs (orange, yellow, violet) on top. A slate nameplate on Nginx shows the
 * version until server_tokens off makes it shorter. A big upload (orange) is stopped at Nginx's front with a 413,
 * while a small one goes through.
 */
export default defineSceneMeta({
  title:
    'Nginx protecting the Learn Café: a rate limit lets six orders requests through and turns the rest away with 429, security headers ride on every answer, the version is hidden, and a too-big upload is refused with 413',
  fallback: {
    image: '/scenes/nginx-and-https-rate-limits-security-headers.svg',
    alt: "On the left, your laptop sends ten requests for /api/orders in a burst. In the middle, Nginx on port 8443 counts them in the orders zone, one request a second plus a burst of 5: six go through to the café's app on the right, and four are turned back with 429 Too Many Requests. Every answer going back carries three security headers: Content-Security-Policy, X-Content-Type-Options: nosniff and Referrer-Policy. The Server header says nginx, not nginx/1.31.0, because of server_tokens off. Below, an 11 KB photo posted to /api/feedback is stopped at Nginx with 413 Request Entity Too Large, because client_max_body_size is 8k there, while the 310-byte logo goes through to the app.",
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.4, 0] },
    description:
      "Your laptop on the left, Nginx in the middle with the orders zone beside it, and two copies of the café's app on the right.",
  },
  steps: {
    'limit-req-zone': {
      camera: { position: [-1, 4.5, 6], target: [-1, 0.4, -1] },
      highlight: ['zone'],
      keyTerm: 'limit_req_zone',
      description:
        "Beside Nginx sits the violet orders zone. It keeps a count for each client's address: one request a second, and room for a burst of 5 more.",
    },
    'limit-req-burst': {
      camera: { position: [0, 6, 8], target: [0, 0.4, 0] },
      highlight: ['zone', 'refused'],
      keyTerm: '429 Too Many Requests',
      description:
        'Ten requests arrive at once. Six fill the zone and go on to the app; the other four bounce back to the laptop as red 429 answers and never reach the app.',
    },
    'security-headers': {
      camera: { position: [-3, 4.5, 6], target: [-3, 0.4, 0] },
      highlight: ['headers'],
      keyTerm: 'Security headers',
      description:
        'An answer goes back to the laptop with three thin slabs on top: Content-Security-Policy, X-Content-Type-Options and Referrer-Policy, added by Nginx to every answer.',
    },
    'add-header-gotcha': {
      camera: { position: [-3, 4.5, 6], target: [-3, 0.4, 0] },
      highlight: ['gotcha'],
      keyTerm: 'add_header inheritance',
      description:
        "An answer from a location with its own add_header carries just that one slab. The server's security headers have gone, without a warning.",
    },
    'server-tokens': {
      camera: { position: [-1, 4, 5], target: [-1, 0.6, 0] },
      highlight: ['nameplate'],
      keyTerm: 'server_tokens off',
      description:
        "Nginx's nameplate gets shorter: the Server header says nginx, not nginx/1.31.0, so the version is no longer handed out.",
    },
    'body-size': {
      camera: { position: [-1.5, 5, 7], target: [-1, 0.4, 1] },
      highlight: ['big-upload', 'small-upload'],
      keyTerm: 'client_max_body_size',
      description:
        'A big orange upload is stopped at the front of Nginx with 413, before the app sees it. The small logo upload goes straight through to the app.',
    },
  },
  hotspots: [
    {
      id: 'zone',
      label: 'The orders zone',
      explanation: 'limit_req_zone: one request a second for each client address, plus a burst of 5.',
      position: [-1, 0.6, -2],
    },
    {
      id: 'nginx',
      label: 'Nginx :8443',
      explanation: "Adds the security headers, hides its version and checks each request body's size.",
      position: [-1, 0.6, 0],
    },
    {
      id: 'cafe',
      label: 'The café app',
      explanation: 'Never sees a 429 or a 413: Nginx turns those requests away first.',
      position: [3.6, 1.4, 0.4],
    },
  ],
});
