import { defineSceneMeta } from '../../lib/scene/types';

/**
 * API Design · Versioning & Breaking Changes — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title: "Old and new delivery apps calling v1 and v2 side by side while the café's API changes",
  fallback: {
    image: '/scenes/api-design-versioning-and-breaking-changes.svg',
    alt: 'Three panels. First, "One shape": a pink old app and an orange new app both call one door into the teal café API, and both get an order card with a customer_id. Second, "v1 and v2": the API now has two doors; the old app calls the door marked v1 and still gets customer_id, the new app calls the door marked v2 and gets the customer\'s id and name, and both doors lead to the same orders. Third, "Sunset": the v1 door has a setting-sun sign saying 30 June 2027 and an arrow pointing to v2, and the old app is moving across to the v2 door.',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.6, 0] },
    description:
      "Two delivery apps on the left, an old pink one and a new orange one, face the café's teal API building on the right. The building has one door, and an order card sits on its counter.",
  },
  steps: {
    'a-promise-to-every-client': {
      camera: { position: [0, 5, 8.5], target: [0.5, 0.6, 0] },
      highlight: ['door', 'card'],
      keyTerm: 'Contract',
      description:
        "Both apps call through the same door and get the same order card, with a small customer_id tab. Every client reads that tab by name: it's a promise the API has made.",
    },
    'breaking-and-non-breaking': {
      camera: { position: [-1.5, 4.5, 7.5], target: [-1, 0.6, 0] },
      highlight: ['old-app', 'card'],
      keyTerm: 'Breaking change',
      description:
        "The card's customer_id tab is swapped for a bigger customer block. The new app is happy, but the old app sinks: it looked for customer_id and found nothing.",
    },
    'three-ways-to-version': {
      camera: { position: [2.5, 5, 7], target: [2.5, 1, 0] },
      highlight: ['signs'],
      keyTerm: 'URL versioning',
      description:
        'Three signposts stand by the building: the version in the URL, in a header, or in the media type. The URL signpost rises tallest: it is the one the café chooses, because everyone can see it.',
    },
    'v1-and-v2-side-by-side': {
      camera: { position: [0, 6.5, 9], target: [0.8, 0.6, 0] },
      highlight: ['door-v1', 'door-v2'],
      keyTerm: '/v1 and /v2',
      description:
        'The building now has two doors, v1 and v2. The old app calls v1 and gets its customer_id tab again; the new app calls v2 and gets the customer block. Behind both doors is the same counter of orders.',
    },
    'deprecate-with-a-sunset-date': {
      camera: { position: [1, 5.5, 8.5], target: [1, 1, 0] },
      highlight: ['sunset', 'old-app'],
      keyTerm: 'Sunset',
      description:
        'A setting sun appears over the v1 door, with its sunset date, 30 June 2027. The old app starts moving across towards the v2 door before the sun goes down.',
    },
  },
  hotspots: [],
});
