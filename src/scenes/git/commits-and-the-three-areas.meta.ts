import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Git · Commits & the Three Areas — Scene data (no Three.js): per-Step camera
 * and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Files moving from the working tree to the staging area and into the repository',
  fallback: {
    image: '/scenes/git-commits-and-the-three-areas.svg',
    alt: 'Three areas side by side, joined by arrows. On the left, the working tree holds menu.txt and the untracked allergens.txt. In the middle, the staging area. On the right, the repository holds a stack of commits. git add moves a change from the working tree to the staging area, and git commit moves it into the repository.',
  },
  initial: {
    camera: { position: [0, 5, 9], target: [0, 0.6, 0] },
    description:
      'Three platforms in a row: teal on the left, yellow in the middle and purple on the right, with a stack of grey commits.',
  },
  steps: {
    'three-areas': {
      camera: { position: [0, 5, 9], target: [0, 0.6, 0] },
      highlight: ['working-tree', 'staging-area', 'repository'],
      keyTerm: 'Three areas',
      description:
        'Three platforms in a row. Teal on the left is the working tree, yellow in the middle is the staging area, and purple on the right is the repository, with a stack of grey commits on it.',
    },
    'check-status': {
      camera: { position: [-1, 4.5, 8], target: [0, 0.6, 0] },
      highlight: ['working-tree', 'repository'],
      keyTerm: 'Clean working tree',
      description:
        'An orange file, menu.txt, sits on the teal working tree. It matches the top commit in the repository, so the working tree is clean. The yellow staging area is empty.',
    },
    'edit-the-working-tree': {
      camera: { position: [-3, 3.5, 6], target: [-3, 0.6, 0] },
      highlight: ['menu', 'allergens'],
      keyTerm: 'Untracked',
      description:
        'On the working tree, the orange menu.txt glows to show it has changed. A new pink file, allergens.txt, drops in beside it. It is untracked.',
    },
    'stage-changes': {
      camera: { position: [-1.5, 4, 7], target: [-1.5, 0.6, 0] },
      highlight: ['menu', 'staging-area'],
      keyTerm: 'Staging',
      description:
        'The orange menu.txt moves from the working tree onto the yellow staging area. The pink allergens.txt stays behind on the working tree.',
    },
    'make-a-commit': {
      camera: { position: [2, 4.5, 7], target: [2, 1, 0] },
      highlight: ['new-commit'],
      keyTerm: 'Commit',
      description:
        'The orange change leaves the staging area and lands on top of the stack in the repository as a new commit. The staging area is empty again, and the pink allergens.txt is still on the working tree.',
    },
    'inside-a-commit': {
      camera: { position: [4.5, 3.5, 6], target: [3.2, 1.4, 0] },
      highlight: ['new-commit', 'parent'],
      keyTerm: 'Parent',
      description:
        'A close look at the repository. The new orange commit sits on its parent, the grey commit just below it, joined by a short link. Every commit links to the one before it, making a chain.',
    },
  },
  hotspots: [
    {
      id: 'working-tree',
      label: 'Working tree',
      explanation:
        'The files you can see and edit in your folder. Changes here are not saved by Git until you commit them.',
      position: [-3.2, 0.4, 1.3],
    },
    {
      id: 'staging-area',
      label: 'Staging area',
      explanation:
        'The changes you have picked for your next commit, with git add. Like a tray of plates ready to go out.',
      position: [0, 0.4, 1.3],
    },
    {
      id: 'repository',
      label: 'Repository',
      explanation:
        'The history of commits, kept in the hidden .git folder. git commit saves the staged changes here as a new commit.',
      position: [3.2, 0.4, 1.3],
    },
  ],
});
