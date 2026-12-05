import { defineSceneMeta } from '../../lib/scene/types';

/**
 * HTTP & curl · Methods & Status Codes — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and
 * the static fallback picture. A laptop running curl sends request tokens to the café's API; answers land in five
 * trays, one per status code family; an old-address signpost sends redirects on to the API.
 */
export default defineSceneMeta({
  title:
    "Requests travelling from a laptop to the café's API, answers landing in five status code trays, and a redirect from an old address",
  fallback: {
    image: '/scenes/http-and-curl-methods-status-codes.svg',
    alt: "On the left, a laptop running curl; on the right, the café's API. An arrow from the laptop to the API carries seven method cards. GET, HEAD and OPTIONS sit under a dashed glass cover marked safe. PUT and DELETE are marked idempotent. POST and PATCH are marked neither. Between them, a signpost labelled old address /api/coffee-menu sends a 3xx answer with a Location header back to the laptop, and a second arrow goes on to the API. A small grid by the signpost reads: permanent, 301 and 308; temporary, 302 and 307; only 307 and 308 keep the method and body. Along the bottom, five trays hold the answers: 1xx information, 2xx success (200, 201, 204), 3xx redirection (301, 302, 307, 308), 4xx client error (400, 404, 405, 409, 415, 422) and 5xx server error (500, 503).",
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.4, 0.8] },
    description:
      "A laptop running curl stands on the left and the café's API on the right, joined by a path. Five empty trays lie along the front, one for each status code family.",
  },
  steps: {
    'method-on-the-wire': {
      camera: { position: [-2, 4.5, 7.5], target: [-2, 0.4, 0] },
      highlight: ['request', 'method'],
      keyTerm: 'Request line',
      description:
        'A request token waits at the laptop. A coloured cap on its front is the method, the first word of the request line, which tells the café what to do.',
    },
    'reading-methods': {
      camera: { position: [0, 5, 8.5], target: [0, 0.4, 0] },
      highlight: ['safe-methods'],
      keyTerm: 'GET, HEAD, OPTIONS',
      description:
        'Three teal tokens travel along the path: GET, HEAD and OPTIONS. They only ask. HEAD comes back with headers but no body.',
    },
    'changing-methods': {
      camera: { position: [0, 5, 8.5], target: [0, 0.4, 0] },
      highlight: ['changing-methods'],
      keyTerm: 'POST, PUT, PATCH, DELETE',
      description:
        'Four tokens join them: POST, PUT, PATCH and DELETE. The first three carry a white body slab on top, the data to save. DELETE carries none.',
    },
    'safe-and-idempotent': {
      camera: { position: [0, 5.5, 8], target: [0, 0.4, 0] },
      highlight: ['glass', 'idempotent'],
      keyTerm: 'Safe and idempotent',
      description:
        'A glass cover drops over GET, HEAD and OPTIONS: they are safe. A teal mat slides under them and under PUT and DELETE: those are idempotent, the same sent once or twice. POST and PATCH stand off the mat.',
    },
    'status-code-families': {
      camera: { position: [0, 6.5, 8], target: [0, 0, 2.4] },
      highlight: ['trays', 'answer'],
      keyTerm: 'Status code families',
      description:
        'The five trays light up: 1xx information, 2xx success, 3xx redirection, 4xx client error and 5xx server error. An answer drops into the orange 4xx tray: change your request.',
    },
    'following-redirects': {
      camera: { position: [0.5, 5, 8], target: [0.5, 0.6, -0.8] },
      highlight: ['signpost', 'redirect'],
      keyTerm: 'Location',
      description:
        "A signpost appears on the path: the menu's old address. The request stops there and a yellow 3xx answer with a Location header comes back. With -L, a second request goes on to the café's API.",
    },
    'four-redirects': {
      camera: { position: [1, 5.5, 7], target: [1, 0.6, -1] },
      highlight: ['grid'],
      keyTerm: '301, 302, 307, 308',
      description:
        'Beside the signpost, four blocks stand in a grid. The back row is permanent, 301 and 308; the front row temporary, 302 and 307. The right-hand pair, 307 and 308, glow: they keep the method and body.',
    },
  },
  hotspots: [
    {
      id: 'laptop',
      label: 'curl',
      explanation:
        'curl picks the method from your options: GET by default, POST with -d or --json, HEAD with -I, or any word with -X.',
      position: [-4.5, 1.4, 0],
    },
    {
      id: 'trays',
      label: 'Status code trays',
      explanation:
        'The first digit of a status code is its family. 4xx means change your request; 5xx means the server failed.',
      position: [0, 0.6, 2.6],
    },
    {
      id: 'signpost',
      label: 'Old address',
      explanation:
        'A 3xx answer gives a new address in Location. curl only follows it with -L, and only 307 and 308 promise to keep a POST a POST.',
      position: [1.2, 1.6, -1.6],
    },
  ],
});
