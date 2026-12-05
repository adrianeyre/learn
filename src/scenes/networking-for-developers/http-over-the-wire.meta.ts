import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Networking for Developers · HTTP Over the Wire — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture. The toolbox is teal and the proxy violet, with the two orange menu services behind it.
 * A grey pipe is the TCP connection; yellow blocks are requests and pink blocks are responses.
 */
export default defineSceneMeta({
  title: 'HTTP requests and responses travelling over one connection between the toolbox and the café’s proxy',
  fallback: {
    image: '/scenes/networking-for-developers-http-over-the-wire.svg',
    alt: 'Three panels. First, "HTTP/1.1": a teal toolbox and a violet proxy are joined by a grey pipe, the TCP connection on port 80. A yellow request, GET /menu/, travels right, and a pink response, 200 OK, travels back; with keep-alive a second request follows on the same pipe. Second, "HTTP/2": the same pipe carries three small coloured blocks side by side, streams 1, 3 and 5, at the same time. Third, "HTTP/3": the pipe is replaced by a dashed line of separate pieces, QUIC over UDP, with each stream in its own lane.',
  },
  initial: {
    camera: { position: [0, 6.5, 10], target: [0, 0.6, 0] },
    description:
      'A teal box on the left is the toolbox. A violet box in the middle is the café’s proxy, with two orange menu services behind it on the right.',
  },
  steps: {
    'http-rides-on-tcp': {
      camera: { position: [-1.5, 6, 9], target: [-1.5, 0.6, 0] },
      highlight: ['connection'],
      keyTerm: 'TCP connection',
      description:
        'A grey pipe joins the toolbox to the proxy: the TCP connection on port 80. Everything HTTP says will travel through it.',
    },
    'curl-verbose': {
      camera: { position: [-1.5, 6, 9], target: [-1.5, 0.6, 0] },
      highlight: ['request', 'response'],
      keyTerm: 'curl -v',
      description:
        'A yellow request travels along the pipe to the proxy, and a pink response travels back. curl -v shows both: lines marked > were sent, lines marked < were received.',
    },
    'the-request': {
      camera: { position: [-2, 5, 7], target: [-2, 0.8, 0] },
      highlight: ['request'],
      keyTerm: 'Request',
      description:
        'Close up on the yellow request in the pipe: a request line, GET /menu/ HTTP/1.1, then headers such as Host, then a blank line.',
    },
    'the-response': {
      camera: { position: [0.5, 5.5, 8], target: [0.5, 0.8, 0] },
      highlight: ['response', 'menu-link'],
      keyTerm: 'Response',
      description:
        'The proxy fetched the menu from menu-1 along a thin line behind it. The pink response travels back to the toolbox: a status line, 200 OK, headers such as Content-Length, a blank line and the menu.',
    },
    'http-by-hand': {
      camera: { position: [-2, 5.5, 8], target: [-2, 0.6, 0] },
      highlight: ['toolbox', 'request'],
      keyTerm: 'nc',
      description:
        'The toolbox sends the yellow request itself, typed by hand and sent with nc. It is plain text, so anyone who could see the pipe could read it.',
    },
    'keep-alive': {
      camera: { position: [-1.5, 6, 9], target: [-1.5, 0.6, 0] },
      highlight: ['connection', 'second-request'],
      keyTerm: 'Keep-alive',
      description:
        'The pipe stays open after the first response. A second yellow request follows the first down the same pipe, one after the other, with no new connection.',
    },
    http2: {
      camera: { position: [-1.5, 6.5, 8], target: [-1.5, 0.6, 0] },
      highlight: ['streams'],
      keyTerm: 'HTTP/2 streams',
      description:
        'Now three small blocks, yellow, pink and teal, sit side by side in the one pipe: HTTP/2 streams 1, 3 and 5, travelling at the same time over a single connection.',
    },
    http3: {
      camera: { position: [-1.5, 6.5, 8], target: [-1.5, 0.6, 0] },
      highlight: ['quic', 'streams'],
      keyTerm: 'HTTP/3 and QUIC',
      description:
        'The solid pipe breaks into a dashed line of separate pieces: QUIC over UDP. The three streams travel in their own lanes, so if one piece is lost, only its own stream waits.',
    },
  },
  hotspots: [],
});
