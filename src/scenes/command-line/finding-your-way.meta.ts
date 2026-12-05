import { defineSceneMeta } from '../../lib/scene/types';

/**
 * The Command Line · Finding Your Way — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and
 * the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The folder tree, from the root down to the café’s menus, orders and logs, with a marker showing where you are',
  fallback: {
    image: '/scenes/command-line-finding-your-way.svg',
    alt: 'A folder tree drawn top to bottom. At the top is the root, a slash. Below it is home, then sam (the home folder, ~), then learn-cli-practice. That folder branches into three: menus, logs and orders, and orders has archive below it. A yellow marker labelled "you are here" sits beside learn-cli-practice. A purple line traces the absolute path from the root down to menus, and a shorter teal arrow shows the relative path from learn-cli-practice to menus.',
  },
  initial: {
    camera: { position: [0, 4, 11], target: [0, 2.6, 0] },
    description:
      'A tree of folder blocks stands upright: the root at the top, then home, sam and the café’s practice folder, which branches into menus, logs and orders.',
  },
  steps: {
    'folders-are-a-tree': {
      camera: { position: [0, 4, 11], target: [0, 2.6, 0] },
      highlight: ['root', 'home'],
      keyTerm: 'Folder tree',
      description:
        'The slate root block at the very top glows, then Sam’s home folder lights up yellow a few levels below it. Every other folder hangs from the root on grey branches.',
    },
    'absolute-and-relative': {
      camera: { position: [-2, 4, 10], target: [-0.8, 2.4, 0] },
      highlight: ['absolute', 'relative'],
      keyTerm: 'Absolute and relative',
      description:
        'Every folder from the root all the way down to menus glows: that whole route is the absolute path. A short teal bar joins just the practice folder to menus: the relative path, which starts from where you are.',
    },
    'pwd-and-ls': {
      camera: { position: [0, 3.5, 9], target: [0, 2, 0] },
      highlight: ['marker'],
      keyTerm: 'pwd and ls',
      description:
        'A yellow marker hovers beside the practice folder: you are here, the answer pwd gives. Its three children, menus, logs and orders, glow: what ls lists.',
    },
    'long-listings': {
      camera: { position: [1, 2.5, 7], target: [0, 1.2, 0] },
      highlight: ['details'],
      keyTerm: 'ls -l',
      description:
        'Beside the logs folder, a row of flat bars slides out, one per file, of different lengths: the long listing, with each file’s size. One bar, the card reader’s debug log, is much longer than the rest.',
    },
    'moving-with-cd': {
      camera: { position: [3, 3.5, 9], target: [1.5, 1.6, 0] },
      highlight: ['marker'],
      keyTerm: 'cd',
      description:
        'The yellow marker drops two levels, from the practice folder into orders and then archive, just as cd orders/archive moves you. Each cd .. would lift it one level back up the tree.',
    },
    'tab-completion': {
      camera: { position: [-3, 2.5, 7], target: [-2, 1.2, 0] },
      highlight: ['ghost'],
      keyTerm: 'Tab completion',
      description:
        'Next to menus, a see-through block appears and glows: the rest of a half-typed name, waiting for the Tab key to fill it in.',
    },
    history: {
      camera: { position: [4, 3, 8], target: [3, 1.4, 0] },
      highlight: ['history'],
      keyTerm: 'History',
      description:
        'To the right of the tree, a stack of thin bars grows like a till’s receipt roll: one bar for every command you’ve run, newest on top.',
    },
  },
  hotspots: [
    {
      id: 'root',
      label: 'Root (/)',
      explanation: 'The top of the whole tree. Every absolute path starts here, with a slash.',
      position: [0, 5.3, 0],
    },
    {
      id: 'home',
      label: 'Home folder (~)',
      explanation: 'Sam’s own folder, /home/sam. The shell shortens it to ~, and cd ~ always comes back here.',
      position: [0, 3.5, 0],
    },
    {
      id: 'practice',
      label: 'learn-cli-practice',
      explanation: 'The café’s practice folder. From here, menus/drinks.txt is a relative path to the drinks menu.',
      position: [0, 2.6, 0],
    },
  ],
});
