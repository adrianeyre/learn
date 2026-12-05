import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Test-Driven Development · Why Test First? — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A developer walking a tightrope, first with no net and then over a safety net woven from tests',
  fallback: {
    image: '/scenes/tdd-why-test-first.svg',
    alt: 'Left: no tests. A developer walks a tightrope between two posts with nothing underneath, and slips at the spot marked 8 stamps. Right: with tests. The same tightrope has a safety net below it made of four tiles, one per test: 0 stamps, 7 stamps, 8 stamps and 16 stamps. The 8 stamps tile is red because that test fails, and it catches the developer before they hit the ground.',
  },
  initial: {
    camera: { position: [0, 4.5, 10], target: [0, 2, 0] },
    description:
      'Two grey posts stand on the floor with a yellow tightrope stretched between them. A small purple developer with an orange head waits on top of the left post.',
  },
  steps: {
    'what-is-a-test': {
      camera: { position: [-2, 3, 7], target: [-2, 1, 1] },
      highlight: ['test'],
      keyTerm: 'Automated test',
      description:
        'In front of the left post lies one teal tile: a single automated test. It checks one thing about the code, the same way every time.',
    },
    'get-the-practice-repo': {
      camera: { position: [0, 4.5, 10], target: [0, 2, 0] },
      highlight: ['posts', 'rope'],
      keyTerm: 'Practice Repository',
      description:
        'The two grey posts and the yellow rope light up: the setting for the whole Course. The developer stands ready on the left post.',
    },
    'code-without-a-net': {
      camera: { position: [3, 3.5, 8], target: [0, 1.6, 0] },
      highlight: ['developer'],
      keyTerm: 'No safety net',
      description:
        'The developer has walked out to the middle of the rope and slipped. They are dropping below the rope, and there is nothing between them and the floor.',
    },
    'a-net-of-tests': {
      camera: { position: [2, 4, 8], target: [0, 1, 0] },
      highlight: ['net', 'failing-test'],
      keyTerm: 'Test suite',
      description:
        'A net of four tiles now hangs under the rope, one tile for each test. Three are teal. The third, for 8 stamps, is pink because that test fails, and it has caught the developer just above it.',
    },
    'test-first': {
      camera: { position: [-3, 4, 8], target: [-1, 1.5, 0] },
      highlight: ['net'],
      keyTerm: 'Test-Driven Development',
      description:
        'The developer is back on the left post. This time the net of teal tiles is already in place before they take a single step out onto the rope.',
    },
    'why-it-pays': {
      camera: { position: [3, 4, 8], target: [1.5, 2, 0] },
      highlight: ['developer'],
      keyTerm: 'Safety net for change',
      description:
        'With the net underneath, the developer walks confidently along the rope and is nearly at the right post.',
    },
    'the-honest-costs': {
      camera: { position: [0, 4.5, 9], target: [0, 1.2, 0] },
      highlight: ['weaving'],
      keyTerm: 'Practice',
      description:
        'The net is still being woven: three tiles hang under the rope and a fourth waits on the floor to be added. The developer has only just stepped off the left post. Building the net takes time at first.',
    },
  },
  hotspots: [
    {
      id: 'tightrope',
      label: 'Tightrope',
      explanation: 'Changing code: every step is a change, and any step could slip.',
      position: [0, 3, 0],
    },
    {
      id: 'safety-net',
      label: 'Safety net of tests',
      explanation:
        'Each tile is one automated test. Together they catch a mistake the moment it happens, long before a customer does.',
      position: [0, 1, 0],
    },
  ],
});
