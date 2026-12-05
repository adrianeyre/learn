import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Git · Undoing Things — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Restore, reset and revert undoing changes in the working tree, staging area and history',
  fallback: {
    image: '/scenes/git-undoing-things.svg',
    alt: 'A row of commits with a main label. Reset moves main back one commit: soft keeps the change staged, mixed keeps it in your files, and hard throws it away. Revert instead adds a new commit at the end that undoes an older one. Restore puts a file back as it was in the last commit.',
  },
  initial: {
    camera: { position: [0, 6, 9], target: [0, 0.4, 0] },
    description:
      'At the back, the repository: a row of three grey commit cubes with a dark main marker above the last. In front, two empty trays: the staging area on the left and the working tree on the right.',
  },
  steps: {
    'restore-a-file': {
      camera: { position: [2, 4.5, 7], target: [1.8, 0.3, 1.2] },
      highlight: ['working-tree', 'mistake'],
      keyTerm: 'Restore',
      description:
        'A see-through pink cube, the unwanted change to the menu, fades away from the working tree tray on the right. The commits at the back do not change.',
    },
    unstage: {
      camera: { position: [0, 4.5, 7.5], target: [0.2, 0.3, 1.2] },
      highlight: ['staging', 'working-tree', 'change'],
      keyTerm: 'Unstage',
      description:
        'An orange cube, the iced coffee change, has moved off the staging area tray on the left and onto the working tree tray on the right.',
    },
    'reset-soft': {
      camera: { position: [-1, 5.5, 8], target: [-0.5, 0.4, 0] },
      highlight: ['main-pointer', 'staging', 'change'],
      keyTerm: 'Soft reset',
      description:
        'The iced coffee commit at the end of the row is see-through: main has moved back to the grey commit before it. The orange change sits on the staging area tray.',
    },
    'reset-mixed': {
      camera: { position: [0, 5.5, 8], target: [0, 0.4, 0] },
      highlight: ['main-pointer', 'working-tree', 'change'],
      keyTerm: 'Mixed reset',
      description:
        'Main has moved back again and the iced coffee commit is see-through. This time the orange change sits on the working tree tray, not the staging area.',
    },
    'reset-hard': {
      camera: { position: [0, 5.5, 8], target: [0, 0.4, 0] },
      highlight: ['main-pointer', 'staging', 'working-tree'],
      keyTerm: 'Hard reset',
      description:
        'Main has moved back and the see-through iced coffee commit is left behind. Both trays are empty: the change has been thrown away.',
    },
    revert: {
      camera: { position: [-0.5, 5, 7], target: [-0.5, 0.5, -1] },
      highlight: ['reverted', 'revert-commit'],
      keyTerm: 'Revert',
      description:
        'The teal commit in the middle, the earlier opening hours, stays where it is. A new violet commit is added at the end of the row to undo it, and main moves forward onto it.',
    },
  },
  hotspots: [
    {
      id: 'main-branch',
      label: 'main',
      explanation:
        'The branch pointer. Reset moves it back to an earlier commit; revert moves it forward onto a new commit.',
      position: [-0.6, 1.4, -1.2],
    },
    {
      id: 'staging-area',
      label: 'Staging area',
      explanation:
        'Changes picked for the next commit. git restore --staged takes a change off it; a soft reset puts the undone commit back here.',
      position: [-1.8, 0.35, 2.4],
    },
    {
      id: 'working-tree',
      label: 'Working tree',
      explanation:
        'The files in your folder. git restore puts a file back as it was in the last commit; a hard reset wipes it to match.',
      position: [1.8, 0.35, 2.4],
    },
  ],
});
