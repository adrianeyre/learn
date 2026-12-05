import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SOLID Principles · When Not to Use SOLID — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A simple script buried under needless layers, then stripped back to just enough',
  fallback: {
    image: '/scenes/solid-when-not-to-use-solid.svg',
    alt: 'Left: a small teal block, the window sign script, buried inside six see-through layers labelled interface, factory, source, formatter, output and package. Right: the same small teal block on its own, stripped back to just enough, printing the same sign.',
  },
  initial: {
    camera: { position: [0, 4.5, 7.5], target: [0, 0.6, 0] },
    description: 'A small teal block, the café window sign script, stands on its own with a yellow sign above it.',
  },
  steps: {
    'principles-cost-something': {
      camera: { position: [0, 4.5, 7.5], target: [0, 0.6, 0] },
      highlight: ['layers'],
      keyTerm: 'Indirection',
      description:
        'Two see-through layers appear around the teal script. Each layer is something a reader must look through to find the code that does the work.',
    },
    'yagni-and-kiss': {
      camera: { position: [1.5, 3.5, 5.5], target: [0, 0.6, 0] },
      highlight: ['script'],
      keyTerm: 'Keep It Simple',
      description:
        'The layers are gone. The small teal script glows on its own, printing the yellow sign above it: simple code that does the job.',
    },
    'over-engineered-sign': {
      camera: { position: [0, 5.5, 9], target: [0, 1, 0] },
      highlight: ['layers'],
      keyTerm: 'Over-engineering',
      description:
        'Six see-through layers now surround the teal script, one inside another, so it is hard to see. The yellow sign above is exactly the same as before.',
    },
    'rule-of-three': {
      camera: { position: [0, 4.5, 8], target: [0, 0.6, 0] },
      highlight: ['third'],
      keyTerm: 'Rule of three',
      description:
        'The layers are gone again. Three small orange blocks appear in a row beside the script: the same need met three times. The third one glows, the moment to add shared structure.',
    },
    'when-solid-earns-its-place': {
      camera: { position: [0, 5, 9], target: [0, 0.6, -0.5] },
      highlight: ['cafe-parts'],
      keyTerm: 'Just enough',
      description:
        'On the left, the simple teal sign script stands alone. On the right, the café ordering code is split into coloured parts that glow: code that changes often, where SOLID earns its place.',
    },
  },
  hotspots: [],
});
