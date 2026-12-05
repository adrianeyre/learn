import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Setting Direction · Direction Before Plans — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A plan is not a strategy: Martin’s list and budget on the square you control, and the choices that face customers and the chain',
  fallback: {
    image: '/scenes/setting-direction-direction-before-plans.svg',
    alt: 'Roger Martin’s “A Plan Is Not a Strategy” as a picture. On the left, a teal square marked “inside our control: comfortable” holds Martin’s plan: a column of four grey to-do blocks (repaint the front, loyalty card, weekend barista, app update) and a yellow budget block. On the right, beyond the square, two linked blocks show strategy: “where to play” (orange) and “how to win” (pink). They face three grey customers and a tall grey block for the chain coffee shop, marked “outside our control: uncomfortable”. Along the bottom, a violet arrow labelled “direction” runs left to right, with six yellow question blocks above it: where are we going, why, what’s changing, who are we for, what would winning look like and what won’t we do.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.4, 0] },
    description:
      'You, a purple figure, stand at the back. On the left is Martin’s plan for next year: a column of four grey to-do blocks and a yellow budget block.',
  },
  steps: {
    'plans-and-direction': {
      camera: { position: [0, 6, 9], target: [0, 0.3, 0] },
      highlight: ['plan', 'direction'],
      keyTerm: 'Plan or direction?',
      description:
        'Martin’s four grey to-do blocks glow on the left: a plan, a list of things to do. On the right a violet arrow appears on the floor, pointing ahead: a direction, saying where you’re going. The list doesn’t point anywhere on its own.',
    },
    'plan-is-not-a-strategy': {
      camera: { position: [0, 8, 9], target: [0.5, 0.4, 0] },
      highlight: ['control', 'where-to-play', 'how-to-win'],
      keyTerm: 'A plan is not a strategy',
      description:
        'The plan and the yellow budget block sit on a teal square that glows: what the café controls, which feels comfortable. Off the square, two linked blocks glow: where to play (orange) and how to win (pink), the choices that make a strategy. They face three grey customers and a tall grey block, the chain, which the café doesn’t control.',
    },
    'why-teams-drift': {
      camera: { position: [0, 7, 11], target: [0, 0.5, 2.5] },
      highlight: ['team'],
      keyTerm: 'Drift',
      description:
        'The arrow has gone. Five grey team figures glow, spread out across the floor, each next to their own small orange task. Everyone is busy, but they’re all facing different ways and nothing joins their work up.',
    },
    'questions-for-direction': {
      camera: { position: [2, 5, 8], target: [2, 0.3, -0.5] },
      highlight: ['questions', 'direction'],
      keyTerm: 'Direction questions',
      description:
        'The violet arrow is back, and six yellow blocks glow in a row beside it: where are we going, why, what’s changing around us, who are we for, what would winning look like and what won’t we do. Each answer adds to the direction.',
    },
    'direction-then-plan': {
      camera: { position: [1, 7, 9], target: [1.2, 0.4, 0.8] },
      highlight: ['direction', 'plan', 'team'],
      keyTerm: 'Direction first',
      description:
        'The arrow glows. Only two of the four to-do blocks are left, lined up with the budget at the start of the arrow; the others have been cut. The five team figures stand in a row along the arrow, all facing the same way.',
    },
  },
  hotspots: [],
});
