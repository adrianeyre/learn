import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Software Architecture Styles · The Modular Monolith — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    "The café as one process split into Ordering, Loyalty and Supplies modules, with walls that stop imports of another module's insides",
  fallback: {
    image: '/scenes/software-architecture-styles-the-modular-monolith.svg',
    alt: "Two panels. First, labelled Layers: one grey slab with three floors stacked on it, labelled http, service and store. Each floor is made of an orange, a violet and a teal block side by side, so every part of the café is spread across every floor. Second, labelled Modules: the same grey slab, marked one process, with three towers standing on it: orange Ordering, violet Loyalty and teal Supplies, each three blocks high with http, service and store. Each tower has a yellow door at the front, its public interface, and yellow lines run from Ordering's door to Loyalty's and Supplies' doors. See-through walls stand between the towers. A pink arrow from Ordering towards Loyalty's store is stopped at the wall and crossed out, labelled lint-imports: BROKEN.",
  },
  initial: {
    camera: { position: [0, 4.5, 10.5], target: [0, 1.3, 0] },
    description:
      "A grey slab, the café's one process, has three floors stacked on it: http, service and store. Each floor is an orange, a violet and a teal block side by side, so every part of the café is spread across every floor.",
  },
  steps: {
    'split-by-part-of-the-cafe': {
      camera: { position: [0, 4.5, 10.5], target: [0, 1.3, 0] },
      highlight: ['modules'],
      keyTerm: 'Module',
      description:
        'The floors turn on their side. The blocks regroup into three towers on the same slab: orange Ordering, violet Loyalty and teal Supplies. Each tower has its own small http, service and store blocks, one module per part of the café.',
    },
    'public-interfaces': {
      camera: { position: [0, 3.2, 9], target: [0, 1, 0.6] },
      highlight: ['doors', 'calls'],
      keyTerm: 'Public interface',
      description:
        "A yellow door appears at the front of each tower: the module's public interface. Yellow lines run along the front from Ordering's door to Loyalty's and Supplies' doors. Ordering only uses the others through their doors.",
    },
    'split-into-modules': {
      camera: { position: [-2, 4, 10], target: [0, 1.2, 0] },
      highlight: ['process', 'modules'],
      keyTerm: 'Still one process',
      description:
        'The grey slab under all three towers lights up. It is still one program, run as one process, with one database. Only the way the code is arranged has changed.',
    },
    'a-rule-nobody-checks': {
      camera: { position: [-1.5, 3, 7.5], target: [-1.4, 1.1, 0] },
      highlight: ['forbidden', 'loyalty-store'],
      keyTerm: 'Forbidden import',
      description:
        "A pink rod pushes out of Ordering's side, past Loyalty's door, and straight into the bottom of the Loyalty tower, its private store. Nothing stops it.",
    },
    'contracts-with-import-linter': {
      camera: { position: [-1.5, 3.4, 8], target: [-1.2, 1.2, 0] },
      highlight: ['walls', 'forbidden'],
      keyTerm: 'Contracts',
      description:
        'See-through walls rise between the towers: the import-linter contracts. The pink rod is now stopped at the wall between Ordering and Loyalty, and glows as a broken contract. The yellow lines to the doors still pass along the front.',
    },
    'keep-the-option-to-split': {
      camera: { position: [0, 4, 10], target: [0, 1.6, 0] },
      highlight: ['loyalty', 'doors'],
      keyTerm: 'Option to split',
      description:
        'The Loyalty tower and its door lift a little off the slab. Because Ordering only ever reached it through its door, Loyalty could one day be moved out into a service of its own.',
    },
  },
  hotspots: [
    {
      id: 'door',
      label: 'A public interface',
      explanation: "Loyalty's __init__.py: the only names other modules may use.",
      position: [0, 0.68, 0.88],
    },
    {
      id: 'wall',
      label: 'A contract',
      explanation: 'An import-linter contract, checked by lint-imports on every change.',
      position: [-1.6, 2.2, 0],
    },
  ],
});
