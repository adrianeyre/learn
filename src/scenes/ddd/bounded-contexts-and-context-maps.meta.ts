import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Domain-Driven Design · Bounded Contexts & Context Maps — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: "The café's three bounded contexts as islands, joined by bridges labelled with their context-map pattern",
  fallback: {
    image: '/scenes/ddd-bounded-contexts-and-context-maps.svg',
    alt: 'Three islands in the sea. At the top, the tallest island is Ordering, holding a latte with a £3.20 price tag; it is marked upstream. Below it on the left is Loyalty, holding a stamp card, and on the right is Supplies, holding a milk carton and a bag of coffee; both are marked downstream. Each island has a yellow front door. Two bridges of steps run downhill from Ordering\'s front door to the front doors of Loyalty and Supplies, each labelled Customer/Supplier. A dashed pink plank from Loyalty straight into the side of Ordering, missing the front door, is crossed out and labelled "caught by the boundary test".',
  },
  initial: {
    camera: { position: [0, 7, 9], target: [0, 0.4, 0] },
    description:
      "One lump of land sits in a pale sea: the café's till. Orange, violet and teal parts are squashed together, with everything the café knows piled on top.",
  },
  steps: {
    'one-word-two-meanings': {
      camera: { position: [0, 5, 6.5], target: [0, 0.5, 0] },
      highlight: ['ordering', 'loyalty', 'supplies'],
      keyTerm: 'Big ball of mud',
      description:
        'The three islands are squashed together into one lump, the tangled till. A latte, a price tag, a stamp card, milk and coffee all sit on top of each other, so nobody can tell which meaning of "latte" is which.',
    },
    'bounded-contexts': {
      camera: { position: [0, 7.5, 9], target: [0, 0.4, 0] },
      highlight: ['ordering', 'loyalty', 'supplies'],
      keyTerm: 'Bounded context',
      description:
        'The lump splits into three islands with water between them. Ordering, at the back, keeps the latte and its yellow price tag. Loyalty, front left, keeps the stamp card. Supplies, front right, keeps the milk carton and the bag of coffee: its own model of a latte.',
    },
    'front-doors': {
      camera: { position: [0, 4.5, 7], target: [0, 0.6, -0.2] },
      highlight: ['doors'],
      keyTerm: 'Front door',
      description:
        'A yellow front door rises on the edge of each island, facing the others. Anything from another island has to come in through this door, never over the walls.',
    },
    'context-maps': {
      camera: { position: [4, 6.5, 8], target: [0, 0.5, 0] },
      highlight: ['bridges'],
      keyTerm: 'Upstream and downstream',
      description:
        "Two bridges of steps run downhill from Ordering's front door to the doors of Loyalty and Supplies. Ordering stands highest: it is upstream, and the others are downstream. Each bridge is a Customer/Supplier relationship on the context map.",
    },
    'test-the-map': {
      camera: { position: [-4.5, 5, 6.5], target: [-1.5, 0.6, -0.5] },
      highlight: ['leak', 'light'],
      keyTerm: 'Boundary test',
      description:
        "A pink plank, the leaky-loyalty shortcut, runs from Loyalty straight into the side of Ordering, missing the front door. The boundary test's light on its post turns red and catches it.",
    },
  },
  hotspots: [
    {
      id: 'ordering',
      label: 'Ordering',
      explanation: 'The counter: the menu, prices and Orders. Upstream of Loyalty and Supplies.',
      position: [0, 1.2, -2],
    },
    {
      id: 'bridges',
      label: 'Customer/Supplier',
      explanation: 'Ordering supplies Loyalty with a count of drinks, and Supplies with the Menu Items sold.',
      position: [-1.6, 0.9, 0],
    },
  ],
});
