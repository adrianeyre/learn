import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Bash Scripting · Arguments & Options — Scene data (no Three.js): per-Step
 * camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The words typed after a script’s name, lined up as arguments, shifted along, sorted into options and a FILE by getopts, answered with usage text and exit codes, and joined by standard input through a pipe',
  fallback: {
    image: '/scenes/bash-scripting-arguments-options.svg',
    alt: 'Three panels. First, "Arguments": the command scripts/cafe.sh price "flat white" as a row of blocks; the yellow command word price is shifted away, and the orange argument flat white, still one block, is passed on with "$@" to price.sh. Second, "getopts": the command line -q -d 2026-12-04 till.csv goes through a gate; the violet options -q and -d with its value go into the script, OPTIND points at the next word, and the teal FILE is left as $1 after shift $((OPTIND - 1)). Third, "Input and exit codes": a file and a pipe marked with a hyphen both lead into the report, which reads its input once into a data block; below it, three exit-code tokens: teal 0 for it worked or -h, orange 1 for no export, and pink 2 for run wrongly, with the usage text.',
  },
  initial: {
    camera: { position: [0, 4.5, 9.5], target: [0, 1, 0] },
    description:
      'On the right stands a violet box: a script. On the left, a row of grey blocks waits in front of it: the words typed after the script’s name on the command line.',
  },
  steps: {
    'positional-arguments': {
      camera: { position: [-1, 4, 8], target: [-1, 1, 0] },
      highlight: ['args'],
      keyTerm: 'Positional arguments',
      description:
        'The words turn orange and line up in order: $1, $2 and $3, with $# counting three of them. The middle block is twice as wide: "flat white", kept in one piece because "$@" is quoted.',
    },
    'shift-and-cafe': {
      camera: { position: [0, 4.5, 9], target: [0, 1, 0] },
      highlight: ['command-word', 'scripts'],
      keyTerm: 'shift',
      description:
        'The first block, the yellow command word, drops out of the row: that’s shift. The others move along one place and are passed on with "$@" to one of four small script boxes behind cafe.sh.',
    },
    getopts: {
      camera: { position: [-0.5, 4, 8], target: [-0.5, 1, 0] },
      highlight: ['options', 'file'],
      keyTerm: 'getopts',
      description:
        'The row now starts with violet options: a -q flag on its own, and -d joined to its value. A yellow gate in front of the script is getopts, reading them one at a time. The teal block left behind is the FILE, which becomes $1 after shift $((OPTIND - 1)).',
    },
    'usage-and-exit-codes': {
      camera: { position: [1, 4, 8], target: [1, 0.8, 0] },
      highlight: ['usage', 'codes'],
      keyTerm: 'Usage and exit code 2',
      description:
        'A tall grey card, the usage text, stands beside the script. In front of it are three exit-code tokens: teal 0 for help that was asked for, orange 1 for a fair request that failed, and pink 2 for a script that was run wrongly.',
    },
    'file-or-stdin': {
      camera: { position: [0.5, 4.5, 9], target: [0.5, 1, 0] },
      highlight: ['stdin', 'data'],
      keyTerm: 'Standard input',
      description:
        'A long grey pipe leads into the script beside a teal file block: the report reads one or the other, standard input when the FILE is a hyphen. A teal data block holds the input, read once, and four small copies go to the functions that need it.',
    },
  },
  hotspots: [
    {
      id: 'arguments',
      label: 'Arguments',
      explanation:
        'The words typed after a script’s name. $1 is the first, $# counts them and "$@" is all of them, each kept exactly as typed.',
      position: [-2.4, 0.8, 0],
    },
    {
      id: 'script',
      label: 'The script',
      explanation:
        'The sales report. Its main function reads the options with getopts, checks them, prints usage text and exits with 2 when it is run wrongly.',
      position: [2.2, 1.6, 0],
    },
    {
      id: 'pipe',
      label: 'Standard input',
      explanation:
        'A stream that a pipe or < feeds into a command. It can only be read once, so the report saves it in a variable first.',
      position: [-1.5, 1.2, -1],
    },
  ],
});
