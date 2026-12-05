import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Influencing & Stakeholder Management · Mapping Your Stakeholders — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A power/interest grid filling with the stakeholders for the café’s catering orders',
  fallback: {
    image: '/scenes/influencing-and-stakeholder-management-mapping-your-stakeholders.svg',
    alt: 'A power/interest grid of four coloured squares, with power rising from front to back and interest rising from left to right. Back right, orange, manage closely: Martin and Rosa, who has just moved there. Back left, yellow, keep satisfied: the milk supplier. Front right, teal, keep informed: Tomasz, regulars and office managers. Front left, grey, monitor: passers-by. A small pink plan marker sits in each square.',
  },
  initial: {
    camera: { position: [-1, 7, 9], target: [-1.5, 0, 0] },
    description:
      'Seven small purple figures stand in a loose group on an empty floor. They are the people affected by the café’s new catering orders, not yet sorted.',
  },
  steps: {
    'who-are-your-stakeholders': {
      camera: { position: [-3, 5, 6], target: [-4.5, 0.5, 0.2] },
      highlight: ['stakeholders'],
      keyTerm: 'Stakeholders',
      description:
        'The seven figures glow: Martin, Rosa, Tomasz, the milk supplier, regulars, office managers and passers-by. Everyone the catering orders affect, or who could affect them, is on the list.',
    },
    'power-and-interest': {
      camera: { position: [0, 8, 8], target: [0, 0, 0] },
      highlight: ['axes'],
      keyTerm: 'Power and interest',
      description:
        'Two purple bars glow along the edges of a new grid. Power rises from the front to the back, and interest rises from left to right. Each figure walks to the square that matches how much power and interest they have.',
    },
    'four-ways-to-involve': {
      camera: { position: [0, 9, 7], target: [0, 0, 0] },
      highlight: ['tiles'],
      keyTerm: 'Manage, satisfy, inform, monitor',
      description:
        'The four squares glow. Back right, orange: manage closely, with Martin. Back left, yellow: keep satisfied, with the milk supplier and Rosa. Front right, teal: keep informed, with Tomasz, regulars and office managers. Front left, grey: monitor, with passers-by.',
    },
    'plan-for-each': {
      camera: { position: [1, 7, 8], target: [0, 0, 0] },
      highlight: ['plans'],
      keyTerm: 'A plan for each',
      description:
        'A small pink plan marker drops into each square: what the people there need, how and when you will involve them, and who will lead it.',
    },
    'maps-change': {
      camera: { position: [-1, 6, 6], target: [0, 0, -1.3] },
      highlight: ['rosa'],
      keyTerm: 'Maps change',
      description:
        'Rosa glows and walks from the yellow square to the orange one. When she hears the first big order is on a Saturday morning, her interest jumps, and she moves to manage closely.',
    },
  },
  hotspots: [],
});
