import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Test-Driven Development · Small Steps & Triangulation — Scene data (no
 * Three.js): per-Step camera and descriptions, Hotspots and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title: 'Crossing a stream on stepping stones, where each stone is a test',
  fallback: {
    image: '/scenes/tdd-small-steps-and-triangulation.svg',
    alt: 'A stream runs between two banks. A walker crosses on a line of stepping stones, each one a test. The first stone, labelled 8 drinks earn 1, starts as a see-through fake. A second stone, labelled 16 drinks earn 2, sits beside it, and a dashed yellow line through both stones shows the path they pin down together: a free drink for every 8 stamps. On the near bank, a test list names the examples still to cross.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 0.5, 0] },
    description:
      'A teal stream runs between two grey banks. A pink walker stands on the near bank, on the left. There are no stones yet.',
  },
  steps: {
    'why-small-steps': {
      camera: { position: [0, 4.5, 9], target: [0, 0.5, 0] },
      highlight: ['stones'],
      keyTerm: 'Small steps',
      description:
        'Five small stones appear across the stream, a short hop apart. Each stone is one small, tested step, so the walker never has to leap the whole stream.',
    },
    'a-test-list': {
      camera: { position: [-4, 3.5, 7], target: [-4.5, 1, 0] },
      highlight: ['list'],
      keyTerm: 'Test list',
      description:
        'On the near bank stands a yellow board with four lines: the test list. Each line is an example still to cross: 7 drinks, 8 drinks, 16 drinks, and stamps starting again.',
    },
    'fake-it': {
      camera: { position: [-2, 3.5, 7], target: [-2.6, 0.5, 0] },
      highlight: ['fake-stone'],
      keyTerm: 'Fake It',
      description:
        'One orange stone appears, but it is see-through: a fake. The walker hops onto it, and it holds for now. It answers exactly one example: 8 drinks earn 1 free drink.',
    },
    triangulate: {
      camera: { position: [-1.5, 4.5, 7.5], target: [-1.5, 0.5, 0] },
      highlight: ['fake-stone', 'second-stone', 'path'],
      keyTerm: 'Triangulate',
      description:
        'A second, violet stone lands beside the first: 16 drinks earn 2. The first stone turns solid, and a yellow path runs through both stones and on across the stream. Two examples pin down the real rule.',
    },
    'obvious-implementation': {
      camera: { position: [0.5, 4.5, 8], target: [0, 0.5, 0] },
      highlight: ['walker'],
      keyTerm: 'Obvious Implementation',
      description:
        'Where the way ahead is clear, the walker takes one long stride over a wide gap, landing on a stone near the far bank.',
    },
    'changing-gear': {
      camera: { position: [0, 5.5, 10], target: [0, 0.5, 0] },
      highlight: ['stones', 'walker'],
      keyTerm: 'Changing gear',
      description:
        'Every stone is now in place, some close together where the going was tricky and some far apart where it was easy. The walker reaches the far bank.',
    },
  },
  hotspots: [
    {
      id: 'stones',
      label: 'Stepping stones',
      explanation: 'Each stone is one test: a small, safe step from green to green.',
      position: [0, 0.5, 0],
    },
    {
      id: 'test-list',
      label: 'Test list',
      explanation: 'The examples still to cover. Pick the next simplest one, and add new ideas here.',
      position: [-4.6, 1.6, -0.6],
    },
  ],
});
