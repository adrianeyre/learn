import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Planning & Delivering Work · Agreeing Why and What "Done" Means — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The iron triangle of scope, time and cost, with quality in the middle, a goal and a done list',
  fallback: {
    image: '/scenes/planning-and-delivering-work-agreeing-why-and-what-done-means.svg',
    alt: 'Three blocks joined by lines of beads make a triangle on the floor: scope (teal) at the back, time (yellow) at the front left and cost (orange) at the front right, with quality (purple) in the middle. Three small blocks sit on the scope corner for what is in scope: the counter, the till and the menu board. Two blocks sit outside the triangle for what is out of scope: the new floor and the cake display. To the left, a pink post with a flag stands for the goal, and a row of four teal blocks beside it is the list of what done looks like.',
  },
  initial: {
    camera: { position: [0, 6, 9], target: [0, 0.4, 0] },
    description:
      'Three blocks, joined by lines of beads, make a triangle on the floor: teal at the back, yellow at the front left and orange at the front right. A purple block stands in the middle, and a pink post with a flag stands to the left.',
  },
  steps: {
    'write-the-goal': {
      camera: { position: [-2.5, 3.5, 6], target: [-3.6, 1.2, -1] },
      highlight: ['goal'],
      keyTerm: 'Goal',
      description:
        'The pink post with a flag glows. It stands for the goal: by 7am on Tuesday, a new counter that is built to last and gets the morning queue served faster. Every other choice is checked against it.',
    },
    'in-and-out-of-scope': {
      camera: { position: [2, 4, 5], target: [1.6, 0.4, -1.8] },
      highlight: ['scope', 'in-scope', 'out-of-scope'],
      keyTerm: 'Scope',
      description:
        'Three small teal blocks land on the scope corner: the counter, the till and the menu board are in scope. Two blocks sit outside the triangle: the new floor and the cake display are out, kept on a later list.',
    },
    'what-done-looks-like': {
      camera: { position: [-2, 3.5, 6], target: [-3.6, 0.6, 0.6] },
      highlight: ['done'],
      keyTerm: 'Definition of done',
      description:
        'Beside the goal post, four teal blocks rise in a row: the list of what done looks like. The machine works, the till takes a test payment, everything is within reach and the team has walked through the layout. Each is a yes or a no.',
    },
    'the-iron-triangle': {
      camera: { position: [0, 6.5, 6.5], target: [0, 0.3, 0.2] },
      highlight: ['scope', 'time', 'cost', 'edges', 'quality'],
      keyTerm: 'Iron triangle',
      description:
        'The whole triangle glows: scope at the back, time at the front left and cost at the front right, tied together by the lines of beads, with quality in the middle. Pull one corner and another has to move.',
    },
    'trading-off': {
      camera: { position: [1.5, 4.5, 7], target: [0, 0.4, -0.4] },
      highlight: ['cake-display', 'scope', 'quality'],
      keyTerm: 'Trade-off',
      description:
        'The cake display moves onto the scope corner while time and cost stay where they are. The purple quality block in the middle sinks into the floor: with the date and the budget fixed, adding scope squeezes quality.',
    },
  },
  hotspots: [],
});
