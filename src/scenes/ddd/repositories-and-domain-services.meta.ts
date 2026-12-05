import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Domain-Driven Design · Repositories & Domain Services — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A librarian’s shelf that stores and fetches whole order trays, with a service desk beside it',
  fallback: {
    image: '/scenes/ddd-repositories-and-domain-services.svg',
    alt: 'Three panels. First: three purple order trays are piled up loosely next to the till. Second: the trays sit in numbered slots on a tall shelf, with a librarian beside it, and tray 2 slides out whole. Third: a service desk stands beside the shelf, between a stockroom crate with only a few croissants left and the supplier’s catalogue; on the desk lies a yellow Purchase Order for 2 boxes of 12 croissants.',
  },
  initial: {
    camera: { position: [0, 5, 9], target: [0, 0.8, 0] },
    description:
      'A grey till stands on the floor. Beside it, three purple trays, each a whole placed Order, are piled up loosely in a heap.',
  },
  steps: {
    'where-do-orders-live': {
      camera: { position: [-2.5, 4, 7], target: [-1.5, 0.6, 0] },
      highlight: ['till', 'trays'],
      keyTerm: 'Kept in a list',
      description:
        'The trays are heaped right next to the till. The till has to keep them itself, and there is no easy way to find Order 2 again without searching the heap.',
    },
    repositories: {
      camera: { position: [1, 4.5, 8], target: [0.5, 1.3, -0.5] },
      highlight: ['shelf', 'tray-2'],
      keyTerm: 'Repository',
      description:
        'The trays move onto a tall shelf, one numbered slot each, with a teal librarian beside it. Asked for Order 2, the librarian slides tray 2 out whole, with everything still on it.',
    },
    'work-no-one-owns': {
      camera: { position: [4, 4.5, 7], target: [3, 0.8, 0.5] },
      highlight: ['desk', 'purchase-order'],
      keyTerm: 'Domain service',
      description:
        'A service desk stands beside the shelf, between the stockroom crate, almost out of croissants, and the supplier’s catalogue. Using both, it writes a yellow Purchase Order: 2 boxes of 12 croissants.',
    },
    'not-everything-is-a-service': {
      camera: { position: [1.5, 6, 10], target: [1, 0.8, 0] },
      highlight: ['tray-2', 'desk'],
      keyTerm: 'Rules stay home',
      description:
        'The whole room at once. Each tray still carries its own rules; the shelf only stores and fetches trays; the desk only does the work that no single tray, crate or catalogue owns.',
    },
  },
  hotspots: [
    {
      id: 'shelf',
      label: 'The repository',
      explanation: 'Stores whole Orders and fetches them again by number. Nothing else knows how they are kept.',
      position: [0, 2, -1],
    },
    {
      id: 'desk',
      label: 'The domain service',
      explanation: 'plan_restock: work that needs the Stockroom and the Catalogue, and belongs to neither.',
      position: [3.2, 1.2, 0.8],
    },
  ],
});
