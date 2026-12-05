import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Git · Rebasing — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: "A branch's commits replayed one by one onto the tip of main",
  fallback: {
    image: '/scenes/git-rebasing.svg',
    alt: 'Before: a row of main commits, with a loyalty card branch of two commits forking off an older commit called the base. After: the two branch commits have been replayed, one by one, onto the tip of main, making one straight line. The replayed commits have new ids, and the old ones are left faded behind.',
  },
  initial: {
    camera: { position: [0, 5, 9], target: [0, 0.4, -0.6] },
    description:
      'A row of teal cubes, the commits on main, runs from left to right. Two orange cubes, the loyalty card branch, sit on a second row behind, forking off the grey base cube on the left.',
  },
  steps: {
    'the-base': {
      camera: { position: [-2, 4.5, 7.5], target: [-2, 0.4, -0.6] },
      highlight: ['base'],
      keyTerm: 'Base',
      description:
        'The grey cube on the left is the base: the commit the branch started from. The two orange branch commits grow from it on a back row, while teal main commits carry on along the front row.',
    },
    'see-the-fork': {
      camera: { position: [0, 5, 9], target: [0, 0.4, -0.6] },
      highlight: ['branch', 'main'],
      keyTerm: 'Fork',
      description:
        'The history forks at the grey base. The front row of teal main commits ends with a yellow main label. The back row holds the two orange branch commits, topped by a pink branch label.',
    },
    'replay-the-commits': {
      camera: { position: [1, 5, 9], target: [0.5, 0.4, -0.4] },
      highlight: ['replayed'],
      keyTerm: 'Replay',
      description:
        'One at a time, a purple copy of each orange commit lifts off the back row and lands on the end of the front row, after the last teal commit. The pink branch label moves with them.',
    },
    'new-commit-ids': {
      camera: { position: [1, 5, 9], target: [0.5, 0.4, -0.4] },
      highlight: ['replayed', 'main'],
      keyTerm: 'New commit',
      description:
        'The front row is now one straight line ending in the two purple replayed commits. The old orange commits are left as faded ghosts on the back row. The yellow main label slides forward to the newest purple commit: a fast-forward.',
    },
    'rebase-or-merge': {
      camera: { position: [0, 6.5, 10], target: [0, 0.2, -1.6] },
      highlight: ['straight-line', 'merge-commit'],
      keyTerm: 'Rebase or merge',
      description:
        'Two histories side by side. In front, the rebased history: one straight line of commits. Behind, the merged history: the fork is kept, and a large pink merge commit joins the two rows.',
    },
    'stop-and-abort': {
      camera: { position: [1.5, 4.5, 8], target: [1, 0.8, -0.4] },
      highlight: ['conflict'],
      keyTerm: 'Conflict',
      description:
        'A replayed commit hangs in the air above the end of the line, blocked by a yellow barrier: the rebase has stopped with a conflict. Aborting puts the branch back where it was.',
    },
  },
  hotspots: [
    {
      id: 'base',
      label: 'Base',
      explanation:
        'The commit the loyalty card branch started from, 64edb78 Add toast. Rebasing changes a branch so it starts from a newer commit instead.',
      position: [-3, 0.9, 0],
    },
    {
      id: 'replayed-commits',
      label: 'Replayed commits',
      explanation:
        'Copies of the branch commits, applied one by one on top of main. They have the same messages but new ids, because they have a new parent and a new time.',
      position: [1.5, 0.9, 0],
    },
    {
      id: 'old-commits',
      label: 'Old commits',
      explanation:
        'The original commits, b9f8968 and becc7c7. No branch points at them after the rebase, so Git tidies them away later. Only rebase commits nobody else has.',
      position: [-1.5, 0.9, -1.8],
    },
  ],
});
