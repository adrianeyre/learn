import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Git · Remotes: Push, Pull & Fetch — Scene data (no Three.js): per-Step camera
 * and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A local repository, a remote and a teammate’s copy keeping their commits in sync',
  fallback: {
    image: '/scenes/git-remotes-push-pull-and-fetch.svg',
    alt: 'Two repositories, each a row of commits. Your local repository is at the bottom left and the remote, origin, is at the top. An arrow labelled push carries commits up from local to the remote. An arrow labelled fetch brings them back down to origin/main. Pull is fetch then merge into main.',
  },
  initial: {
    camera: { position: [0, 6, 9], target: [0, 0.4, -0.5] },
    description:
      'Two platforms, each holding the same row of grey cubes. The front-left platform is your local repository; the platform at the back is the remote.',
  },
  steps: {
    'what-is-a-remote': {
      camera: { position: [0, 6, 9], target: [0, 0.4, -0.5] },
      highlight: ['local', 'remote', 'tracking'],
      keyTerm: 'Remote',
      description:
        'Front left, your local repository: a row of grey commit cubes with a dark main marker above the last one and a flat origin/main tag in front of it. At the back, the remote holds the same grey commits.',
    },
    push: {
      camera: { position: [-1.5, 5, 8], target: [-1.5, 0.4, -0.5] },
      highlight: ['iced', 'remote'],
      keyTerm: 'Push',
      description:
        'An orange cube, your iced coffee commit, now sits at the end of both rows: your local repository and the remote. Main and origin/main have both moved on to it.',
    },
    'teammate-pushes': {
      camera: { position: [1.5, 5.5, 8.5], target: [1.5, 0.4, -0.5] },
      highlight: ['teammate', 'bank'],
      keyTerm: 'Clone',
      description:
        "A third platform appears front right: Sam's clone. Sam adds a teal cube, the bank holiday commit, and it also appears on the remote. Your local row still ends at the orange cube.",
    },
    fetch: {
      camera: { position: [-2, 5, 7.5], target: [-2, 0.4, 0] },
      highlight: ['bank', 'tracking'],
      keyTerm: 'Fetch',
      description:
        'A see-through teal cube arrives at the end of your local row, and the origin/main tag moves under it. The main marker stays on the orange cube: fetching changed nothing of yours.',
    },
    pull: {
      camera: { position: [-2, 5, 7.5], target: [-2, 0.4, 0] },
      highlight: ['bank', 'main-pointer'],
      keyTerm: 'Pull',
      description:
        'The teal cube in your local row turns solid and the main marker moves forward onto it, next to origin/main. Your branch now matches the remote.',
    },
    'rejected-push': {
      camera: { position: [0, 6.5, 9.5], target: [0, 0.4, -0.5] },
      highlight: ['barrier', 'merge'],
      keyTerm: 'Rejected push',
      description:
        "The remote ends with Sam's yellow refills commit. A pink barrier stands between you and the remote, because your pink porridge commit wasn't built on it. In your row, the yellow and pink cubes sit side by side, joined by a violet merge commit, so the push can go through.",
    },
  },
  hotspots: [
    {
      id: 'local-repository',
      label: 'Local repository',
      explanation:
        'Your own copy of the repository, on your computer. You commit here, then push to share your commits.',
      position: [-5.4, 0.45, 1.5],
    },
    {
      id: 'remote-repository',
      label: 'Remote (origin)',
      explanation:
        'Another copy of the repository that everyone shares, usually on a website such as GitHub. Here it is a folder standing in for GitHub.',
      position: [2.1, 0.45, -2.5],
    },
    {
      id: 'origin-main',
      label: 'origin/main',
      explanation:
        "A remote-tracking branch: your computer's note of where main was on the remote when you last fetched. Only fetch and pull move it.",
      position: [-3.7, 0.35, 2.3],
    },
  ],
});
