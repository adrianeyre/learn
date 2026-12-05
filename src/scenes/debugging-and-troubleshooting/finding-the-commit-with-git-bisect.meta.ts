import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Debugging & Troubleshooting · Finding the Commit with git bisect — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. The 30 commits after v1.0 stand in a line, oldest on the left.
 * Each test colours one side of the line: teal for good, pink for bad, until one yellow block is left, 849f275.
 */
export default defineSceneMeta({
  title:
    'A line of 31 commits from v1.0 to lesson-7-start, halved by git bisect: good commits turn teal, bad ones pink, until one commit, 849f275, is left',
  fallback: {
    image: '/scenes/debugging-and-troubleshooting-finding-the-commit-with-git-bisect.svg',
    alt: 'A row of 31 blocks, one per commit, oldest on the left: v1.0, then 30 commits up to lesson-7-start. Five numbered circles under the row mark the commits bisect tested, in order: 1 at 9a33c8c (good), 2 at adc277c (bad), 3 at 9702ca9 (bad), 4 at 849f275 (bad) and 5 at a298b5b (good). Every block from v1.0 to a298b5b is teal, for good; every block after 849f275, up to lesson-7-start, is pink, for bad. The 849f275 block itself is yellow, raised, outlined and labelled "first bad commit: 849f275 Tidy up loyalty.py". A caption reads: each test rules out half of what is left, so 30 commits take 5 tests.',
  },
  initial: {
    camera: { position: [0, 5, 12], target: [0, 0.3, 0] },
    description:
      'A line of 31 commits, oldest on the left: the v1.0 release, then 30 everyday commits up to lesson-7-start. Nobody knows yet which one broke the loyalty points.',
  },
  steps: {
    'it-used-to-work': {
      camera: { position: [0, 5, 12], target: [0, 0.3, 0] },
      highlight: ['ends'],
      keyTerm: 'Regression',
      description:
        'Two facts colour the ends: v1.0, on the left, is good (teal), and lesson-7-start, on the right, is bad (pink). The first bad commit is somewhere in the grey commits between.',
    },
    halving: {
      camera: { position: [0, 6, 11], target: [0, 0.3, 0] },
      highlight: ['test-1'],
      keyTerm: 'Halving',
      description:
        'The first test is in the middle, at 9a33c8c. It is good, so it and everything to its left turn teal: half of the suspects are gone after one test.',
    },
    'a-check-script': {
      camera: { position: [-1, 3.5, 7], target: [0, 0.6, 0] },
      highlight: ['check'],
      keyTerm: 'Exit code',
      description:
        'A small yellow block, the check script, hovers over the commit being tested. It answers with an exit code: 0 turns the commit teal, 1 turns it pink.',
    },
    'bisect-run': {
      camera: { position: [0, 5, 11], target: [0, 0.3, 0] },
      highlight: ['culprit'],
      keyTerm: 'git bisect run',
      description:
        'The check runs four more times on its own: adc277c bad, 9702ca9 bad, 849f275 bad, a298b5b good. Teal meets pink at one commit, which rises: 849f275, the first bad commit.',
    },
    'choose-the-check': {
      camera: { position: [3, 5, 10], target: [2, 0.3, 0] },
      highlight: ['wrong'],
      keyTerm: 'A check that fools you',
      description:
        'With the whole test suite as the check, every commit passes and turns teal. Only the last one, which was called bad at the start, is left to blame: the wrong commit.',
    },
    'read-the-commit': {
      camera: { position: [0.2, 2.5, 5], target: [0.2, 0.8, 0] },
      highlight: ['culprit'],
      keyTerm: 'Read the diff',
      description:
        'Back to the right answer. The camera moves in on 849f275, "Tidy up loyalty.py", whose diff swaps rounding down for rounding to the nearest pound.',
    },
    'when-to-bisect': {
      camera: { position: [0, 6, 12], target: [0, 0.3, 0] },
      highlight: ['culprit'],
      keyTerm: 'Good and bad',
      description:
        'The whole line: teal up to a298b5b, pink from 849f275 on. Five tests found one commit in thirty, and it works the same way for a thousand.',
    },
  },
  hotspots: [],
});
