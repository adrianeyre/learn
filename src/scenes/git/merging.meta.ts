import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Git · Merging — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A fast-forward sliding a label forward, and a merge commit joining two branches',
  fallback: {
    image: '/scenes/git-merging.svg',
    alt: 'Left: a fast-forward. The main label slides forward along a straight line to the add-milk commit, and no new commit is made. Right: a merge commit. Two lines of commits, main and feature/specials, split at the merge base and join again at a new merge commit with two parents.',
  },
  initial: {
    camera: { position: [0, 5, 9], target: [0, 0.8, -0.8] },
    description:
      'A row of grey commit cubes on main, with a purple main label on the newest. An orange side line, feature/specials, splits off earlier and has two commits of its own.',
  },
  steps: {
    'what-merging-does': {
      camera: { position: [0, 5, 9], target: [0, 0.8, -0.8] },
      highlight: ['main', 'specials'],
      keyTerm: 'Merge',
      description:
        'Two lines of work. The grey main line ends under the purple main label, with the yellow HEAD marker above it. The orange feature/specials line splits off earlier and ends under its own orange label.',
    },
    'fast-forward': {
      camera: { position: [3, 4.5, 6.5], target: [1.5, 1, 0] },
      highlight: ['main', 'milk-commit'],
      keyTerm: 'Fast-forward',
      description:
        'A teal add-milk commit sits straight ahead of main. The purple main label and the yellow HEAD marker slide forward onto it, joining the teal add-milk label. No new commit appears.',
    },
    'three-way-merge': {
      camera: { position: [4, 5, 7], target: [1.5, 0.6, -1] },
      highlight: ['merge-commit', 'merge-base'],
      keyTerm: 'Merge commit',
      description:
        'A larger pink cube, the merge commit, appears at the right where the two lines meet. The purple main label and HEAD move onto it. The commit where the lines first split, the merge base, glows too.',
    },
    'two-parents': {
      camera: { position: [5, 4, 4.5], target: [2.5, 0.5, -1] },
      highlight: ['parents'],
      keyTerm: 'Parent',
      description:
        'Close up on the pink merge commit. Two bars lead back from it: one to the teal oat milk commit on main, one to the newest orange commit on feature/specials. Those are its two parents.',
    },
    'tidy-up': {
      camera: { position: [0, 6, 8.5], target: [0.5, 0.5, -0.8] },
      highlight: ['specials-commits'],
      keyTerm: 'Delete a branch',
      description:
        'The teal add-milk label and the orange feature/specials label disappear. Every commit stays: the orange commits are still joined into main by the pink merge commit.',
    },
  },
  hotspots: [
    {
      id: 'fast-forward',
      label: 'Fast-forward',
      explanation:
        'The add-milk commit was straight ahead of main, so Git just slid the main label forward. No new commit was needed.',
      position: [1.5, 0.4, 0],
    },
    {
      id: 'merge-commit',
      label: 'Merge commit',
      explanation:
        'A new commit with two parents, one from each line of work. Git makes it when both branches have new commits.',
      position: [3, 0.5, -0.6],
    },
    {
      id: 'merge-base',
      label: 'Merge base',
      explanation:
        'The last commit both branches share. In a three-way merge, Git compares it with the tip of each branch to see what each one changed.',
      position: [-3, 0.4, 0],
    },
  ],
});
