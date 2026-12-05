import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Software Architecture Styles · Evolving an Architecture — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    "A strangler fig growing around the café's monolith, while a new Stock service takes over the GET /stock route",
  fallback: {
    image: '/scenes/software-architecture-styles-evolving-an-architecture.svg',
    alt: 'Three panels. First, labelled Shadow: a tall monolith block with an orange Ordering part on top and a yellow Supplies part below. Three route tiles sit on its front: GET /menu and POST /orders on Ordering, GET /stock on Supplies. A violet router block stands in front. Beside the monolith, a see-through teal Stock block is joined to it by a pink order-placed event line, and short green vines start to climb the monolith. Second, labelled Route: the GET /stock tile has moved from the monolith onto the Stock block, which is now solid, and the vines have climbed halfway. Third, labelled Remove: the yellow Supplies part has faded away, and the vines reach the top of the monolith.',
  },
  initial: {
    camera: { position: [0.5, 3.4, 10], target: [0.5, 1.4, 0] },
    description:
      "The café's monolith stands on the floor: an orange Ordering part on top of a yellow Supplies part, with small tiles on its front for its routes. A violet block in front of it is the router, the café's front door.",
  },
  steps: {
    'big-bang-rewrites': {
      camera: { position: [2, 3.6, 11], target: [1.5, 1.4, -0.5] },
      highlight: ['rewrite'],
      keyTerm: 'Big-bang rewrite',
      description:
        'Far behind the monolith, a grey see-through block stands alone: a whole new app, being rewritten on the side. Nothing joins it to the router, so nobody uses it until the day everything switches over at once.',
    },
    'the-strangler-fig': {
      camera: { position: [-1, 3, 8.5], target: [-1, 1.2, 0] },
      highlight: ['vine'],
      keyTerm: 'Strangler fig',
      description:
        'The rewrite has gone. Instead, green vines start to climb the corners of the monolith, like a strangler fig growing around an old tree, one root at a time.',
    },
    'bring-in-the-shadow': {
      camera: { position: [1.5, 3.2, 9], target: [1, 1, 0] },
      highlight: ['stock', 'event'],
      keyTerm: 'Shadow',
      description:
        'A see-through teal block rises beside the monolith: the new Stock service. A pink line joins them, carrying order-placed events from Ordering to Stock. The router still sends nothing to Stock.',
    },
    'shadow-and-compare': {
      camera: { position: [1, 2.6, 8], target: [0.6, 0.9, 0] },
      highlight: ['supplies', 'stock'],
      keyTerm: 'Compare',
      description:
        'The yellow Supplies part and the teal Stock block light up together: the old module and the new service are compared, and their stock levels match.',
    },
    'route-one-endpoint': {
      camera: { position: [1, 3.2, 9.5], target: [0.8, 1.2, 0.5] },
      highlight: ['router', 'stock-route'],
      keyTerm: 'Route one endpoint',
      description:
        'The GET /stock tile slides off the monolith and onto the Stock block, which turns solid. The router lights up: one line in its table moved the route. The menu and orders tiles stay where they were, and the vines climb higher.',
    },
    'finish-the-job': {
      camera: { position: [0.5, 3.6, 10], target: [0.5, 1.6, 0] },
      highlight: ['vine', 'stock'],
      keyTerm: 'Remove',
      description:
        'The yellow Supplies part fades away, leaving Ordering on top of an empty space, and the vines reach the top of the monolith. Stock stands on its own. The next piece can now be strangled the same way.',
    },
  },
  hotspots: [
    {
      id: 'router',
      label: 'The router',
      explanation: "The café's front door, on port 8000. Its table decides which service answers each route.",
      position: [0, 0.3, 3],
    },
    {
      id: 'stock',
      label: 'The Stock service',
      explanation: 'The new service on port 8003, with its own database, data/stock.db.',
      position: [2.8, 1.05, 0],
    },
  ],
});
