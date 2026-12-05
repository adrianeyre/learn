import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Domain-Driven Design · Aggregates & Invariants — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'An Order as a tray with a guard at its edge, who checks the rules for everything that goes on or off',
  fallback: {
    image: '/scenes/ddd-aggregates-and-invariants.svg',
    alt: 'Three panels. First: an open tray holds a latte and a croissant, and a second latte has been slipped on from the side; the total sign beside it is red and still says £5.80. Second: the tray now has low glass walls and an orange guard standing in the one gap at the front; a board of five yellow rules stands behind it and the total sign is green. Third: the tray has been placed, with a glass lid on top; a croissant waits outside, stopped by the guard, and a separate pink loyalty card sits away from the tray, linked only by a small tag that says C42.',
  },
  initial: {
    camera: { position: [0, 5, 8], target: [0, 0.4, 0] },
    description:
      'A purple tray, the Order, lies on the floor holding a latte and a croissant. Beside it, a sign on a post shows the total. It glows green: the total matches what is on the tray.',
  },
  steps: {
    'a-total-that-lies': {
      camera: { position: [3, 4.5, 7], target: [0.6, 0.4, 0] },
      highlight: ['sneaky-latte', 'sign'],
      keyTerm: 'Behind its back',
      description:
        'A second latte slides onto the tray from the side. Nobody checks it. The total sign turns red: it still says £5.80, but the tray now holds £9.00 of food and drink.',
    },
    invariants: {
      camera: { position: [0, 5.5, 8], target: [0, 1, -1] },
      highlight: ['rules'],
      keyTerm: 'Invariant',
      description:
        'A board of five yellow rules rises behind the tray: the rules an Order must keep every time anyone looks. But there is no one at the tray to check them, and the sign is still red.',
    },
    'aggregates-and-their-root': {
      camera: { position: [-2.5, 4.5, 7], target: [0, 0.6, 0.6] },
      highlight: ['guard', 'walls'],
      keyTerm: 'Aggregate root',
      description:
        'Low glass walls rise round the tray: the aggregate’s boundary. An orange guard, the Order itself, stands in the only gap. The sneaky latte is gone, the lines on the tray are right, and the sign turns green.',
    },
    'the-guard-at-work': {
      camera: { position: [1.5, 3.5, 6.5], target: [0, 0.6, 1] },
      highlight: ['guard', 'lid', 'waiting'],
      keyTerm: 'Placed',
      description:
        'The Order has been placed, so a glass lid comes down over the tray. A croissant arrives at the gap, but the guard holds it back: once it’s placed, an Order can’t be changed.',
    },
    'designing-aggregates': {
      camera: { position: [3, 6, 9], target: [2, 0.4, 0] },
      highlight: ['card', 'tag'],
      keyTerm: 'Reference by identity',
      description:
        'A pink loyalty card, another aggregate, sits well away from the tray. The Order only carries a small tag with the card’s number, C42, never the card itself. Each aggregate stays small and changes on its own.',
    },
  },
  hotspots: [
    {
      id: 'guard',
      label: 'The aggregate root',
      explanation: 'The Order: the only way in. Every change goes through it, so it checks the rules every time.',
      position: [0, 1, 1.5],
    },
    {
      id: 'sign',
      label: 'The total',
      explanation: 'Worked out from the lines each time, so it can never disagree with them.',
      position: [-3, 1.6, 0],
    },
  ],
});
