import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Design Patterns · Choosing a Pattern & Avoiding Pattern Overload — Scene data (no Three.js):
 * per-Step camera and descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A simple coffee machine buried under needless pattern scaffolding, then stripped back to what it needs',
  fallback: {
    image: '/scenes/design-patterns-choosing-a-pattern-and-avoiding-pattern-overload.svg',
    alt: 'Two panels joined by an arrow. Overload: a small grey coffee machine with an orange cup is buried inside purple scaffolding, layers of see-through boxes and a pink block perched on top, labelled Strategy, Observer, Abstract Factory and Singleton, 75 lines. Just enough: the same coffee machine and cup stand on their own with the scaffolding gone, 7 lines. Under both, a green tick says the same test passes.',
  },
  initial: {
    camera: { position: [0, 4, 10], target: [0, 1, 0] },
    description:
      'A small grey coffee machine stands in the middle with an orange cup in front. Behind it, a shelf holds seven coloured blocks: the seven patterns from the Course.',
  },
  steps: {
    'start-from-the-problem': {
      camera: { position: [1.5, 3, 7], target: [0.5, 0.8, 0] },
      highlight: ['problem'],
      keyTerm: 'Problem first',
      description:
        'A pink block appears beside the coffee machine: a real problem in the code, said in one sentence. The patterns stay on their shelf until there is a problem for one of them to solve.',
    },
    'a-map-from-problem-to-pattern': {
      camera: { position: [0.5, 4, 8], target: [0.5, 0.8, -0.8] },
      highlight: ['problem', 'match'],
      keyTerm: 'Problem to pattern',
      description:
        'One block, the one that fits, slides off the shelf and lands next to the pink problem. The other six stay where they are: the problem chose the pattern, not the other way round.',
    },
    'signs-of-pattern-overload': {
      camera: { position: [0, 4.5, 8.5], target: [0, 1.5, 0] },
      highlight: ['scaffolding'],
      keyTerm: 'Pattern overload',
      description:
        'Purple scaffolding goes up all around the coffee machine: posts, layers of see-through boxes and a pink block perched on top. It’s Strategy, Observer, Abstract Factory and Singleton, each "in case". The machine inside is the same small machine.',
    },
    'yagni-kiss-and-the-rule-of-three': {
      camera: { position: [0, 3.5, 7.5], target: [0, 0.8, 0] },
      highlight: ['machine'],
      keyTerm: 'YAGNI and KISS',
      description:
        'The scaffolding comes down and is stacked neatly out of the way on the left. The coffee machine stands on its own again, and the cup still fills: the same job, the same test, far less to read.',
    },
    'refactor-towards-and-away': {
      camera: { position: [0.5, 3.5, 7.5], target: [0.5, 0.6, 0.5] },
      highlight: ['cups', 'attached'],
      keyTerm: 'Rule of three',
      description:
        'Three cups now stand in a row: the third similar case has turned up. Only now does one pattern block clip onto the side of the machine. If the cups go away, it can come off again.',
    },
    'patterns-as-vocabulary': {
      camera: { position: [0, 4, 9.5], target: [0, 1, -0.5] },
      highlight: ['people', 'pattern-shelf'],
      keyTerm: 'Shared vocabulary',
      description:
        'Two grey figures stand either side of the machine with a yellow speech tile between them, and the shelf of seven patterns lights up. A pattern name says a whole design in one word.',
    },
  },
  hotspots: [],
});
