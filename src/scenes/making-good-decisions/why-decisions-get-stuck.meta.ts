import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Making Good Decisions · Why Decisions Get Stuck — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The Cynefin framework as four floor squares, with the brunch decision split across them',
  fallback: {
    image: '/scenes/making-good-decisions-why-decisions-get-stuck.svg',
    alt: 'Four coloured squares on the floor make a two-by-two grid, the Cynefin framework. Back left, complex (pink), holds three small test blocks: probe, sense, respond. Back right, complicated (yellow), holds an oven block: sense, analyse, respond. Front left, chaotic (orange), holds a flat puddle block: act, sense, respond. Front right, clear (teal), holds a milk block: sense, categorise, respond. A small purple square in the middle is confusion. The brunch decision, once one big purple block in the middle, has been split into three pieces, one each on clear, complicated and complex.',
  },
  initial: {
    camera: { position: [0, 8, 9], target: [0, 0, 0] },
    description:
      'Four coloured squares lie on the floor in a two-by-two grid, with a small purple square where they meet. One big purple block, the brunch decision, sits on the purple square. You, a purple figure, stand at the front.',
  },
  steps: {
    'why-decisions-stall': {
      camera: { position: [0, 5, 7], target: [0, 0.6, 0] },
      highlight: ['decision'],
      keyTerm: 'Stuck decision',
      description:
        'The big purple block, the brunch decision, glows in the middle of the grid. It hasn’t been sorted, so it sits where the four squares meet and goes nowhere.',
    },
    cynefin: {
      camera: { position: [0, 9, 7], target: [0, 0, 0] },
      highlight: ['clear', 'complicated', 'complex', 'chaotic'],
      keyTerm: 'Cynefin',
      description:
        'All four squares glow. Back left is complex (pink), back right is complicated (yellow), front left is chaotic (orange) and front right is clear (teal). The small purple square in the middle is confusion: not knowing which one you’re in.',
    },
    'clear-and-complicated': {
      camera: { position: [3, 6, 7], target: [1.4, 0.2, 0] },
      highlight: ['clear', 'complicated', 'milk', 'oven'],
      keyTerm: 'Best practice and good practice',
      description:
        'The two right-hand squares glow. A milk block sits on clear (teal): follow the known rule. An oven block sits on complicated (yellow): get an expert to analyse it. In both, the answer can be known.',
    },
    'complex-and-chaotic': {
      camera: { position: [-3, 6, 7], target: [-1.4, 0.2, 0] },
      highlight: ['complex', 'chaotic', 'probes', 'flood'],
      keyTerm: 'Probe and act',
      description:
        'The two left-hand squares glow. Three small test blocks sit on complex (pink): try something small and watch. A flat puddle block lies on chaotic (orange): act first to make things safe. In both, nobody can know the answer in advance.',
    },
    'sort-the-decision': {
      camera: { position: [0, 8, 8], target: [0, 0, 0] },
      highlight: ['pieces'],
      keyTerm: 'Split and sort',
      description:
        'The big brunch block splits into three pieces, which glow as they move out of the middle: hygiene rules onto clear, the oven onto complicated, and whether customers will come onto complex. Each part now gets its own approach.',
    },
  },
  hotspots: [],
});
