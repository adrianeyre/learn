import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Leading Through Change · The Change Curve — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The change curve as a row of columns that dip and rise, with Kwame and Mei at different points',
  fallback: {
    image: '/scenes/leading-through-change-the-change-curve.svg',
    alt: 'A row of nine columns runs from left to right, dipping in the middle and rising again, like a curve of mood over time. The first two columns are pink, shock and denial; the next two orange, frustration and worry; the next three yellow, exploring; and the last two teal, committing. A small purple block floats above each stage: what helps there. Kwame, a grey figure, stands on a tall column near the right-hand end. Mei, another grey figure, stands on one of the lowest columns, in the dip. The columns are partly see-through, because the curve is a rough sketch, not a rule.',
  },
  initial: {
    camera: { position: [0, 4, 11], target: [0, 1, 0] },
    description: 'A floor, ready for the change curve. Time runs from left to right.',
  },
  steps: {
    'where-the-curve-comes-from': {
      camera: { position: [0, 4, 11], target: [0, 1, 0] },
      highlight: ['curve'],
      keyTerm: 'Change curve',
      description:
        'Nine grey columns rise from the floor. Their heights dip in the middle and rise again: a picture of how mood and energy often move after a change, adapted from Elisabeth Kübler-Ross’s stages of grief.',
    },
    'the-shape-of-the-curve': {
      camera: { position: [0, 4.5, 10], target: [0, 1, 0] },
      highlight: ['curve'],
      keyTerm: 'Four stages',
      description:
        'The columns take on four colours. Pink on the left is shock and denial; orange is frustration and worry, sinking to the low point; yellow is exploring, climbing again; and teal on the right is committing.',
    },
    'what-helps-along-the-way': {
      camera: { position: [0, 5.5, 10], target: [0, 2, 0] },
      highlight: ['help'],
      keyTerm: 'What helps changes',
      description:
        'A small purple block floats above each stage: what helps there. Clear information and time, then listening, then practice and room to try, then recognition. The help is different at each point.',
    },
    'different-speeds': {
      camera: { position: [1, 4, 9], target: [0.5, 1, 0] },
      highlight: ['people'],
      keyTerm: 'Different speeds',
      description:
        'Two grey figures appear on the curve. Kwame stands near the top on the right, already committing. Mei stands in the dip, at one of the lowest columns. Same change, same week, very different places.',
    },
    'use-it-with-care': {
      camera: { position: [0, 4, 11], target: [0, 1, 0] },
      highlight: ['people'],
      keyTerm: 'A sketch, not a rule',
      description:
        'The columns turn see-through: the curve is a rough sketch, not a rule. Mei climbs a little while Kwame slips back after a bad day. People skip stages and go back, so ask them how they’re finding it rather than labelling them.',
    },
  },
  hotspots: [],
});
