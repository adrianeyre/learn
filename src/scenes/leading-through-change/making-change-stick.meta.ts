import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Leading Through Change · Making Change Stick — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Kotter’s eight steps as a staircase, with the team climbing past the launch and the change set into a base',
  fallback: {
    image: '/scenes/leading-through-change-making-change-stick.svg',
    alt: 'A staircase of eight steps rises from left to right. The first five are grey and lead up to a purple flag on step five: the launch. Step six is orange, short-term wins, with small orange blocks on it. Step seven is yellow, building on the change, and step eight is teal, anchoring it in the culture. The team, a grey figure, stands on the top step, and a wide teal base runs under the whole staircase: the change has become how things are done.',
  },
  initial: {
    camera: { position: [0, 5, 12], target: [0, 1.2, 0] },
    description: 'A floor, ready for Kotter’s eight steps. The team, a grey figure, waits on the left.',
  },
  steps: {
    'after-the-launch': {
      camera: { position: [-1, 5, 11], target: [-0.5, 1.2, 0] },
      highlight: ['launch'],
      keyTerm: 'Launch is not the finish',
      description:
        'Five grey steps rise to a purple flag: the launch. The team stand on it. Three more steps climb on beyond the flag. Launch day is closer to the start than the finish.',
    },
    'kotters-eight-steps': {
      camera: { position: [0, 5.5, 12], target: [0, 1.4, 0] },
      highlight: ['stairs'],
      keyTerm: 'Eight steps',
      description:
        'All eight steps glow, from creating urgency at the bottom left to anchoring the change in the culture at the top right. The last three, in orange, yellow and teal, are what happens after the launch.',
    },
    'short-term-wins': {
      camera: { position: [2, 5, 9], target: [1.5, 2, 0] },
      highlight: ['wins'],
      keyTerm: 'Short-term wins',
      description:
        'The team step up onto the orange sixth step. Small orange blocks pop up on it: short-term wins, such as the first Saturday without a queue out of the door. Visible, real and linked to the change.',
    },
    'dont-declare-victory-too-soon': {
      camera: { position: [2, 5, 10], target: [1, 1.6, 0] },
      highlight: ['slip'],
      keyTerm: 'Don’t declare victory too soon',
      description:
        'The team climb to the yellow seventh step. A see-through copy of them slides back down to the bottom steps: what happens when everyone moves on too soon and old habits creep back.',
    },
    'make-it-how-we-do-things': {
      camera: { position: [0, 6, 12], target: [0, 1.2, 0] },
      highlight: ['culture'],
      keyTerm: 'Anchor it in the culture',
      description:
        'The team reach the teal top step. A wide teal base grows under the whole staircase: training, checklists, the rota and recognition. The change has become how things are done.',
    },
  },
  hotspots: [],
});
