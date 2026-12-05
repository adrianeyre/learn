import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Software Architecture Styles · What Is Software Architecture? — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café's app as a building: violet load-bearing walls that are hard to move, and furniture that is easy to rearrange",
  fallback: {
    image: '/scenes/software-architecture-styles-what-is-software-architecture.svg',
    alt: "Three panels. First: a room with three thick violet walls and a violet pillar, the load-bearing walls, and orange tables, teal chairs and a yellow menu board as furniture, with arrows showing the furniture is easy to move. Second: one grey box, the café's single file, seen through like glass, with coloured blocks for web, menu, ordering, loyalty, supplies and the database jumbled together inside it. Third: the same coloured blocks set out neatly in a row with their names underneath, and a balance in front weighing what you gain against what you pay.",
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 1, 0] },
    description:
      'A room seen from the front. Three thick violet walls and a violet pillar hold it up. Inside stand orange tables, teal chairs and a yellow menu board.',
  },
  steps: {
    'decisions-hard-to-change': {
      camera: { position: [0, 6, 11], target: [0, 1, 0] },
      highlight: ['walls', 'furniture'],
      keyTerm: 'Load-bearing walls',
      description:
        "The violet walls glow: one program, one shared database, HTTP addresses that tills depend on, and Python with SQLite. They stay exactly where they are while the tables, chairs and menu board slide to new places. Furniture is easy to move; walls aren't.",
    },
    'get-the-practice-repo': {
      camera: { position: [3, 5, 8], target: [0, 1, 0] },
      highlight: ['app'],
      keyTerm: 'Practice Repository',
      description:
        "The furniture sinks away and one plain grey box rises in the middle of the room. It's the café's ordering app, a single Python file you build on your own computer.",
    },
    'read-the-tangled-app': {
      camera: { position: [2.5, 4, 6], target: [0, 0.9, 0] },
      highlight: ['parts'],
      keyTerm: 'A tangled file',
      description:
        'The grey box turns to glass. Inside, six coloured blocks are jumbled on top of each other: white for web, yellow for menu, orange for ordering, pink for loyalty, teal for supplies and a large slate block for the database.',
    },
    'one-order-touches-everything': {
      camera: { position: [-2.5, 4, 6], target: [0, 0.9, 0] },
      highlight: ['order'],
      keyTerm: 'One order, every part',
      description:
        'Small white order cubes appear beside the menu, ordering, loyalty and supplies blocks, all at once. One order touches every part of the tangled app, inside one process.',
    },
    'list-the-parts': {
      camera: { position: [0, 4.5, 8], target: [0, 0.6, 0.5] },
      highlight: ['parts'],
      keyTerm: 'Main parts',
      description:
        'The glass box is gone and the six blocks line up in a neat row, left to right: web, menu, ordering, loyalty, supplies and the database. Now each part can be named and written down.',
    },
    'trade-offs-not-fashion': {
      camera: { position: [0, 5, 10], target: [0, 0.8, 1] },
      highlight: ['balance'],
      keyTerm: 'Trade-offs',
      description:
        'A balance appears in front of the row. A teal pile on the left is what a style gains; an orange pile on the right is what it costs. An architect weighs both for this café before choosing.',
    },
  },
  hotspots: [
    {
      id: 'walls',
      label: 'Load-bearing walls',
      explanation: 'Decisions that are hard to change later, such as one shared database.',
      position: [0, 2.2, -2.8],
    },
    {
      id: 'furniture',
      label: 'Furniture',
      explanation: 'Decisions that are easy to change, such as the price of a latte.',
      position: [0, 0.8, 1.5],
    },
  ],
});
