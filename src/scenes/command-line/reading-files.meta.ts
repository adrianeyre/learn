import { defineSceneMeta } from '../../lib/scene/types';

/**
 * The Command Line · Reading Files — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and
 * the static fallback picture. A log file is a row of slabs, one per line, oldest at the back.
 */
export default defineSceneMeta({
  title: 'A log file laid out as a row of lines, read whole, through a window, from the start, from the end and live',
  fallback: {
    image: '/scenes/command-line-reading-files.svg',
    alt: 'A till log drawn as a long row of grey lines, the first line at the top and the newest at the bottom, with three pink ERROR lines among them. A teal window frames a few lines in the middle: that is less, showing one screen and searching for ERROR. The first three lines are lifted out in orange, labelled head. The last three are lifted out in violet, labelled tail. Below the end, yellow lines are being added one by one, labelled tail -f, follows new lines live. A short seven-line file at the side is labelled cat, prints it all.',
  },
  initial: {
    camera: { position: [7, 7, 8], target: [0, 0, 0] },
    description:
      'A long row of grey slabs lies on the floor, one slab for each line of the till log. The first line is at the back and the newest line is at the front.',
  },
  steps: {
    'cat-whole-file': {
      camera: { position: [6, 6, 7], target: [0, 0, 0] },
      highlight: ['short-file'],
      keyTerm: 'cat',
      description:
        'A short file of seven violet slabs, the drinks menu, rises up all at once: cat prints every line of a file in one go.',
    },
    'too-long-for-cat': {
      camera: { position: [9, 8, 9], target: [0, 0, 0] },
      highlight: ['screen'],
      keyTerm: 'Too long to read',
      description:
        'The file grows into a long row of twenty grey slabs. A teal frame sits over only the last five at the front: after cat, that is all that is left on the screen. The rest has scrolled away.',
    },
    'less-pager': {
      camera: { position: [7, 6, 2], target: [0, 0, -3] },
      highlight: ['window'],
      keyTerm: 'Pager',
      description:
        'The teal frame moves to the back of the row and covers the first five lines: less shows one screen of the file at a time, starting at the top.',
    },
    'search-in-less': {
      camera: { position: [7, 6, 4], target: [0, 0, 0] },
      highlight: ['errors', 'window'],
      keyTerm: 'Search',
      description:
        'Three slabs turn pink: the ERROR lines. The teal frame jumps forward so the second ERROR line sits at its top edge, just as less does when you press n.',
    },
    'head-start': {
      camera: { position: [6, 6, 0], target: [0, 0.6, -3] },
      highlight: ['head'],
      keyTerm: 'head',
      description: 'The first three slabs at the back lift up and turn orange: head shows the start of a file.',
    },
    'tail-end': {
      camera: { position: [6, 6, 10], target: [0, 0.6, 3] },
      highlight: ['tail'],
      keyTerm: 'tail',
      description:
        'The last three slabs at the front lift up and turn violet: tail shows the end of a file, where the newest lines are.',
    },
    'tail-follow': {
      camera: { position: [6, 6, 12], target: [0, 0.4, 4] },
      highlight: ['new-lines', 'tail'],
      keyTerm: 'tail -f',
      description:
        'New yellow slabs appear one after another past the front of the row, as the till writes orders. The violet tail lines stay lifted and the new ones join them: tail -f follows the file as it grows.',
    },
    'choose-the-tool': {
      camera: { position: [10, 9, 10], target: [0, 0.4, 0] },
      highlight: ['head', 'window', 'tail', 'short-file'],
      keyTerm: 'Choose the tool',
      description:
        'Everything at once: the short violet file for cat, the orange head lines at the back, the teal less window in the middle and the violet tail lines at the front.',
    },
  },
  hotspots: [
    {
      id: 'first-line',
      label: 'First line',
      explanation: 'The oldest line, at the start of the file. head shows it, and g jumps to it inside less.',
      position: [0, 0.6, -4.75],
    },
    {
      id: 'newest-line',
      label: 'Newest line',
      explanation: 'The end of the log, where new lines are added. tail shows it, and G jumps to it inside less.',
      position: [0, 0.6, 4.75],
    },
    {
      id: 'less-window',
      label: 'less window',
      explanation:
        'less shows one screen of a long file at a time. Space moves forward, b moves back and /word searches.',
      position: [1.8, 0.9, 0],
    },
  ],
});
