import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Nginx & HTTPS · Reverse-Proxying the Sample App — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture. Your laptop (left, slate) sends requests to Nginx (centre, teal). Behind
 * Nginx, the café's web pages (white slabs, back) and its app, cafe-1 (pink, front); cafe-2 (pale pink) waits for
 * Lesson 7. A request is a white box; four yellow tags on it are the forwarded headers; a violet piece is the /cafe/
 * prefix swapped away by the trailing slash; three orange blocks count the 3-second read timeout and a red box is
 * the 504.
 */
export default defineSceneMeta({
  title:
    "Nginx as a reverse proxy for the Learn Café: requests for /api/ pass through Nginx to the café's app with forwarded headers, a trailing slash in proxy_pass swaps /cafe/ for /, and a slow answer hits the timeout and becomes a 504",
  fallback: {
    image: '/scenes/nginx-and-https-reverse-proxying-the-sample-app.svg',
    alt: "On the left, your laptop sends requests to Nginx on port 8080. Nginx serves the café's pages from disk and passes /api/ and /cafe/ to the café's app, cafe-1 on port 8000. On the request to the app, four headers tell it who really asked: Host localhost, X-Real-IP and X-Forwarded-For with your address, and X-Forwarded-Proto http. Two proxy_pass lines show the trailing-slash rule: location /api/ with proxy_pass http://cafe-1:8000 keeps /api/menu as it is; location /cafe/ with proxy_pass http://cafe-1:8000/ turns /cafe/healthz into /healthz. A clock shows proxy_read_timeout 3s: a 5-second brew gets 504 Gateway Time-out after 3 seconds, while the app finishes anyway.",
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0.5, 0.4, 0] },
    description:
      "Your laptop stands on the left and Nginx in the middle. Behind Nginx are the café's web pages and its app, cafe-1, which you can only reach through Nginx.",
  },
  steps: {
    'proxy-pass': {
      camera: { position: [0.5, 6, 8.5], target: [0.8, 0.4, 0.4] },
      highlight: ['cafe1'],
      keyTerm: 'proxy_pass',
      description:
        "A request for /api/ goes past the web pages, along the lane to cafe-1. Nginx made this connection itself, so the app sees Nginx's address, not yours.",
    },
    'forwarded-headers': {
      camera: { position: [1.5, 4.5, 6], target: [1.8, 0.4, 0.8] },
      highlight: ['headers'],
      keyTerm: 'proxy_set_header',
      description:
        'Four yellow tags now ride on the request to cafe-1: Host, X-Real-IP, X-Forwarded-For and X-Forwarded-Proto, telling the app the name, address and scheme you used.',
    },
    'trailing-slash': {
      camera: { position: [1, 5.5, 7], target: [1.2, 0.4, 0.8] },
      highlight: ['prefix'],
      keyTerm: 'Trailing slash',
      description:
        'A request for /cafe/healthz reaches Nginx. The violet /cafe/ piece is left behind, because proxy_pass ends in a slash, and only /healthz travels on to cafe-1.',
    },
    timeouts: {
      camera: { position: [-1, 5.5, 7.5], target: [-0.5, 0.4, 0.5] },
      highlight: ['clock', 'timeout'],
      keyTerm: 'proxy_read_timeout',
      description:
        'cafe-1 is still brewing. Three orange blocks count the 3-second proxy_read_timeout; when it runs out, a red 504 goes back to your laptop, while the app keeps working.',
    },
  },
  hotspots: [
    {
      id: 'cafe1',
      label: 'cafe-1:8000',
      explanation: 'The café app, the upstream in proxy_pass http://cafe-1:8000. Only Nginx can reach it.',
      position: [3.6, 1.4, 1],
    },
    {
      id: 'headers',
      label: 'Forwarded headers',
      explanation: 'Host, X-Real-IP, X-Forwarded-For and X-Forwarded-Proto, set with proxy_set_header.',
      position: [1.8, 0.8, 1],
    },
  ],
});
