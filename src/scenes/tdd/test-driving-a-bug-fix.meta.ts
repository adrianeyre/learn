import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Test-Driven Development · Test-Driving a Bug Fix — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A bug caught under a glass by a failing test, then released as the test turns green',
  fallback: {
    image: '/scenes/tdd-test-driving-a-bug-fix.svg',
    alt: 'Three panels. First: a bug crawls across the loyalty card next to a yellow bug report, while the test light is still green. Second: a glass, the new test, has come down over the bug and the test light is red. Third: the bug has been let go outside the card, the test light is green, and the empty glass stays on the card as a regression test.',
  },
  initial: {
    camera: { position: [0, 4.5, 8], target: [0, 0.6, 0] },
    description:
      'A wide purple board, the loyalty card, lies on the floor. A dark bug sits on it. Beside the card, a test light on a post glows green.',
  },
  steps: {
    'a-bug-report': {
      camera: { position: [2, 4, 7], target: [0.3, 0.5, 0] },
      highlight: ['bug', 'report'],
      keyTerm: 'Bug report',
      description:
        'A dark bug crawls across the purple loyalty card. A yellow sheet of paper, the bug report, lies beside it. The test light is still green: no test notices the bug.',
    },
    'reproduce-it-first': {
      camera: { position: [0, 4.5, 7], target: [0, 0.8, 0] },
      highlight: ['glass'],
      keyTerm: 'Reproduce',
      description:
        'A clear glass, the new test, comes down from above and lands over the bug, trapping it exactly where the report said it would be.',
    },
    'fail-for-the-reported-reason': {
      camera: { position: [-2, 3.5, 6], target: [0, 0.6, 0] },
      highlight: ['glass', 'light'],
      keyTerm: 'Red test',
      description:
        'The test light turns red. The bug is caught under the glass, for the reason in the report: you can see it in there.',
    },
    'the-smallest-fix': {
      camera: { position: [2, 4.5, 8], target: [1.5, 0.6, 0] },
      highlight: ['light'],
      keyTerm: 'Green test',
      description:
        'The bug is let go off the edge of the card and scuttles away. The test light turns green. The glass stays where it was.',
    },
    'why-did-the-tests-miss-it': {
      camera: { position: [0, 5.5, 8], target: [0, 0.4, 0] },
      highlight: ['glass'],
      keyTerm: 'Regression test',
      description:
        'The empty glass stays on the card for good, guarding the spot. If the bug ever crawls back, it is caught at once and the light turns red again.',
    },
  },
  hotspots: [
    {
      id: 'glass',
      label: 'The new test',
      explanation: 'A failing test that reproduces bug 42: a card with 7 stamps buying a round of 3.',
      position: [0, 0.8, 0],
    },
    {
      id: 'light',
      label: 'Test light',
      explanation: 'Red while a test fails, green when every test passes.',
      position: [-3, 1.6, -1],
    },
  ],
});
