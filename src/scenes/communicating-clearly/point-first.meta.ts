import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Communicating Clearly · Point First — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The Pyramid Principle: the answer to Rosa’s question on top, grouped reasons under it and the detail at the bottom',
  fallback: {
    image: '/scenes/communicating-clearly-point-first.svg',
    alt: 'A pyramid of blocks. On top is one purple block, the main point: two of Rosa’s shifts change. Under it are three teal blocks, the reasons: timing, skill and fairness. Under each reason are two grey blocks, its detail: the times, the cleaning list, the day off and so on. Three small steps lead up the left side to the purple top block: Situation (yellow), Complication (orange) and Question (pink), so the Answer comes straight after them. Below it, a crossed-out queue of the same blocks, with the purple answer at the very end, shows the story told in the order it was worked out.',
  },
  initial: {
    camera: { position: [7, 5, 9], target: [0, 0.5, 0] },
    description:
      'Ten blocks wait in a long queue running away from you: grey blocks of detail and teal blocks of reasons, in the order you worked them out. The purple block, the answer to Rosa’s question, is right at the back of the queue.',
  },
  steps: {
    'answer-first': {
      camera: { position: [7, 5, 9], target: [0, 0.5, 0] },
      highlight: ['answer'],
      keyTerm: 'Point first',
      description:
        'The purple answer block glows and moves from the back of the queue to the very front, ahead of all the detail. Now it’s the first thing anyone reaches.',
    },
    'pyramid-principle': {
      camera: { position: [0, 4, 9], target: [0, 0.9, 0] },
      highlight: ['answer', 'reasons', 'details'],
      keyTerm: 'Pyramid Principle',
      description:
        'The queue folds up into a pyramid. The purple answer sits on top, three teal reason blocks sit under it, and six grey detail blocks make the base. You read it from the top down.',
    },
    'group-the-reasons': {
      camera: { position: [0, 3, 7], target: [0, 0.6, 0] },
      highlight: ['reasons'],
      keyTerm: 'Group the reasons',
      description:
        'The three teal reason blocks glow: timing, skill and fairness. Each one sits over its own two grey detail blocks, so following one reason down never means going through all the others.',
    },
    scqa: {
      camera: { position: [-6, 4, 7], target: [-1.5, 0.9, 0] },
      highlight: ['situation', 'complication', 'question', 'answer'],
      keyTerm: 'SCQA',
      description:
        'Three small steps rise up the left side of the pyramid towards the top and glow: Situation (yellow), Complication (orange) and Question (pink). The last step leads straight onto the purple answer, which glows too.',
    },
    'everyday-messages': {
      camera: { position: [0, 4.5, 3.5], target: [0, 1.3, 0] },
      highlight: ['answer'],
      keyTerm: 'Read only the top',
      description:
        'The camera comes in close to the top of the pyramid, where the purple answer glows. If this is all someone reads, the first line of a chat or a note, they still have the point.',
    },
  },
  hotspots: [],
});
