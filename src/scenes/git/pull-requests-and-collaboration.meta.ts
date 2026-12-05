import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Git · Pull Requests & Collaboration Workflows — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A feature branch pushed to the remote, reviewed in a Pull Request and merged into main',
  fallback: {
    image: '/scenes/git-pull-requests-and-collaboration.svg',
    alt: 'A feature branch, feature/oat-milk, leaves the main line, holds two commits and rejoins main at a merge commit. A Pull Request card above it says approved, checks pass. Five numbered stages: make a feature branch and commit, push it to the remote, open a Pull Request, get a review and passing checks, then merge, delete the branch and pull main.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 0.5, 0] },
    description:
      'Two platforms on the floor. A small grey one in front on the left is your computer. A wide purple one behind is the remote, origin, standing in for GitHub. Grey cubes on the remote are the commits on main.',
  },
  steps: {
    'why-pull-requests': {
      camera: { position: [0.5, 5, 9.5], target: [0.5, 0.5, 0] },
      highlight: ['main', 'pull-request'],
      keyTerm: 'Pull Request',
      description:
        'On the remote, the grey main commits run left to right. Behind them, an orange feature branch commit sits on its own line. A yellow card, the Pull Request, floats above it, asking to join main.',
    },
    'feature-branch': {
      camera: { position: [-3, 3.5, 7], target: [-3.5, 0.4, 2] },
      highlight: ['feature', 'laptop'],
      keyTerm: 'Feature branch',
      description:
        'On your computer, the grey platform at the front, an orange cube appears beside the grey main cube: your new commit on feature/oat-milk. A thin orange flag marks the branch.',
    },
    'push-the-branch': {
      camera: { position: [-0.5, 4.5, 8.5], target: [-0.5, 0.4, 0.5] },
      highlight: ['feature', 'remote'],
      keyTerm: 'Upstream',
      description:
        'The orange commit and its flag slide back from your computer onto the purple remote, on a line just behind main. The branch is now on origin as well.',
    },
    'open-a-pull-request': {
      camera: { position: [1.5, 4.5, 7.5], target: [1.5, 1, 0] },
      highlight: ['pull-request'],
      keyTerm: 'Pull Request',
      description:
        'A flat yellow card rises above the orange branch on the remote and glows. It is the Pull Request, asking to merge feature/oat-milk into main.',
    },
    'review-and-checks': {
      camera: { position: [2, 4, 7.5], target: [1.8, 0.6, -0.6] },
      highlight: ['reviewers', 'checks', 'fix'],
      keyTerm: 'Review',
      description:
        'Two teal cubes, the reviewers, stand behind the branch. A second orange commit, the tea price fix, joins the branch. Beside it, a check light turns teal: the checks pass.',
    },
    'merge-the-pull-request': {
      camera: { position: [2.5, 4.5, 8], target: [2.5, 0.5, 0] },
      highlight: ['merge'],
      keyTerm: 'Merge',
      description:
        'A purple merge commit appears on the end of main, joined to the tip of the orange branch. The two lines of history meet again.',
    },
    'tidy-up': {
      camera: { position: [-1, 5, 9.5], target: [-0.5, 0.4, 0.8] },
      highlight: ['laptop', 'merge'],
      keyTerm: 'Delete branch',
      description:
        'The Pull Request card and the branch flags have gone, but the orange commits stay in the history. On your computer, the grey main cube now has a purple cube beside it: the merged work.',
    },
  },
  hotspots: [
    {
      id: 'your-computer',
      label: 'Your computer',
      explanation:
        'Where you create the feature branch, commit and push. In the practice repository everything here is real Git.',
      position: [-4, 0.5, 2.6],
    },
    {
      id: 'pull-request-card',
      label: 'The Pull Request',
      explanation:
        'A request to merge feature/oat-milk into main. Reviewers comment and approve here, and the checks report pass or fail.',
      position: [1.6, 1.7, -0.8],
    },
    {
      id: 'merge-commit',
      label: 'The merge commit',
      explanation:
        'Made when the Pull Request is merged with a merge commit. Squash and merge or rebase and merge would leave no merge commit.',
      position: [3.6, 0.9, 0.8],
    },
  ],
});
