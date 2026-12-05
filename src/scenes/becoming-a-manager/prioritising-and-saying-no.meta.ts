import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Becoming a Manager · Prioritising and Saying No — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'An Eisenhower matrix filling with café and app tasks, then its lower boxes clearing',
  fallback: {
    image: '/scenes/becoming-a-manager-prioritising-and-saying-no.svg',
    alt: 'An Eisenhower matrix of four boxes. Top row, important: Do now (urgent, orange) holds two tasks and a small pink block, the part of the seasonal menu due by Friday; Plan (not urgent, teal) holds two tasks and a larger pink block, the rest of the menu next week. Bottom row, not important: Hand over (urgent, yellow) is empty, its two tasks now held by a grey team member beside it; Drop (not urgent, grey) is empty, with one task set aside on a later pile. The team’s focus stays on the top row.',
  },
  initial: {
    camera: { position: [0, 9, 9], target: [0, 0, 0.3] },
    description:
      'Four coloured squares on the floor make an empty grid: orange at the back left, teal at the back right, yellow at the front left and grey at the front right. Beside the grid sits an unsorted heap of eight purple task blocks.',
  },
  steps: {
    'urgent-or-important': {
      camera: { position: [0, 10, 7], target: [0, 0, 0] },
      highlight: ['dividers'],
      keyTerm: 'Urgent and important',
      description:
        'Two purple dividers glow, splitting the floor into four boxes. The left column is urgent and the right is not; the back row is important and the front row is not. The eight tasks are still in a heap, unsorted.',
    },
    'four-boxes': {
      camera: { position: [0, 9, 8], target: [0, 0, 0] },
      highlight: ['tasks'],
      keyTerm: 'Do now, plan, hand over, drop',
      description:
        'The eight tasks move into the grid, two in each box: Do now (orange, urgent and important), Plan (teal, important but not urgent), Hand over (yellow, urgent but not important) and Drop (grey, neither).',
    },
    'protect-the-teams-focus': {
      camera: { position: [-2, 7, 7], target: [0, 0, -1] },
      highlight: ['top-row'],
      keyTerm: 'Focus',
      description:
        'The back row glows: the four tasks in Do now and Plan are where the team’s focus belongs. The tasks in the front two boxes are still waiting, pulling attention away from the work that matters.',
    },
    'saying-no-kindly': {
      camera: { position: [2, 7, 8], target: [0, 0, 1] },
      highlight: ['cleared'],
      keyTerm: 'No, or not now',
      description:
        'The front row clears. The two Hand over tasks move to a grey team member standing beside that box. In Drop, one task disappears, a clear no, and the other moves to a later pile at the side: not now.',
    },
    'pushing-back-with-trade-offs': {
      camera: { position: [0, 9, 9], target: [0, 0, -0.5] },
      highlight: ['menu'],
      keyTerm: 'Trade-offs',
      description:
        'A new pink request, the seasonal menu, arrives in two parts: a small block lands in Do now, the drinks and prices due by Friday, and a larger block lands in Plan, the full menu next week. The front boxes stay clear.',
    },
  },
  hotspots: [],
});
