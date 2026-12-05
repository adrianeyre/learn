import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Becoming a Manager · From Doer to Manager — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'One person doing every task, then the same person connecting a team whose combined output grows',
  fallback: {
    image: '/scenes/becoming-a-manager-from-doer-to-manager.svg',
    alt: 'Left, the doer: one purple figure surrounded by four tasks, coffee, an app bug, the rota and the stock order, with a short stack of one output block beside it. Right, the manager: the same purple figure in the middle, joined by lines to four team members, each holding one task, and a tall stack of six output blocks. Doing every task yourself adds one person’s output; connecting the team multiplies it.',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.8, 0] },
    description:
      'A purple figure, you, stands in the middle surrounded by four task blocks: an orange coffee, a pink app bug, a yellow rota and a teal stock order. Beside them is a short stack of one output block.',
  },
  steps: {
    'your-job-has-changed': {
      camera: { position: [0, 5, 9], target: [0, 0.8, 0] },
      highlight: ['you', 'output'],
      keyTerm: 'Doer',
      description:
        'You, the purple figure, are busy with all four tasks at once: coffee, the app bug, the rota and the stock order. The output stack beside you is just one block high: one person’s work.',
    },
    'from-doing-to-multiplying': {
      camera: { position: [0, 7, 11], target: [0, 0.8, 0] },
      highlight: ['team', 'output'],
      keyTerm: 'Leverage',
      description:
        'Four team members appear in a ring around you, each joined to you by a line. Each task moves to one of them, and the output stack grows to five blocks: the team’s combined work, multiplied.',
    },
    'where-your-time-goes': {
      camera: { position: [3, 6, 8], target: [0, 0.6, 0] },
      highlight: ['links'],
      keyTerm: 'People, direction, unblocking, connecting',
      description:
        'The lines between you and each team member glow. Your time now goes on these connections: 1:1s, direction, unblocking and keeping everyone informed, not on the tasks themselves.',
    },
    'three-traps': {
      camera: { position: [-3, 5, 8], target: [0, 0.8, 0] },
      highlight: ['trap'],
      keyTerm: 'Rescuing',
      description:
        'The pink app bug slides back from a team member to you. That person stands idle, you are busy again, and the output stack drops to four blocks. Taking work back shrinks what the team can do.',
    },
    'keep-hand-over-stop': {
      camera: { position: [0, 8, 11], target: [0, 0.6, 0] },
      highlight: ['output'],
      keyTerm: 'Keep, hand over, stop',
      description:
        'The bug goes back to its team member for good, a fifth task you no longer need disappears, and the output stack rises to its full six blocks. You keep only the manager’s work: the lines to your team.',
    },
  },
  hotspots: [],
});
