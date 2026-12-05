import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Bash Scripting · From Commands to Scripts: Scene data (no Three.js): per-Step camera and captions, Hotspots and
 * the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café’s three end-of-day commands move from a note typed by hand every evening into a script file with a shebang and comments, which env runs with the first Bash it finds on PATH',
  fallback: {
    image: '/scenes/bash-scripting-from-commands-to-scripts.svg',
    alt: 'Three panels. First, "By hand": three orange command lines on a note, copied again for each evening, Monday to Saturday. Second, "Script": a stack of lines with a yellow shebang line on top, two purple comment lines, then the three orange commands, and a teal key beside it for chmod +x. Third, "env finds bash": the shebang points at a row of three PATH folders; env searches from the left and stops at the first folder, which holds a tall teal Bash 5, while the old short grey Bash 3.2 sits in the last folder, /bin, and is never reached.',
  },
  initial: {
    camera: { position: [0, 4.5, 9.5], target: [0, 1, 0] },
    description:
      'On the left, three orange slabs: the end-of-day commands from Sam’s note. Every evening they’re typed again, by hand.',
  },
  steps: {
    'why-script': {
      camera: { position: [-2, 4, 8], target: [-2.6, 1, 0] },
      highlight: ['commands'],
      keyTerm: 'Script',
      description:
        'The three command slabs are copied again and again, once for each evening. A job that’s repeated, has several steps and is easy to get wrong is worth saving as a script.',
    },
    recap: {
      camera: { position: [0, 4, 8], target: [0, 1.2, 0] },
      highlight: ['shebang', 'execute'],
      keyTerm: 'Shebang',
      description:
        'A script file appears in the middle: a stack of lines. A yellow shebang line sits on top, and a teal key beside it is the execute permission that chmod +x adds.',
    },
    'which-bash': {
      camera: { position: [2, 4, 8], target: [2.6, 1, 0] },
      highlight: ['bash5', 'bash32'],
      keyTerm: 'Bash 5',
      description:
        'On the right stand two versions of Bash: a tall teal Bash 5, which this Course needs, and a short grey Bash 3.2, the old one macOS ships. On a Mac, brew install bash adds Bash 5.',
    },
    'why-env': {
      camera: { position: [1.5, 4.5, 8.5], target: [1.8, 1, 0] },
      highlight: ['env', 'path'],
      keyTerm: 'env',
      description:
        'The two Bashes sit in a row of folders: the folders on PATH. A yellow env marker starts at the left and stops at the first folder holding a bash, Homebrew’s Bash 5. The old Bash 3.2 in /bin, at the end, is never reached.',
    },
    comments: {
      camera: { position: [0, 3.5, 7], target: [0, 1.6, 0] },
      highlight: ['comments'],
      keyTerm: 'Comment',
      description:
        'Two purple lines under the shebang glow: the comments. Bash skips them, but they tell the next person what the script is for and how to run it.',
    },
    'first-script': {
      camera: { position: [0, 4.5, 9.5], target: [0, 1, 0] },
      highlight: ['script', 'output'],
      keyTerm: 'scripts/sales-report.sh',
      description:
        'The three orange commands have moved from the note into the script, under the shebang and comments. Running it prints the orders, takings and best sellers in one go, shown by the teal block in front.',
    },
  },
  hotspots: [
    {
      id: 'note',
      label: 'The note',
      explanation: 'notes/end-of-day.txt: three commands Sam types by hand every evening, changing the date each time.',
      position: [-3, 1.2, 0],
    },
    {
      id: 'script',
      label: 'The script',
      explanation:
        'scripts/sales-report.sh: the shebang, two comments and the three commands, run from the top with one word.',
      position: [0, 2.4, 0],
    },
    {
      id: 'path',
      label: 'PATH',
      explanation:
        'The folders the shell searches for commands, in order. #!/usr/bin/env bash runs the first bash found here.',
      position: [2.8, 0.6, 0],
    },
  ],
});
