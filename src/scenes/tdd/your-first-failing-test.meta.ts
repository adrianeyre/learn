import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Test-Driven Development · Your First Failing Test — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A loyalty card waiting for its first stamp, with a red cross over the empty slot',
  fallback: {
    image: '/scenes/tdd-your-first-failing-test.svg',
    alt: 'A purple loyalty card stands upright with eight empty stamp slots in two rows of four. A red cross covers the first slot, which is still empty, and a coffee cup waits beside the card. To the right, a test board shows two lights: a green light for the money test that passes, and a red light for the card test, labelled assert 0 == 1. Underneath, three steps read: error, the card file is missing; failure, the right reason, 0 stamps instead of 1; pass, one stamp.',
  },
  initial: {
    camera: { position: [0, 3, 9], target: [0.6, 1.5, 0] },
    description:
      'A see-through purple loyalty card with eight empty stamp slots stands beside a coffee cup. It is only an idea so far: no card code exists yet. A test board on the right has one green light, the money test from the last Lesson.',
  },
  steps: {
    'start-from-how-you-use-it': {
      camera: { position: [-1.5, 2.8, 7], target: [-0.3, 1.4, 0] },
      highlight: ['card', 'cup'],
      keyTerm: 'Start from how you use it',
      description:
        'The see-through card and the coffee cup glow. The first test is written from the outside: make a card, buy a drink, then check the card has one stamp.',
    },
    'how-pytest-finds-tests': {
      camera: { position: [3, 3, 7], target: [2.4, 1.5, 0] },
      highlight: ['board'],
      keyTerm: 'pytest',
      description:
        'The camera moves to the test board. pytest finds files and functions whose names start with test_, and gives each test a light: green for a pass, red for a failure, orange for an error.',
    },
    'an-error-is-not-a-failure': {
      camera: { position: [2, 3, 7.5], target: [1, 1.5, 0] },
      highlight: ['card-light'],
      keyTerm: 'Error',
      description:
        'The card fades to almost nothing, because its file does not exist. The card test light turns orange for an error, and the money light goes grey: pytest stopped while collecting, so no test ran at all.',
    },
    'fail-for-the-right-reason': {
      camera: { position: [-0.5, 2.6, 6.5], target: [-0.6, 1.8, 0] },
      highlight: ['cross', 'card-light'],
      keyTerm: 'Fail for the right reason',
      description:
        'The card is now solid: an empty LoyaltyCard exists. A red cross sits over the first slot, which is still empty, and the card test light turns red. The test ran and said: 0 stamps, but expected 1.',
    },
    'the-smallest-code-that-passes': {
      camera: { position: [0.5, 3, 7.5], target: [0.4, 1.5, 0] },
      highlight: ['stamp', 'card-light'],
      keyTerm: 'Green',
      description:
        'The red cross lifts away and an orange stamp drops into the first slot. Both lights on the test board are green: one line of code, adding one stamp, made the test pass.',
    },
  },
  hotspots: [
    {
      id: 'first-slot',
      label: 'The first stamp slot',
      explanation: 'The test checks this slot: after one drink, the card should have one stamp.',
      position: [-1.55, 2.2, 0.2],
    },
    {
      id: 'test-board',
      label: 'Test board',
      explanation: 'One light per test: green for a pass, red for a failure, orange for an error.',
      position: [3.2, 1.6, 0],
    },
  ],
});
