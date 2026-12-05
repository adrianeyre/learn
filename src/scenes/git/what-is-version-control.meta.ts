import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Git · What is Version Control? — Scene data (no Three.js): per-Step camera
 * and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A project saved as a timeline of snapshots inside a Git repository',
  fallback: {
    image: '/scenes/git-what-is-version-control.svg',
    alt: 'A row of five numbered snapshot boxes on a timeline arrow, oldest on the left and newest on the right. Each snapshot has a label for who made it and when. The whole timeline sits inside a box marked repository, the hidden .git folder.',
  },
  initial: {
    camera: { position: [0, 4, 9], target: [0, 0.6, 0] },
    description:
      'Five purple snapshot boxes sit in a row on a grey timeline, oldest on the left and newest on the right.',
  },
  steps: {
    'the-problem': {
      camera: { position: [0, 5, 8.5], target: [0, 0.4, 0] },
      highlight: ['copies'],
      keyTerm: 'Copies by hand',
      description:
        'Five orange boxes, copies of the same file saved by hand, lie scattered all over the floor. Nothing shows which is newest.',
    },
    snapshots: {
      camera: { position: [0, 4, 9], target: [0, 0.6, 0] },
      highlight: ['snapshots', 'timeline'],
      keyTerm: 'Snapshot',
      description:
        'The scattered copies turn purple and line up in order along a grey timeline. Each box is a snapshot, and together they make the history.',
    },
    'what-git-is': {
      camera: { position: [3, 5, 9], target: [0, 0.6, -1.2] },
      highlight: ['repository'],
      keyTerm: 'Repository',
      description:
        'A see-through teal box, the repository, wraps the timeline of snapshots. Behind it, a second teal box holds a full copy of the same history: a teammate’s copy.',
    },
    'set-up-git': {
      camera: { position: [2, 3.5, 6.5], target: [0, 0.8, 0] },
      highlight: ['author'],
      keyTerm: 'Author',
      description: 'A small yellow name tag sits on top of every snapshot, recording who made it and when.',
    },
    'practice-repo': {
      camera: { position: [0, 5, 10.5], target: [0, 0.5, 0] },
      highlight: ['snapshots'],
      keyTerm: 'Practice repository',
      description:
        'The timeline grows to thirteen smaller purple snapshots: the café menu’s history in the practice repository.',
    },
    'look-back': {
      camera: { position: [-2, 4, 8.5], target: [-2, 1, 0] },
      highlight: ['old-snapshot'],
      keyTerm: 'History',
      description:
        'The second snapshot from the left, the one that added coffee and tea, rises above the timeline and glows. The newer snapshots stay safely in place.',
    },
  },
  hotspots: [
    {
      id: 'oldest-snapshot',
      label: 'Oldest snapshot',
      explanation:
        'The first snapshot in the history, on the left. In the café practice repository it is "Start the café menu project".',
      position: [-3.2, 0.9, 0.6],
    },
    {
      id: 'newest-snapshot',
      label: 'Newest snapshot',
      explanation: 'The most recent snapshot, on the right. git log --oneline lists it first, at the top of the list.',
      position: [3.2, 0.9, 0.6],
    },
    {
      id: 'timeline',
      label: 'Timeline',
      explanation:
        'The snapshots in order make up the history. You can look back at any of them, and none is ever thrown away.',
      position: [0, 0.15, 1],
    },
  ],
});
