import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Managing Performance · What Good Performance Looks Like — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The AMO model as a table on three legs, ability, motivation and opportunity, holding up performance',
  fallback: {
    image: '/scenes/managing-performance-what-good-performance-looks-like.svg',
    alt: 'A table top labelled performance, split into two halves, results and behaviour, held up by three legs: a teal leg labelled ability, a yellow leg labelled motivation and a pink leg labelled opportunity. A grey block labelled interruptions leans against the opportunity leg. An orange marker above the table is labelled what good looks like. Kwame, a grey figure, stands in front of the table.',
  },
  initial: {
    camera: { position: [0, 4.5, 9], target: [0, 1.2, 0] },
    description:
      'A table stands on the floor, held up by three coloured legs: teal, yellow and pink. Kwame, a grey figure, stands in front of it.',
  },
  steps: {
    'what-performance-means': {
      camera: { position: [0, 6, 7], target: [0, 1.8, 0] },
      highlight: ['top'],
      keyTerm: 'Results and behaviour',
      description:
        'The table top glows. It is performance, and it has two halves: a purple half for results, what someone achieves, and an orange half for behaviour, how they go about it.',
    },
    'the-amo-model': {
      camera: { position: [0, 3.5, 8], target: [0, 1, 0] },
      highlight: ['legs'],
      keyTerm: 'AMO',
      description:
        'All three legs glow: teal for ability, yellow for motivation and pink for opportunity. The table only stands when all three are there.',
    },
    ability: {
      camera: { position: [-3, 3, 6], target: [-1.6, 0.9, 0] },
      highlight: ['ability'],
      keyTerm: 'Ability',
      description:
        'The teal leg glows: ability. Can they do it? Skill and knowledge, built by training, showing and practice.',
    },
    motivation: {
      camera: { position: [0, 3, 6], target: [0, 0.9, 0] },
      highlight: ['motivation'],
      keyTerm: 'Motivation',
      description:
        'The yellow leg glows: motivation. Do they want to? It grows when people know why the work matters, are noticed and are treated fairly.',
    },
    opportunity: {
      camera: { position: [3, 3, 6], target: [1.6, 0.9, 0] },
      highlight: ['opportunity', 'obstacle'],
      keyTerm: 'Opportunity',
      description:
        'The pink leg glows: opportunity. Does the work let them? A grey block, interruptions, leans against it. Time, tools, information and authority are often in the manager’s control.',
    },
    'describing-good': {
      camera: { position: [0, 5, 8.5], target: [0, 1.8, 0] },
      highlight: ['good', 'kwame'],
      keyTerm: 'What good looks like',
      description:
        'The interruptions are gone. An orange marker rises above the table: what good looks like, agreed with Kwame and written down. Kwame glows.',
    },
  },
  hotspots: [],
});
