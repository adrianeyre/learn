import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Running Great Meetings · Running a Retrospective — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The five stages of a retrospective as stepping stones, resting on the Prime Directive',
  fallback: {
    image: '/scenes/running-great-meetings-running-a-retrospective.svg',
    alt: 'Five stepping stones in a row, left to right: set the stage (orange), gather data (yellow), generate insights (teal), decide what to do (pink) and close (grey). They rest on a wide, see-through purple base labelled the Prime Directive. Behind the yellow and teal stones, a row of small sticky notes forms a timeline. On the pink stone sit just two action blocks. You, a purple figure, stand on the last stone. Alex, Rosa and Kwame, three grey figures, stand beside the path.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 0.4, 0] },
    description:
      'Five stepping stones lie in a row: orange, yellow, teal, pink and grey, from left to right. You, the purple figure, stand just before the first one. Alex, Rosa and Kwame, three grey figures, stand beside the path.',
  },
  steps: {
    'why-look-back': {
      camera: { position: [0, 5, 10], target: [0, 0.4, 0] },
      highlight: ['you', 'stones'],
      keyTerm: 'Retrospective',
      description:
        'You stand at the start of a path of five stepping stones, with Alex, Rosa and Kwame beside it. A retrospective is the team walking this path together, looking back to learn what to change.',
    },
    'the-prime-directive': {
      camera: { position: [0, 7, 9], target: [0, 0, 0] },
      highlight: ['base'],
      keyTerm: 'Prime Directive',
      description:
        'A wide, see-through purple base rises under the whole path: the Prime Directive. Every stage rests on the belief that everyone did the best job they could with what they knew and had.',
    },
    'set-the-stage': {
      camera: { position: [-3, 4, 7], target: [-3.2, 0.4, 0] },
      highlight: ['set-the-stage', 'you'],
      keyTerm: 'Set the stage',
      description:
        'You step onto the first stone, orange: set the stage. You say the purpose, read the Prime Directive and get every voice into the room early.',
    },
    'gather-data-and-generate-insights': {
      camera: { position: [-0.8, 4, 7], target: [-0.8, 0.4, -0.6] },
      highlight: ['gather-data', 'generate-insights', 'notes'],
      keyTerm: 'Data, then insights',
      description:
        'You move across the yellow stone, gather data, to the teal stone, generate insights. Behind them, a row of sticky notes forms a timeline of the weekend: first what happened, then why.',
    },
    'decide-what-to-do': {
      camera: { position: [1.6, 4, 7], target: [1.6, 0.4, 0] },
      highlight: ['decide', 'actions'],
      keyTerm: 'One or two actions',
      description:
        'You step onto the pink stone, decide what to do. Just two action blocks sit on it: one or two changes, each with an owner and a date, rather than a long list.',
    },
    'close-the-retro': {
      camera: { position: [0, 5, 10], target: [0.6, 0.4, 0] },
      highlight: ['close', 'you'],
      keyTerm: 'Close',
      description:
        'You reach the last stone, grey: close. The actions are read back, people are thanked, and the team says how the retro went, ready to check the actions next time.',
    },
  },
  hotspots: [],
});
