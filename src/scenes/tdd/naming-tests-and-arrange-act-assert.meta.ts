import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Test-Driven Development · Naming Tests & Arrange-Act-Assert — Scene data (no
 * Three.js): per-Step camera and descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A coffee cup passing along three trays labelled Arrange, Act and Assert, under a name sign',
  fallback: {
    image: '/scenes/tdd-naming-tests-and-arrange-act-assert.svg',
    alt: 'Left: before. A grey name sign reading only test_1 hangs over one cluttered tray piled with three coffee cups, several acts and asserts jumbled together. Right: after. A yellow name sign reading test_redeeming_a_free_drink_uses_it_up hangs over a counter with three trays in a row, labelled Arrange, Act and Assert, with a gap between each. One coffee cup moves from the Arrange tray to the Act tray and on to the Assert tray.',
  },
  initial: {
    camera: { position: [0, 4.5, 9], target: [0, 1, 0] },
    description:
      'A long counter holds three trays in a row: orange for Arrange, teal for Act and purple for Assert. A pink coffee cup waits on the Arrange tray, a yellow name sign hangs above the counter, and two small counters at the back each hold a cup of their own.',
  },
  steps: {
    'names-that-say-nothing': {
      camera: { position: [1.5, 5, 7.5], target: [0, 1, 0] },
      highlight: ['clutter', 'sign'],
      keyTerm: 'test_1',
      description:
        'The name sign above the counter is grey and blank, like a test called test_1. Three cups are piled together on the middle tray: several acts and asserts jumbled into one test, so nobody can tell what it checks.',
    },
    'name-the-behaviour': {
      camera: { position: [0, 4, 7], target: [0, 2.2, 0] },
      highlight: ['sign'],
      keyTerm: 'Behaviour',
      description:
        'The name sign lights up yellow. It now names one behaviour, such as "redeeming a free drink uses it up", so anyone walking past knows what this counter should check, even though the cups below are still piled together.',
    },
    'one-behaviour-per-test': {
      camera: { position: [0, 6, 8], target: [0, 0.8, -1] },
      highlight: ['other-tests'],
      keyTerm: 'One behaviour per test',
      description:
        'The extra cups leave the counter. Each moves to a small counter of its own at the back, one behaviour per test, so a failure points at one thing. One cup stays on the Arrange tray.',
    },
    'arrange-act-assert': {
      camera: { position: [-1.5, 3.5, 7], target: [0, 1, 0] },
      highlight: ['arrange', 'act', 'assert', 'cup'],
      keyTerm: 'Arrange-Act-Assert',
      description:
        'The cup moves from the orange Arrange tray to the teal Act tray, on its way to the purple Assert tray. Each part has its own tray, with a gap between them like the blank lines in a test.',
    },
    'names-that-tell-you': {
      camera: { position: [2.5, 4, 7], target: [1, 1.6, 0] },
      highlight: ['sign', 'failed'],
      keyTerm: 'Test as spec',
      description:
        'The cup reaches the purple Assert tray and a red light comes on: the test has failed. The yellow name sign above says exactly which behaviour broke, without anyone looking at the trays.',
    },
  },
  hotspots: [],
});
