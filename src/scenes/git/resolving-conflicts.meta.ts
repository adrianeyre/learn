import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Git · Resolving Conflicts — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Two edits colliding on the same line of a file, then resolved',
  fallback: {
    image: '/scenes/git-resolving-conflicts.svg',
    alt: 'Two edits to the coffee line of menu.txt collide: price-rise sets it to 2.70 and summer-offer sets it to 2.00. Git writes both into the file between conflict markers: your side above the divider and their side below it. Once resolved, the markers are gone and the line reads Coffee: 2.00.',
  },
  initial: {
    camera: { position: [0, 3, 9], target: [0, 1.6, 0] },
    description:
      'A tall see-through board stands for menu.txt. Seven grey bars on it are the lines of the menu, with the coffee line at the top.',
  },
  steps: {
    'what-is-a-conflict': {
      camera: { position: [0, 3, 10], target: [0, 1.6, 0] },
      highlight: ['same-line', 'edits'],
      keyTerm: 'Conflict',
      description:
        'The menu file stands in the middle, its coffee line at the top. A teal edit waits on the left and an orange edit waits on the right. Both are aimed at the same coffee line.',
    },
    'make-a-conflict': {
      camera: { position: [0, 3.2, 8], target: [0, 2.2, 0] },
      highlight: ['conflict'],
      keyTerm: 'Merge conflict',
      description:
        'The teal edit and the orange edit slide in and crash together in front of the coffee line. A pink glow round the line shows Git has stopped with a conflict.',
    },
    'read-the-markers': {
      camera: { position: [1.5, 3.6, 8], target: [0, 3, 0] },
      highlight: ['markers', 'ours', 'theirs'],
      keyTerm: 'Conflict markers',
      description:
        'The coffee line opens into five rows. From the top: a yellow marker, the teal line from your side, a yellow divider, the orange line from their side, and a closing yellow marker. The rest of the menu sits below, unchanged.',
    },
    'back-out': {
      camera: { position: [0, 3, 9], target: [0, 1.6, 0] },
      highlight: ['ours'],
      keyTerm: 'Abort',
      description:
        'The markers vanish and the file goes back to seven lines. The coffee line at the top is teal again, your side, and the orange edit is pushed back out to the right.',
    },
    'fix-the-file': {
      camera: { position: [0, 3.4, 9], target: [-0.5, 1.6, 0] },
      highlight: ['theirs'],
      keyTerm: 'Resolve',
      description:
        'The file has seven lines and the coffee line at the top is orange: the summer offer won. The three yellow markers and the teal line you did not want lie dropped on the floor beside the file.',
    },
    'finish-the-merge': {
      camera: { position: [0, 4.5, 9], target: [0, 2.6, 0] },
      highlight: ['merge-commit'],
      keyTerm: 'Merge commit',
      description:
        'The fixed file, with its orange coffee line, stands below a small commit graph: a teal commit and an orange commit join into one purple merge commit.',
    },
    'conflicts-in-a-rebase': {
      camera: { position: [1.5, 4.2, 8.5], target: [0, 3, 0] },
      highlight: ['markers', 'replayed'],
      keyTerm: 'Rebase conflict',
      description:
        'The five rows of conflict markers are back. This time the orange commit is being replayed from above onto the teal line: in a rebase, your own commit is the bottom side.',
    },
  },
  hotspots: [
    {
      id: 'markers',
      label: 'Conflict markers',
      explanation:
        'Lines starting <<<<<<<, ======= and >>>>>>> fence off the clash. Delete every one of them before you mark the file resolved.',
      position: [-1.8, 3.7, 0.3],
    },
    {
      id: 'your-side',
      label: 'Your side',
      explanation:
        'Between <<<<<<< HEAD and =======: the branch you are on. In the merge, that is main, where coffee costs 2.70.',
      position: [1.8, 3.9, 0.3],
    },
    {
      id: 'their-side',
      label: 'Their side',
      explanation: 'Between ======= and >>>>>>>: the branch you are merging in, summer-offer, where coffee costs 2.00.',
      position: [1.8, 3.1, 0.3],
    },
  ],
});
