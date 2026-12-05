import { defineSceneMeta } from '../../lib/scene/types';

/**
 * The Command Line · Environment Variables & PATH — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A shell passing exported variables to a program, and searching the folders in PATH from left to right',
  fallback: {
    image: '/scenes/command-line-environment-variables-path.svg',
    alt: 'Three panels. First, "export": a purple shell box holds four small variable blocks; the two orange exported ones are copied across an arrow into a teal program box, while the two yellow shell variables stay behind. Second, "PATH": a row of grey folder shelves in order, with the café\'s teal bin folder added at the front; an arrow searches them from left to right and stops at the first one holding specials. Third, ".bashrc": a yellow config file feeds the same PATH line into every new shell, drawn as two purple shell boxes.',
  },
  initial: {
    camera: { position: [0, 4.5, 9.5], target: [0, 0.6, -1] },
    description:
      'A purple box, the shell, sits on the left. To the right, a teal box stands for a program the shell starts. Behind them is a row of grey shelves: the folders in PATH.',
  },
  steps: {
    'shell-variables': {
      camera: { position: [-2, 3.5, 7], target: [-2.2, 0.6, 0] },
      highlight: ['shell-vars'],
      keyTerm: 'Variable',
      description:
        'Small yellow blocks, each a variable with a name and a value, sit inside the purple shell box. Only the shell can see them.',
    },
    'export-and-environment': {
      camera: { position: [0, 4, 8], target: [0, 0.6, 0] },
      highlight: ['exported', 'program'],
      keyTerm: 'Environment variable',
      description:
        'Two of the blocks turn orange: they have been exported. Copies of the orange blocks appear inside the teal program box. The yellow shell variables stay behind in the shell.',
    },
    'source-a-settings-file': {
      camera: { position: [-2, 4.5, 8], target: [-2.2, 0.8, 0] },
      highlight: ['settings-file', 'exported'],
      keyTerm: 'source',
      description:
        'A pink slab, the settings file config/cafe.env, floats above the shell and its three orange settings land inside it. They stay in the shell, ready to be copied to programs.',
    },
    'how-path-works': {
      camera: { position: [0, 4, 8], target: [0, 0.6, -2.5] },
      highlight: ['folders', 'search'],
      keyTerm: 'PATH',
      description:
        'Behind the shell, five grey shelves stand in a row: the folders in PATH, in order. A small yellow marker floats over the first shelf, where the search starts; it works along the row from left to right.',
    },
    'which-and-type': {
      camera: { position: [0, 3.5, 7], target: [-0.5, 0.6, -2.5] },
      highlight: ['match'],
      keyTerm: 'First match wins',
      description:
        'The marker stops at the second shelf, /usr/bin, which holds ls. That shelf glows: it is the answer which gives. The shelves after it are never searched.',
    },
    'add-to-path': {
      camera: { position: [-1, 4, 8.5], target: [-0.8, 0.6, -2.5] },
      highlight: ['cafe-bin'],
      keyTerm: 'Add to PATH',
      description:
        'A new teal shelf, the café’s bin folder, slides in at the front of the row. The marker now looks there first and finds specials.',
    },
    'make-it-permanent': {
      camera: { position: [0, 5, 10], target: [0, 0.6, -0.8] },
      highlight: ['bashrc', 'new-shell'],
      keyTerm: 'Config file',
      description:
        'A yellow block, the config file .bashrc, sits in front of the shells. A second purple shell box appears: a new terminal. The config file runs in it at start-up, so its PATH starts with the teal café shelf too.',
    },
  },
  hotspots: [
    {
      id: 'shell',
      label: 'Shell',
      explanation:
        'The shell you type into. It keeps shell variables for itself and copies only the exported ones to the programs it starts.',
      position: [-2.2, 1.6, 0],
    },
    {
      id: 'program',
      label: 'Program',
      explanation:
        'A program the shell starts, such as bin/cafe-hello. It gets a copy of the environment, so it can read CAFE_NAME once it has been exported.',
      position: [2.2, 1.6, 0],
    },
    {
      id: 'path-folders',
      label: 'Folders in PATH',
      explanation:
        'The shell searches these folders from left to right and runs the first file it finds with the command’s name. which shows which file that is.',
      position: [0, 1.4, -2.5],
    },
  ],
});
