import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Making Good Decisions · One-Way and Two-Way Doors — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A two-way door and a one-way door, with café decisions sorted between them',
  fallback: {
    image: '/scenes/making-good-decisions-one-way-and-two-way-doors.svg',
    alt: 'Two door frames stand side by side on the floor. On the left, a teal two-way door has paths on both sides, so you can walk through and back again; the weekend campaign block sits in front of it, and Alex, a grey figure, stands at it. On the right, an orange one-way door has a wall behind it, so there is no way back; the year’s contract block sits in front of it, with three small check blocks and a deadline block beside it. You, a purple figure, stand between the doors.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 1, 0] },
    description:
      'Two door frames stand side by side: a teal one on the left and an orange one on the right. You, a purple figure, stand in front of them.',
  },
  steps: {
    'two-kinds-of-door': {
      camera: { position: [0, 4, 9], target: [0, 1.2, 0] },
      highlight: ['two-way', 'one-way'],
      keyTerm: 'Type 1 and Type 2',
      description:
        'Both doors glow. The teal door on the left is a two-way door: there is floor on both sides, so you can come back. The orange door on the right is a one-way door: a wall stands behind it, so once through, there is no way back.',
    },
    'telling-them-apart': {
      camera: { position: [0, 5, 8], target: [0, 0.6, 1] },
      highlight: ['campaign', 'contract'],
      keyTerm: 'Can we undo it?',
      description:
        'Two decision blocks move into place. The weekend campaign, easy to undo, sits in front of the teal two-way door. The year’s contract, hard to undo, sits in front of the orange one-way door.',
    },
    'walk-through-two-way-doors': {
      camera: { position: [-3, 4, 7], target: [-2, 1, 0] },
      highlight: ['two-way', 'you'],
      keyTerm: 'Decide quickly',
      description:
        'You walk straight through the teal two-way door, and could walk back again at any time. A two-way door is decided quickly, with a way to undo it.',
    },
    'one-way-doors-without-stalling': {
      camera: { position: [3, 4, 7], target: [2, 1, 0] },
      highlight: ['checks', 'deadline'],
      keyTerm: 'Care with a deadline',
      description:
        'You stand at the orange one-way door. Three small check blocks and a taller deadline block appear beside it: find out what you need, then decide by a set date, rather than waiting forever.',
    },
    'close-to-the-work': {
      camera: { position: [0, 5, 9], target: [-1, 1, 0] },
      highlight: ['alex', 'two-way'],
      keyTerm: 'Close to the work',
      description:
        'Alex, a grey figure, now stands at the teal two-way door and makes that decision. You step back to the orange one-way door, keeping your time for the decisions that are hard to undo.',
    },
  },
  hotspots: [],
});
