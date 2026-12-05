import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Secure Coding · Never Trust Input — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    'Requests arriving at a validation gate in front of the café’s API, where well-formed orders pass and malformed ones bounce back',
  fallback: {
    image: '/scenes/secure-coding-never-trust-input.svg',
    alt: 'Two panels. First, "No gate": parcels labelled body, query, headers and file all arrive at the café’s API from the left, and a flat parcel marked "-10 lattes" has got inside; the till sign beside the API says "-£32.00". Second, "Validation gate": a gate stands across every lane in front of the API, with a slot the shape of a good order. A parcel marked "2 lattes" has passed through and the till says "£6.40", while the "-10 lattes" parcel and one marked "price: 0.00" have bounced back to the left with a "422" tag. A small test robot stands beside the gate.',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.5, 0] },
    description:
      'On the right is the café’s API, a purple block, with a till sign beside it. Four lanes run in from the left, where requests come from. There is no gate yet.',
  },
  steps: {
    'all-input-is-untrusted': {
      camera: { position: [-3, 6, 9], target: [-2, 0.5, 0] },
      highlight: ['body', 'query', 'headers', 'file'],
      keyTerm: 'Untrusted input',
      description:
        'A parcel rolls down each of the four lanes towards the API: the body, the query string, the headers and an uploaded file. Whoever sent them could have put anything inside.',
    },
    'exploit-the-quantity': {
      camera: { position: [2, 5, 8], target: [2.5, 0.6, 0] },
      highlight: ['bad-order', 'till'],
      keyTerm: 'Exploit',
      description:
        'A flat, oddly shaped parcel, the order for minus ten lattes, slides straight into the API: nothing stops it. The till sign beside the API turns pink and drops low on its post: a negative total.',
    },
    'allow-lists-and-deny-lists': {
      camera: { position: [-1, 5, 8], target: [0, 0.8, 0] },
      highlight: ['gate'],
      keyTerm: 'Allow-list',
      description:
        'An orange gate rises across the lanes in front of the API, with a single slot cut to the exact shape of a good order. Anything that isn’t that shape can’t fit, whatever it is.',
    },
    'validation-and-sanitisation': {
      camera: { position: [-3, 5, 8], target: [-1, 0.5, 0] },
      highlight: ['bad-order', 'gate'],
      keyTerm: 'Validation',
      description:
        'The minus ten parcel comes back out of the API, reaches the gate and is stopped there. It isn’t trimmed or squashed to fit: it’s simply refused, unchanged.',
    },
    'test-then-fix': {
      camera: { position: [-1, 4, 7], target: [-0.5, 0.5, 1.5] },
      highlight: ['robot'],
      keyTerm: 'Red, then green',
      description:
        'A small yellow test robot stands beside the gate, pushing bad parcels at it one after another to prove each one is stopped. The till sign turns green again.',
    },
    'replay-the-attack': {
      camera: { position: [0, 6, 10], target: [0, 0.5, 0] },
      highlight: ['good-order', 'bad-order', 'extra-field'],
      keyTerm: '422',
      description:
        'A well-formed parcel, two lattes, passes through the slot into the API. The minus ten parcel and a parcel with an extra price field bounce back to the left, each carrying a tag: 422.',
    },
    'check-every-door': {
      camera: { position: [-2, 8, 10], target: [0, 0.5, 0] },
      highlight: ['gate', 'gate-wide'],
      keyTerm: 'At the edge',
      description:
        'The gate stretches to cover every lane, not just one, so every request goes through the same checks before it reaches any part of the API.',
    },
  },
  hotspots: [],
});
