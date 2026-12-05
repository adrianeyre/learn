import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Influencing & Stakeholder Management · Presenting to Senior People — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The pyramid principle: an answer at the top, three reasons beneath it and the detail below, with SCQA steps leading up',
  fallback: {
    image: '/scenes/influencing-and-stakeholder-management-presenting-to-senior-people.svg',
    alt: 'A pyramid in three tiers. At the top, one orange block: the answer, make morning pre-orders faster and pause new loyalty features. Beneath it, three teal blocks: the reasons, pre-orders are most of the orders, loyalty stamps are rarely used, and the morning queue would shrink. Beneath each reason, three small purple blocks: the detail, ready for questions. On the left, three yellow steps rise towards the answer: Situation, Complication and Question. Martin, a grey figure, stands to the right.',
  },
  initial: {
    camera: { position: [0, 4, 9], target: [0, 1.2, 0] },
    description:
      'A loose heap of nine small purple blocks lies on the floor: every detail Kwame has prepared. Martin, a grey figure, stands to one side.',
  },
  steps: {
    'senior-people-need-the-answer': {
      camera: { position: [-0.5, 3, 7], target: [-0.5, 0.5, 1.2] },
      highlight: ['heap', 'martin'],
      keyTerm: 'Short of time',
      description:
        'The heap of detail and Martin both glow. Martin has ten minutes, and the answer he needs is buried somewhere in the heap.',
    },
    'answer-first': {
      camera: { position: [0, 4, 8], target: [0, 2, 0] },
      highlight: ['answer'],
      keyTerm: 'Answer first',
      description:
        'An orange block appears high in the air and glows: the answer, at the top of the pyramid. Make morning pre-orders faster, and pause new loyalty features.',
    },
    'group-your-reasons': {
      camera: { position: [0, 4, 8], target: [0, 1.8, 0] },
      highlight: ['reasons'],
      keyTerm: 'Grouped reasons',
      description:
        'Three teal blocks appear in a row beneath the answer and glow: the reasons. Pre-orders are most of the orders, loyalty stamps are rarely used, and faster pre-orders would shrink the morning queue.',
    },
    scqa: {
      camera: { position: [-2, 3.5, 8], target: [-1.2, 1.6, 0] },
      highlight: ['scqa', 'answer'],
      keyTerm: 'SCQA',
      description:
        'Three yellow steps rise on the left, each higher than the last: Situation, Complication and Question. They lead up to the orange answer, which glows again. The lead-in takes under a minute.',
    },
    'keep-the-detail-ready': {
      camera: { position: [0, 3.5, 8], target: [0, 1.4, 0] },
      highlight: ['detail'],
      keyTerm: 'Detail on demand',
      description:
        'The nine purple blocks rise from the heap and settle in a row beneath the reasons, three under each. The detail supports the reasons, ready for Martin’s questions, instead of coming first.',
    },
  },
  hotspots: [],
});
