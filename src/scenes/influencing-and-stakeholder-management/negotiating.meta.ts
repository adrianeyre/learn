import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Influencing & Stakeholder Management · Negotiating — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A negotiation over the café’s milk: positions, interests, shared options, a fair standard and each side’s BATNA',
  fallback: {
    image: '/scenes/influencing-and-stakeholder-management-negotiating.svg',
    alt: 'A grey table with the café, two teal figures, and the milk supplier, one orange figure, now standing side by side in front of it. Behind them, two tall see-through pillars are the old positions: daily deliveries at the old price, and 15% more with three drops a week. Beside each pillar, small solid blocks are the interests underneath: fresh milk every morning and a cost the café can plan; covering fuel and a fuller van. On the table sit the shared problem, three purple options such as oat milk on the quiet days, and a long yellow ruler, the fair standard. Far off to each side sits each side’s BATNA: another dairy for the café, another customer for the supplier.',
  },
  initial: {
    camera: { position: [0, 6, 8], target: [0, 0.5, 0] },
    description:
      'Two teal figures, the café, stand on the left of a grey table, and one orange figure, the milk supplier, stands on the right. In front of each side rises a tall pillar: what each says it wants.',
  },
  steps: {
    'positions-and-interests': {
      camera: { position: [0, 4.5, 7], target: [0, 0.6, 0] },
      highlight: ['interests'],
      keyTerm: 'Positions and interests',
      description:
        'The tall pillars, the positions, fade to glass. Beside each, two small blocks rise and glow: the interests underneath. For the café, fresh milk every morning and a cost it can plan. For the supplier, covering fuel and a fuller van.',
    },
    'people-and-problem': {
      camera: { position: [0, 4, 7], target: [0, 0.8, 0.5] },
      highlight: ['people', 'problem'],
      keyTerm: 'Same side of the table',
      description:
        'The supplier walks round and stands beside the café, in front of the table. A purple block, the shared problem, appears on the table between them. It is the two sides together against the problem.',
    },
    'options-for-mutual-gain': {
      camera: { position: [0, 5, 5], target: [0, 0.8, 0] },
      highlight: ['options'],
      keyTerm: 'Options for mutual gain',
      description:
        'Three small purple options appear in a row on the table: bigger drops three days a week, oat milk on the quiet days, and a twelve-month agreement. Each meets interests on both sides.',
    },
    'fair-standards': {
      camera: { position: [0, 4, 5], target: [0, 0.7, 0.4] },
      highlight: ['standard'],
      keyTerm: 'Fair standards',
      description:
        'A long yellow ruler lies across the table: a fair standard, such as the supplier’s published price list. Both sides measure the price against it instead of pulling against each other.',
    },
    'know-your-batna': {
      camera: { position: [0, 7, 9], target: [0, 0, -0.8] },
      highlight: ['batna'],
      keyTerm: 'BATNA',
      description:
        'Far off to each side, a block glows: each side’s best alternative if they can’t agree. For the café, another dairy that delivers after the rush. For the supplier, finding another customer for the route. A deal is worth taking if it beats your BATNA.',
    },
  },
  hotspots: [],
});
