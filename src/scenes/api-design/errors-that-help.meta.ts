import { defineSceneMeta } from '../../lib/scene/types';

/**
 * API Design · Errors That Help — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A failed order sent to the café’s API, answered first by a blank grey card and then by a Problem Details card that points at the field at fault',
  fallback: {
    image: '/scenes/api-design-errors-that-help.svg',
    alt: 'Three panels. First: a purple order card with three rows, customer, item and quantity, is sent to a grey server tower, which sends back a small grey card that only says "Bad request"; two more grey errors of different shapes lie beside it. Second: the server sends back a tall teal card with five labelled rows, type, title, status 422, detail and instance, plus an errors row; an orange pointer runs from the errors row to the item row on the order, which glows yellow and says "lattee", and the words #/lines/0/item_id are written underneath. Third: four teal cards of exactly the same shape stand in a row, labelled 404, 409, 422 and about:blank.',
  },
  initial: {
    camera: { position: [0, 4.5, 10], target: [0, 1.4, 0] },
    description:
      'On the left stands a purple order card with three rows: the customer, the item and the quantity. On the right stands a grey tower, the café’s API. The order is about to be sent.',
  },
  steps: {
    'errors-that-dont-help': {
      camera: { position: [0, 4.5, 10], target: [0, 1.2, 0] },
      highlight: ['blank-card', 'odd-shapes'],
      keyTerm: 'Unhelpful error',
      description:
        'The order goes to the API and comes back with a small, blank grey card: "Bad request". It doesn’t say what, where or why. Beside it lie two more errors from the same API, each a different shape.',
    },
    'who-reads-an-error': {
      camera: { position: [-1.5, 3.5, 8], target: [-1, 1, 1] },
      highlight: ['readers'],
      keyTerm: 'Client developer',
      description:
        'Three readers stand in front of the blank card: a client developer, their code, and the person at the till. None of them can tell what to fix, so they have to guess.',
    },
    'problem-details': {
      camera: { position: [0.5, 4, 8.5], target: [0.4, 1.6, 0] },
      highlight: ['problem-card'],
      keyTerm: 'Problem Details',
      description:
        'The blank card is replaced by a tall teal Problem Details card with five rows, one for each standard field: type, title, status, detail and instance. Every error the API sends now has this shape.',
    },
    'helpful-errors-in-the-cafe': {
      camera: { position: [-1, 4, 8.5], target: [-1, 1.6, 0] },
      highlight: ['pointer', 'item-row'],
      keyTerm: 'JSON Pointer',
      description:
        'An orange pointer reaches from the Problem Details card to the order’s item row, which glows: #/lines/0/item_id. The error says exactly which field is at fault, so the client knows what to fix.',
    },
    'writing-errors-that-help': {
      camera: { position: [0, 5, 10.5], target: [0.6, 1.2, 1.5] },
      highlight: ['card-row'],
      keyTerm: 'One shape',
      description:
        'Four teal cards stand in a row, exactly the same shape: an order that isn’t there, a status change that isn’t allowed, an order that can’t be made, and a URL that doesn’t exist. One shape for every error means one way to read them all.',
    },
  },
  hotspots: [
    {
      id: 'problem-card',
      label: 'Problem Details',
      explanation: 'A standard error shape (RFC 9457) with type, title, status, detail and instance.',
      position: [0.4, 2.4, 0],
    },
    {
      id: 'pointer',
      label: 'The field at fault',
      explanation: 'A JSON Pointer, such as #/lines/0/item_id, says exactly which part of the request is wrong.',
      position: [-1.5, 1.8, 0.3],
    },
  ],
});
