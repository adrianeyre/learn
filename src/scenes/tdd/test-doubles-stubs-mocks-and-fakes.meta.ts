import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Test-Driven Development · Test Doubles: Stubs, Mocks & Fakes — Scene data
 * (no Three.js): per-Step camera and descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: "Stand-ins taking the places of the till's real devices: a stub, a mock and a fake",
  fallback: {
    image: '/scenes/tdd-test-doubles-stubs-mocks-and-fakes.svg',
    alt: 'The café till with three places on it: card reader, card store and text messages. The real card reader stands to one side with a red light: no card reader connected. In its place on the till is an orange cardboard cut-out, the stub, with a speech bubble saying card-42. In the text messages place is a teal stand-in holding a clipboard with one call written on it, the mock. In the card store place is a purple toy box with real cards inside, the fake. A real pink loyalty card sits on the till between them, not replaced.',
  },
  initial: {
    camera: { position: [0, 4.5, 9], target: [0, 1, 0.5] },
    description:
      'The café till is a long grey counter. The real card reader sits on its left end. In front of the till wait three stand-ins: a flat orange cardboard cut-out, a teal figure holding a yellow clipboard, and a purple toy box.',
  },
  steps: {
    'devices-you-cannot-test': {
      camera: { position: [-2.5, 3.5, 6], target: [-2, 1.2, 0] },
      highlight: ['real-reader'],
      keyTerm: 'Collaborator',
      description:
        "The real card reader on the till glows with a red light: no card reader connected. The card store's place in the middle is empty, and so is the text messages place on the right. None of the real things can come into a test.",
    },
    'stand-ins': {
      camera: { position: [0, 3.5, 8], target: [0, 0.8, 2] },
      highlight: ['stub', 'mock', 'fake'],
      keyTerm: 'Test double',
      description:
        'The three stand-ins step up to the front of the till, like stunt doubles waiting for their scene. Each only has to look like the real thing from where the code is standing.',
    },
    stubs: {
      camera: { position: [-3, 3.5, 6], target: [-2, 1.2, 0] },
      highlight: ['stub'],
      keyTerm: 'Stub',
      description:
        "The real card reader steps aside, and the orange cardboard cut-out takes its place on the till. It gives the same canned answer, card-42, every time it's asked.",
    },
    mocks: {
      camera: { position: [3, 3.5, 6], target: [2, 1.2, 0] },
      highlight: ['mock', 'clipboard'],
      keyTerm: 'Mock',
      description:
        'The teal stand-in takes the text messages place on the right. On its yellow clipboard it writes down one line for the one call made to it, so the test can check that exactly one text was sent.',
    },
    fakes: {
      camera: { position: [0, 4, 6], target: [0, 1.2, 0] },
      highlight: ['fake'],
      keyTerm: 'Fake',
      description:
        'The purple toy box takes the card store place in the middle. Small cards really go into it and come back out: a small, working store, kept in memory instead of a database.',
    },
    'use-doubles-well': {
      camera: { position: [0, 5, 8], target: [0, 1, 0] },
      highlight: ['real-card'],
      keyTerm: "Don't double everything",
      description:
        'All three stand-ins are in place on the till. The pink loyalty card between them is the real one, not a stand-in: it is plain, fast Python, so the tests use it as it is.',
    },
  },
  hotspots: [],
});
