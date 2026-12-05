import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Building High-Performing Teams · Psychological Safety — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Edmondson’s grid of psychological safety and standards, with the team moving into the learning zone',
  fallback: {
    image: '/scenes/building-high-performing-teams-psychological-safety.svg',
    alt: 'A two-by-two grid on the floor. Psychological safety runs from low on the left to high on the right; standards run from low at the front to high at the back. Front left is the grey apathy zone, front right the yellow comfort zone, back left the pink anxiety zone and back right the teal learning zone. The team, you in purple with Rosa and Mei in grey, stands in the learning zone. A faint copy of the team stands in the anxiety zone, where it started, with Mei see-through because she was hiding a mistake.',
  },
  initial: {
    camera: { position: [0, 7, 9], target: [0, 0, 0] },
    description:
      'A square grid of four tiles lies on the floor. You, the purple figure, stand in the middle with Rosa and Mei, two grey figures.',
  },
  steps: {
    'what-it-is': {
      camera: { position: [0, 5, 9], target: [0, 0, 1] },
      highlight: ['safety-axis'],
      keyTerm: 'Psychological safety',
      description:
        'An orange bar glows along the front of the grid, from left to right: psychological safety, from low to high. It is how safe the whole team feels to admit mistakes, ask questions and disagree.',
    },
    'safety-and-standards': {
      camera: { position: [0, 8, 7], target: [0, 0, 0] },
      highlight: ['tiles', 'standards-axis'],
      keyTerm: 'Safety and standards',
      description:
        'A second bar glows down the left side: standards, from low at the front to high at the back. The four tiles light up: apathy at front left, comfort at front right, anxiety at back left and the teal learning zone at back right, where safety and standards are both high.',
    },
    'why-people-stay-quiet': {
      camera: { position: [-2, 5, 6], target: [-1.6, 0.6, -1.6] },
      highlight: ['anxiety', 'mei'],
      keyTerm: 'The anxiety zone',
      description:
        'The team moves onto the pink anxiety zone: high standards, low safety. Mei fades until she is almost see-through. She has made a mistake and is keeping quiet about it, because speaking up feels too risky.',
    },
    'setting-the-stage': {
      camera: { position: [0, 5, 7], target: [0, 0.6, -1.6] },
      highlight: ['you'],
      keyTerm: 'Set the stage, invite people in',
      description:
        'You glow and step forward, owning up to a mistake of your own and asking the team a real question. The team starts to move right, towards more safety, and Mei becomes easier to see.',
    },
    'responding-well': {
      camera: { position: [2, 5, 6], target: [1.6, 0.6, -1.6] },
      highlight: ['learning', 'team'],
      keyTerm: 'The learning zone',
      description:
        'The team arrives on the teal learning zone, Mei fully visible beside Rosa. You thanked her for owning up, looked forward and kept the standard high. Safety and standards together.',
    },
  },
  hotspots: [],
});
