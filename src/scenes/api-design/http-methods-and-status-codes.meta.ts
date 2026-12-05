import { defineSceneMeta } from '../../lib/scene/types';

/**
 * API Design · HTTP Methods & Status Codes — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title: "A request travelling from the café's till to its API, and the answer coming back to a 2xx, 4xx or 5xx tray",
  fallback: {
    image: '/scenes/api-design-http-methods-and-status-codes.svg',
    alt: 'On the left, the café\'s till; on the right, the café\'s API. An arrow labelled "request: method and URL" goes from the till to the API, carrying five labelled method cards: GET (marked safe), PUT and DELETE (marked idempotent), POST and PATCH. An arrow labelled "answer: status code" comes back to three trays in front of the till. The green tray, labelled 2xx success, holds 200, 201 and 204. The orange tray, labelled 4xx client error, holds 400, 401, 403, 404, 409 and 422. The pink tray, labelled 5xx server error, holds 500.',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.5, 0.6] },
    description:
      "The café's till stands on the left and the café's API on the right. In front of the till are three empty trays: a teal one for 2xx answers, an orange one for 4xx and a pink one for 5xx.",
  },
  steps: {
    'every-answer-is-200': {
      camera: { position: [-1, 5, 8.5], target: [-1, 0.4, 1.4] },
      highlight: ['two-hundred'],
      keyTerm: '200 OK for everything',
      description:
        'Every answer comes back to the teal 2xx tray, even one carrying a pink "not found" note. Then an answer drops into the pink 5xx tray: the API crashed on an order for a lattee that isn\'t on the menu.',
    },
    'methods-say-what-to-do': {
      camera: { position: [0, 4.5, 7.5], target: [0, 0.6, 0] },
      highlight: ['methods'],
      keyTerm: 'Method',
      description:
        'Five requests line up on the way from the till to the API: GET, POST, PUT, PATCH and DELETE. Only GET sits under a glass cover, because it is safe: it changes nothing. GET, PUT and DELETE are idempotent: sending one twice has the same effect as once.',
    },
    'status-code-families': {
      camera: { position: [-1, 6, 7.5], target: [-1, 0, 2] },
      highlight: ['trays'],
      keyTerm: 'Status code families',
      description:
        'The three trays light up. The first digit of a status code picks the tray: 2xx means it worked, 4xx means the client must change its request, and 5xx means the server failed.',
    },
    'the-right-codes-for-success': {
      camera: { position: [0, 5, 9], target: [0, 0.4, 0.8] },
      highlight: ['answer'],
      keyTerm: '201 Created',
      description:
        'A request travels to the API and its answer lands in the teal 2xx tray: 201 Created for a new order, 200 OK for a change, 204 No Content for a cancelled one.',
    },
    'the-right-codes-for-failure': {
      camera: { position: [0, 5, 9], target: [0, 0.4, 0.8] },
      highlight: ['answer'],
      keyTerm: '4xx: change the request',
      description:
        "This time the answer lands in the orange 4xx tray: 404 for a missing order, 400 for a lattee, 409 for cancelling a collected order, 422 for an id that isn't a number. The pink 5xx tray stays empty.",
    },
  },
  hotspots: [],
});
