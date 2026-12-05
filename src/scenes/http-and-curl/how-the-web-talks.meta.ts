import { defineSceneMeta } from '../../lib/scene/types';

/**
 * HTTP & curl · How the Web Talks — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title: 'A client and the café’s server trading one request for one response, with a URL split into its parts',
  fallback: {
    image: '/scenes/http-and-curl-how-the-web-talks.svg',
    alt: 'On the left, a purple block is the client: curl on your laptop. On the right, an orange block inside a see-through blue Docker box is the café’s server. A yellow request travels from the client to the server along the top, and a teal response travels back along the bottom. In front, a URL is split into six coloured pieces: scheme, host, port, path, query and fragment, with the fragment kept on the client’s side. Below, three separate requests each carry a small pink ticket, the session id.',
  },
  initial: {
    camera: { position: [0, 4, 10], target: [0, 1, 0] },
    description:
      'A purple block on the left, the client, faces an orange block on the right, the café’s server, across the floor.',
  },
  steps: {
    'clients-and-servers': {
      camera: { position: [0, 4, 10], target: [0, 1, 0] },
      highlight: ['client', 'server'],
      keyTerm: 'Client and server',
      description:
        'The purple block on the left is the client: curl, or a browser. The orange block on the right is the server: the café’s API. They glow one after the other. The client asks; the server answers.',
    },
    'start-the-cafe': {
      camera: { position: [3, 4, 9], target: [2.5, 1, 0] },
      highlight: ['docker'],
      keyTerm: 'The café in Docker',
      description:
        'A see-through blue box appears around the server: Docker, running the café on your own computer. Its door on the front is port 8000.',
    },
    'request-and-response': {
      camera: { position: [0, 4, 9], target: [0, 1, 0] },
      highlight: ['request', 'response'],
      keyTerm: 'Request and response',
      description:
        'A yellow block, the request, travels from the client to the server along the top. Then a teal block, the response, travels back along the bottom. One request, one response: a round trip.',
    },
    'parts-of-a-url': {
      camera: { position: [0, 3, 7.5], target: [0, 0.4, 2] },
      highlight: ['url'],
      keyTerm: 'Parts of a URL',
      description:
        'In front of the client and server, a URL lies in six coloured pieces from left to right: scheme, host, port, path, query and fragment. They glow together.',
    },
    'exploring-urls': {
      camera: { position: [-1, 3, 7.5], target: [0, 0.4, 2] },
      highlight: ['fragment', 'url'],
      keyTerm: 'Change one part',
      description:
        'The first five pieces of the URL slide over to the server’s side: they are what the client uses and sends. The last piece, the fragment, stays behind on the client’s side, because it is never sent.',
    },
    'http-is-stateless': {
      camera: { position: [0, 4.5, 9.5], target: [0, 1, 1] },
      highlight: ['requests'],
      keyTerm: 'Stateless',
      description:
        'Three separate yellow requests stand in a row between the client and the server, with gaps between them. Nothing joins them: the server treats each one on its own.',
    },
    'remembering-you': {
      camera: { position: [0, 4.5, 9.5], target: [0, 1, 1] },
      highlight: ['ticket'],
      keyTerm: 'Session id',
      description:
        'Each of the three requests now carries a small pink ticket on top: the session id. The server still forgets between requests, but every request reminds it who sent it.',
    },
  },
  hotspots: [
    {
      id: 'client',
      label: 'Client',
      explanation: 'The program that asks: curl in your terminal, a browser or an app. It always speaks first.',
      position: [-3.2, 1.3, 0],
    },
    {
      id: 'server',
      label: 'Server',
      explanation:
        'The café’s API at http://localhost:8000/api/. It waits for requests and sends one response to each.',
      position: [3.2, 1.9, 0],
    },
    {
      id: 'url',
      label: 'URL',
      explanation:
        'http://localhost:8000/api/orders?status=ready#latest — scheme, host, port, path, query and fragment.',
      position: [0, 0.4, 2.2],
    },
  ],
});
