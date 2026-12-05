import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Git · History & Investigation — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A row of commits searched with log, diff, blame and bisect to find the one that broke the menu',
  fallback: {
    image: '/scenes/git-history-and-investigation.svg',
    alt: 'A row of eight commits from the good v1.0 tag on the left to main on the right. Git bisect tests the middle commit first, marks it bad, then tests the one before it, marks it good, and names "Tidy the menu layout" as the first bad commit.',
  },
  initial: {
    camera: { position: [0, 4, 9], target: [0, 0.5, 0] },
    description:
      'Eight grey cubes stand in a row on the floor, joined by a thin rod. Each cube is a commit; the oldest, marked by a small teal v1.0 flag, is on the left and the newest, main, is on the right.',
  },
  steps: {
    'a-bug-report': {
      camera: { position: [3, 3.5, 7], target: [3, 0.5, 0] },
      highlight: ['main', 'warning'],
      keyTerm: 'Bug',
      description:
        'The newest commit on the right, main, is lit up. A pink warning block floats above it: the menu check fails there.',
    },
    'read-the-log': {
      camera: { position: [0, 5, 9.5], target: [0, 0.5, 0] },
      highlight: ['commits'],
      keyTerm: 'Log',
      description:
        'Every commit in the row is lit up, from main on the right back to the oldest on the left, the way git log reads the history newest first.',
    },
    'compare-with-diff': {
      camera: { position: [0, 4.5, 9], target: [0, 0.8, 0] },
      highlight: ['v1-0', 'main', 'diff'],
      keyTerm: 'Diff',
      description:
        'Only the two ends are lit: the teal v1.0 commit on the left and main on the right. A yellow bridge arches between them, standing for the differences git diff finds.',
    },
    blame: {
      camera: { position: [1.5, 3.5, 8], target: [0, 1, 1] },
      highlight: ['tea-line', 'bad-commit'],
      keyTerm: 'Blame',
      description:
        'In front of the row stands the menu file as a stack of seven yellow line slabs. The tea line is orange and lit, and so is the commit it points to, the fourth from the left: Tidy the menu layout.',
    },
    'bisect-by-hand': {
      camera: { position: [0, 5.5, 9], target: [0, 0.5, 0] },
      highlight: ['midpoint'],
      keyTerm: 'Bisect',
      description:
        'The v1.0 commit on the left is teal for good and main on the right is pink for bad. Git picks the commit halfway between and lifts it up to be tested. It turns pink, so every commit to its right drops out of the search.',
    },
    'bisect-run': {
      camera: { position: [-1, 3.5, 6.5], target: [-0.6, 1, 0] },
      highlight: ['bad-commit'],
      keyTerm: 'First bad commit',
      description:
        'The commits up to Add flat white are teal for good and the rest are pink for bad. The first pink commit, Tidy the menu layout, rises high above the row and glows: bisect has found it.',
    },
  },
  hotspots: [
    {
      id: 'good-tag',
      label: 'The v1.0 tag',
      explanation:
        'A tag on an older commit where the menu check passed. Bisect needs one good commit like this to start from.',
      position: [-4.2, 1, 0],
    },
    {
      id: 'main-tip',
      label: 'The tip of main',
      explanation: 'The newest commit, where the check fails. It is the bad end of the search.',
      position: [4.2, 1, 0],
    },
    {
      id: 'first-bad',
      label: 'The first bad commit',
      explanation:
        'Tidy the menu layout (b6ea9b8) changed the tea price from 2.00 to 2.0O. git blame and git bisect both lead here.',
      position: [-0.6, 1, 0],
    },
  ],
});
