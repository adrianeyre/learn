import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Software Architecture Styles · The Monolith — Scene data (no Three.js): per-Step camera and descriptions, Hotspots
 * and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The whole café app as one glass block, simple to run, test and change, until it has to grow',
  fallback: {
    image: '/scenes/software-architecture-styles-the-monolith.svg',
    alt: 'Two panels. First, labelled One block: a large glass box holding four coloured floors, purple, orange, teal and yellow, the café app in layers. Three pink clients in front send requests into the one box, and a row of eleven green squares along the bottom stands for the tests, all run together. Second, labelled When it grows: the same glass box copied three times side by side, because scaling one part means copying all of it, with a crowd of small pink people squeezed around the middle one.',
  },
  initial: {
    camera: { position: [0, 4, 11], target: [0, 1.6, 0] },
    description:
      "One large glass box stands on the floor. Inside it, four coloured floors are stacked: purple, orange, teal and yellow. It's the whole café app, in layers, as one block.",
  },
  steps: {
    'what-a-monolith-is': {
      camera: { position: [0, 4, 11], target: [0, 1.6, 0] },
      highlight: ['monolith'],
      keyTerm: 'Monolith',
      description:
        'The glass box lights up around its four floors. However many floors are inside, the box is built, tested and deployed as one piece.',
    },
    'simple-to-run-and-deploy': {
      camera: { position: [2, 3.5, 11], target: [0, 1.2, 1] },
      highlight: ['clients', 'monolith'],
      keyTerm: 'One process',
      description:
        'Three pink clients rise in front of the box, a till, a kitchen screen and a phone. A rod runs from each of them into the same box: every request goes to the one process.',
    },
    'simple-to-test-and-change': {
      camera: { position: [0, 3, 9], target: [0, 0.8, 1] },
      highlight: ['tests'],
      keyTerm: 'One test run',
      description:
        'A row of eleven green cubes appears along the front of the box and lights up together: every test, run in one go against the whole app.',
    },
    'when-it-hurts': {
      camera: { position: [0, 6, 17], target: [0, 1.5, 0] },
      highlight: ['copies', 'crowd'],
      keyTerm: 'Growing pains',
      description:
        'Two more copies of the whole box appear on either side, because scaling one busy part means copying all of it. Eight small pink people crowd around the middle box, all working in the same block.',
    },
    'monolith-first': {
      camera: { position: [-2, 4, 10], target: [0, 1.6, 0] },
      highlight: ['seams'],
      keyTerm: 'Monolith first',
      description:
        'Back to one box. Two thin slate walls light up inside it, dividing the floors into three columns for ordering, loyalty and the stockroom: lines to split along later, if there is ever a reason.',
    },
  },
  hotspots: [
    {
      id: 'monolith',
      label: 'The monolith',
      explanation: 'One program, started by python -m cafe up, serving every route.',
      position: [0, 3.3, 0],
    },
    {
      id: 'layers',
      label: 'Layers inside',
      explanation: 'Presentation, application, domain and data, from the Layered Architecture Lesson.',
      position: [-2.3, 1.8, 0],
    },
  ],
});
