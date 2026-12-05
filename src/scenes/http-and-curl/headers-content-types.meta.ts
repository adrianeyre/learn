import { defineSceneMeta } from '../../lib/scene/types';

/**
 * HTTP & curl · Headers & Content Types — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and
 * the static fallback picture. A request and an answer are parcels with a stack of label strips (headers) on top;
 * the café's API answers the same menu as three differently coloured bodies by Accept.
 */
export default defineSceneMeta({
  title:
    "A request and an answer as parcels with header labels, and the café's menu coming back as JSON, plain text or CSV",
  fallback: {
    image: '/scenes/http-and-curl-headers-content-types.svg',
    alt: "On the left, a laptop running curl; on the right, the café's API. A request parcel travels from the laptop to the API with a stack of header labels on top: Host, User-Agent, Accept and Content-Type, and a body underneath. An answer parcel comes back with its own labels: Content-Type, Content-Length, Vary: Accept and ETag. In front, three menu bodies sit side by side, each labelled with what was asked for and what came back: Accept: application/json gets JSON in a violet box, Accept: text/plain gets plain text with charset=utf-8 in a teal box, and Accept: text/csv gets CSV with charset=utf-8 in a yellow box. A fourth request, Accept: application/xml, gets a 406 Not Acceptable. A note at the bottom reads: Café is 4 letters but 5 bytes in UTF-8.",
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.4, 0.6] },
    description:
      "A laptop running curl stands on the left and the café's API on the right, joined by a path. A parcel, the request, waits by the laptop.",
  },
  steps: {
    'what-headers-are': {
      camera: { position: [-1.5, 4.5, 7], target: [-1.5, 0.6, 0] },
      highlight: ['request-labels', 'request-body'],
      keyTerm: 'Headers',
      description:
        'The request parcel has a stack of thin label strips on top, its headers, and a box underneath, its body. The labels describe the parcel without opening it.',
    },
    'request-headers': {
      camera: { position: [-1.5, 4.5, 7], target: [-1.5, 0.6, 0] },
      highlight: ['request-labels'],
      keyTerm: 'Request headers',
      description:
        "The request's labels light up: Host, User-Agent and Accept, which curl adds for you. One more label slides on top: a header added with -H.",
    },
    'response-headers': {
      camera: { position: [1.5, 4.5, 7], target: [1.5, 0.6, 0] },
      highlight: ['answer-labels'],
      keyTerm: 'Response headers',
      description:
        "An answer parcel travels back from the café's API with its own, taller stack of labels: Content-Type, Content-Length, Cache-Control, ETag and Vary among them.",
    },
    'content-type': {
      camera: { position: [-1, 4.5, 7], target: [-1, 0.6, 0] },
      highlight: ['content-type-label', 'request-body'],
      keyTerm: 'Content-Type',
      description:
        'The request now carries a body, and a violet label on top says what it is: Content-Type: application/json. A parcel with the wrong label, a form, is turned back with 415.',
    },
    accept: {
      camera: { position: [-1, 4.5, 7], target: [-1, 0.6, 0] },
      highlight: ['accept-label'],
      keyTerm: 'Accept',
      description:
        "A yellow label on the request says what kind of answer the laptop would like back: Accept. It describes the answer's body, not the request's.",
    },
    'content-negotiation': {
      camera: { position: [1, 6, 8], target: [1, 0.3, 1.8] },
      highlight: ['menus'],
      keyTerm: 'Content negotiation',
      description:
        'Three menu bodies come back from the same address in front of the API: a violet JSON box, a teal plain-text box and a yellow CSV box, one for each Accept. A grey box for XML stays empty: 406 Not Acceptable.',
    },
    'character-encodings': {
      camera: { position: [0, 5, 7.5], target: [0, 0.4, 1.8] },
      highlight: ['bytes'],
      keyTerm: 'charset=utf-8',
      description:
        'The teal plain-text box opens into a row of small byte blocks. Most letters are one block, but é and £ are two blocks each, so Content-Length counts more bytes than letters.',
    },
  },
  hotspots: [
    {
      id: 'request-labels',
      label: 'Request headers',
      explanation:
        'curl sends Host, User-Agent and Accept by itself. -H adds or replaces a header, and --json adds Content-Type and Accept.',
      position: [-2.6, 1.3, 0],
    },
    {
      id: 'answer-labels',
      label: 'Response headers',
      explanation:
        'Content-Type says what the body is, Content-Length how many bytes, and Vary: Accept that the answer depends on Accept.',
      position: [2.6, 1.5, 0],
    },
    {
      id: 'menus',
      label: 'One menu, three formats',
      explanation:
        'The café sends /api/menu as JSON, plain text or CSV, whichever the Accept header likes best, or 406 if it can make none of them.',
      position: [1, 0.9, 2.2],
    },
  ],
});
