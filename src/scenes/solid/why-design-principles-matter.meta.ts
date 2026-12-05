import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SOLID Principles · Why Design Principles Matter — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A tangled café class whose parts all move together, pulled apart into loosely coupled pieces',
  fallback: {
    image: '/scenes/solid-why-design-principles-matter.svg',
    alt: 'Left: tangled. Four parts of the café till, menu, pricing, payment and receipt, are packed inside one box called OrderSystem, so changing the receipt shakes all of them and breaks the pricing tests. Right: loosely coupled. The same four parts stand apart, each joined to a small order part by one thin line, so a receipt change only touches the receipt.',
  },
  initial: {
    camera: { position: [0, 5, 9], target: [0, 0.8, 0] },
    description:
      'Four coloured blocks packed tightly together inside one see-through purple box: teal for the menu, orange for pricing, pink for payment and yellow for the receipt. A row of grey test blocks sits in front.',
  },
  steps: {
    'when-code-fights-back': {
      camera: { position: [0, 5, 9], target: [0, 0.8, 0] },
      highlight: ['receipt'],
      keyTerm: 'Fragile code',
      description:
        'The yellow receipt block glows: a small change is needed there. It is packed so tightly against the menu, pricing and payment blocks that touching it means touching them all.',
    },
    'get-the-practice-repo': {
      camera: { position: [4, 5, 8], target: [0, 0.5, 1] },
      highlight: ['tests'],
      keyTerm: 'Practice Repository',
      description:
        'The packed blocks sit on a flat grey slab, the practice repository. The row of grey test blocks in front glows: the tests that check the café still works.',
    },
    'the-tangled-till': {
      camera: { position: [3, 4, 6], target: [0, 0.7, 0] },
      highlight: ['order-system'],
      keyTerm: 'One class, four jobs',
      description:
        'The see-through purple box glows. It is OrderSystem, one class wrapped around all four jobs: the menu, pricing, payment and the receipt.',
    },
    'feel-the-tangle': {
      camera: { position: [0, 5, 9], target: [0, 1, 0.5] },
      highlight: ['receipt', 'pricing', 'failing-tests'],
      keyTerm: 'Tight coupling',
      description:
        'The receipt block changes, and the whole box lifts and shifts with it: every part moves together. The orange pricing block glows, and three of the test blocks glow and sink: the pricing tests have failed.',
    },
    'solid-in-five-letters': {
      camera: { position: [0, 6, 9], target: [0, 0.8, 0] },
      highlight: ['letters'],
      keyTerm: 'SOLID',
      description:
        'The box disappears and the four blocks move apart. Each one is joined to a small purple order block in the middle by one thin bar. Five yellow markers float above, one for each SOLID principle.',
    },
  },
  hotspots: [],
});
