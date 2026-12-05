import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Mentoring & Growing People · Building a Growth Plan — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The 70-20-10 model as three blocks, filling with café examples for Tomasz’s growth plan',
  fallback: {
    image: '/scenes/mentoring-and-growing-people-building-a-growth-plan.svg',
    alt: 'Three floor blocks side by side, sized roughly 70, 20 and 10. The large teal block, learning on the job, holds four small steps such as running the rota for a month and leading the Saturday opening. The middle yellow block, learning from others, holds two steps: shadowing Rosa and a monthly chat with Martin. The small pink block, formal learning, holds one step: a short course. One step in the teal block is ticked off and a new one has been added. Tomasz, a grey figure, stands beside an orange goal block, becoming a supervisor, and two small orange check-ins mark reviews in your 1:1s.',
  },
  initial: {
    camera: { position: [0, 7, 9], target: [0, 0, 0] },
    description:
      'Three flat blocks lie side by side on the floor: a large teal one, a smaller yellow one and a small pink one. Tomasz, a grey figure, stands behind them.',
  },
  steps: {
    'the-70-20-10-model': {
      camera: { position: [0, 8, 8], target: [0, 0, 0] },
      highlight: ['blocks'],
      keyTerm: '70-20-10',
      description:
        'The three blocks glow. The large teal block, about 70, is learning on the job. The yellow block, about 20, is learning from other people. The small pink block, about 10, is formal learning such as courses. The sizes are a rough guide, not a formula.',
    },
    'goals-they-own': {
      camera: { position: [0, 4.5, 9], target: [0, 1, -1.5] },
      highlight: ['goal', 'tomasz'],
      keyTerm: 'His goal, not yours',
      description:
        'An orange goal block rises behind the three blocks, beside Tomasz: becoming a supervisor. Tomasz glows. It is his goal, in his words, and the plan is there to help him reach it.',
    },
    'small-specific-next-steps': {
      camera: { position: [0, 7, 8], target: [0, 0, 0] },
      highlight: ['steps'],
      keyTerm: 'Small, specific steps',
      description:
        'Small steps drop into each block. Four go into the teal block, such as running the rota for a month; two into the yellow block, such as shadowing Rosa; and one into the pink block, a short course. Each is small enough to start this month.',
    },
    'reviewing-the-plan': {
      camera: { position: [2, 6, 8], target: [0.5, 0, 0] },
      highlight: ['review'],
      keyTerm: 'Review in 1:1s',
      description:
        'Two small orange check-ins appear beside the plan: reviews in your 1:1s. One step in the teal block sinks and dims, done, and a new step drops in beside it. The plan changes as Tomasz grows.',
    },
  },
  hotspots: [],
});
