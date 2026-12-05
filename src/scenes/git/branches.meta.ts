import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Git · Branches — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A commit graph with branch labels and HEAD moving along it',
  fallback: {
    image: '/scenes/git-branches.svg',
    alt: 'A line of commits on main. The main label points at the newest of them, Add porridge. The add-milk label points at one more commit, Add oat milk. A side line splits off earlier to the feature/cakes label. HEAD points at add-milk.',
  },
  initial: {
    camera: { position: [0, 5, 9], target: [-0.5, 0.8, -0.6] },
    description:
      'A row of grey cubes, the commits, joined by thin bars. A purple label, main, floats above the newest cube. An orange side line splits off earlier to one more commit with an orange label, feature/cakes.',
  },
  steps: {
    'what-is-a-branch': {
      camera: { position: [0, 5, 9], target: [-0.5, 0.8, -0.6] },
      highlight: ['main'],
      keyTerm: 'Branch',
      description:
        'A row of grey commit cubes joined by bars. The purple main label glows above the newest commit. An orange feature/cakes label sits on a side line that split off earlier.',
    },
    head: {
      camera: { position: [2, 4.5, 6.5], target: [0.5, 1.4, 0] },
      highlight: ['head'],
      keyTerm: 'HEAD',
      description:
        'A yellow HEAD marker glows directly above the purple main label, showing that HEAD points at main, and main points at the newest commit.',
    },
    'create-a-branch': {
      camera: { position: [2.5, 4.5, 6.5], target: [0.5, 1.6, 0] },
      highlight: ['add-milk', 'head'],
      keyTerm: 'New branch',
      description:
        'A teal add-milk label appears on the same commit as main, stacked above it. The yellow HEAD marker rises to sit on add-milk. No new commit appears.',
    },
    'commit-on-a-branch': {
      camera: { position: [3.5, 4.5, 6.5], target: [1.5, 1, 0] },
      highlight: ['milk-commit', 'add-milk'],
      keyTerm: 'Moving label',
      description:
        'A new teal commit cube appears to the right of the main line. The teal add-milk label and the yellow HEAD marker move forward onto it. The purple main label stays on the commit before.',
    },
    'switch-branches': {
      camera: { position: [-1, 4.5, 6], target: [-1.5, 1, -1.2] },
      highlight: ['head', 'cakes'],
      keyTerm: 'Switch',
      description:
        'The yellow HEAD marker jumps from add-milk across to the orange feature/cakes label, on the side line. The other labels stay where they are.',
    },
    'see-the-graph': {
      camera: { position: [0, 7, 7], target: [-0.5, 0.5, -0.6] },
      highlight: ['milk-commit', 'cakes-commit'],
      keyTerm: 'Commit graph',
      description:
        'Seen from above, the whole graph. HEAD is back on main. The teal add-milk commit carries straight on from main, while the orange feature/cakes commit sits on a line that split off earlier.',
    },
  },
  hotspots: [
    {
      id: 'branch-label',
      label: 'Branch label',
      explanation:
        'A branch is a movable label pointing at one commit. When you commit on the branch, the label moves forward to the new commit.',
      position: [1.5, 1.5, 0],
    },
    {
      id: 'head-marker',
      label: 'HEAD',
      explanation:
        'HEAD points at the branch you are on. Switching branches moves HEAD and changes your files to match that branch.',
      position: [1.5, 2.3, 0],
    },
    {
      id: 'side-line',
      label: 'A branch that split off',
      explanation:
        'feature/cakes split off from main at Add opening hours. Both lines have new commits since, so the graph forks.',
      position: [-1.5, 0.4, -2],
    },
  ],
});
