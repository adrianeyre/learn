import { defineSceneMeta } from '../../lib/scene/types';

/**
 * API Design · Request & Response Shapes — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title:
    'An order as a JSON envelope, with fields slotting into place, internal fields kept back and a mismatched field rejected',
  fallback: {
    image: '/scenes/api-design-request-and-response-shapes.svg',
    alt: 'Three panels. First, "Before": blocks of different sizes lie jumbled, labelled orderTotal 5.800000000000001, customer, created 02/03/2026 and cost_price. Second, "After": a tray labelled items holds a row of tidy, equal blocks labelled id, customer_id, lines, total {amount "5.80", currency "GBP"}, status and placed_at 2026-03-02T08:15:00Z. Behind a glass wall labelled response model, blocks labelled cost_pence and till stay inside the server. Third, "Doesn\'t fit": an incoming block labelled customer bounces off the tray\'s edge, with a 422 label beside it.',
  },
  initial: {
    camera: { position: [0, 6, 9], target: [0, 0.3, 0] },
    description:
      "An order's fields lie on the floor as blocks. The café's server is on the right, and an empty space in front waits for the order's shape.",
  },
  steps: {
    'shapes-that-dont-match': {
      camera: { position: [0, 5.5, 8], target: [0, 0.3, 0.5] },
      highlight: ['fields'],
      keyTerm: 'Inconsistent shapes',
      description:
        'The fields are a jumble: blocks of different sizes and colours, some tall, some flat, at odd angles. One is a pink cost price that should never have left the server.',
    },
    'naming-and-envelopes': {
      camera: { position: [0, 5, 7.5], target: [0, 0.3, 0.5] },
      highlight: ['envelope'],
      keyTerm: 'Envelope',
      description:
        'A tray, the envelope, slides into place, and the fields line up inside it in a neat row, every one the same size: one naming style for all of them. There is room left at the end of the tray for fields added later.',
    },
    'money-and-dates': {
      camera: { position: [-0.5, 4, 5.5], target: [-0.5, 0.3, 0.5] },
      highlight: ['money', 'date'],
      keyTerm: 'Money and ISO 8601',
      description:
        'Two fields light up: the total, a gold block joined to a small block for its currency, and the date, a violet block written biggest part first and in UTC.',
    },
    'models-and-response-models': {
      camera: { position: [1.5, 5, 7.5], target: [1.5, 0.5, 0] },
      highlight: ['wall'],
      keyTerm: 'Response model',
      description:
        'A glass wall, the response model, stands between the server and the envelope. The pink cost price and the grey till block stay behind it, inside the server. Only the fields the model lists reach the tray.',
    },
    'requests-that-dont-fit': {
      camera: { position: [-1.5, 5, 8], target: [-1.5, 0.3, 0.5] },
      highlight: ['reject'],
      keyTerm: '422 Unprocessable Content',
      description:
        "A request's field arrives from the left with the wrong shape, the old customer field, and bounces off the edge of the tray onto the floor: 422. The fields that fit stay in place.",
    },
  },
  hotspots: [],
});
