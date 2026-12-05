import { defineSceneMeta } from '../../lib/scene/types';

/**
 * The Command Line · Your First Shell Script — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café’s backup script as a stack of lines the shell runs from the top, gaining a shebang, safety switches, arguments, a check and a loop',
  fallback: {
    image: '/scenes/command-line-your-first-shell-script.svg',
    alt: 'Three panels. First, "Broken": a stack of grey script lines, two of them pink because they fail, and an empty backups shelf, while the last line still says Backup finished and the script ends with a teal 0, its exit code for success. Second, "set -euo pipefail": a yellow shebang line and a purple safety line sit on top, and the script stops at the first pink line with exit code 1; the lines below it are faded because they never run. Third, "Fixed": orange arguments arrive at the top, a yellow check gate stands in front, and a loop carries seven order files one at a time onto the backups shelf.',
  },
  initial: {
    camera: { position: [0, 4.5, 9.5], target: [0, 1, 0] },
    description:
      'A stack of grey slabs stands on the left: the lines of the café’s backup script, read from the top. On the right is an empty grey shelf for backups.',
  },
  steps: {
    'what-a-script-is': {
      camera: { position: [0, 4.5, 9.5], target: [0, 1, 0] },
      highlight: ['failing', 'backups'],
      keyTerm: 'Script',
      description:
        'The shell runs the script’s lines from the top. Two lines in the middle, mkdir and cp, turn pink because they fail, but the shell carries on to the last line. The backups shelf on the right stays empty.',
    },
    'shebang-and-chmod': {
      camera: { position: [-1.5, 4, 7.5], target: [-2, 1.6, 0] },
      highlight: ['shebang', 'execute'],
      keyTerm: 'Shebang',
      description:
        'A yellow slab, the shebang line, lands on top of the stack. Beside it a small teal block appears: the execute permission that chmod +x adds.',
    },
    'variables-in-scripts': {
      camera: { position: [-0.5, 3.5, 7], target: [-1.4, 1, 0] },
      highlight: ['variables', 'typo'],
      keyTerm: 'Variable',
      description:
        'Orange blocks sit beside the SOURCE and DEST lines: the variables the script makes. Beside the cp line there is only an empty glass block, because SOURSE was never set, so it holds nothing.',
    },
    'exit-codes': {
      camera: { position: [0, 4, 8], target: [-1, 1, 0] },
      highlight: ['exit-codes', 'script-exit'],
      keyTerm: 'Exit code',
      description:
        'A small block sits beside each line: teal for exit code 0, pink for a failure. mkdir and cp have pink blocks, but the script’s own exit block at the bottom is teal, because the last line, echo, worked.',
    },
    'set-euo-pipefail': {
      camera: { position: [-1.5, 4, 7.5], target: [-2, 1.2, 0] },
      highlight: ['safety', 'stop'],
      keyTerm: 'set -euo pipefail',
      description:
        'A purple slab, the set -euo pipefail line, sits under the shebang. Now the script stops at the first pink line: the lines below it fade out, because they never run.',
    },
    arguments: {
      camera: { position: [0, 4.5, 8], target: [-1, 1.8, 0] },
      highlight: ['args'],
      keyTerm: 'Arguments',
      description:
        'Three orange blocks float beside the top of the script: the arguments typed after its name, $1, $2 and $3. Together they make $@, and there are three of them, so $# is 3.',
    },
    'if-and-test': {
      camera: { position: [0, 4, 8], target: [-1, 0.8, 0.8] },
      highlight: ['check'],
      keyTerm: 'if [ … ]',
      description:
        'A yellow gate stands in front of the script: the if check. If the folder exists, the way through is open; if not, a pink block to the side shows the script stopping with exit 1.',
    },
    'for-loops': {
      camera: { position: [1, 4.5, 9], target: [0.8, 0.8, 0] },
      highlight: ['loop', 'backups'],
      keyTerm: 'for loop',
      description:
        'All the script lines are grey and working. Seven teal blocks, the order files, sit in a row on the backups shelf, each copied by one turn of the loop.',
    },
  },
  hotspots: [
    {
      id: 'script',
      label: 'The script',
      explanation:
        'scripts/backup.sh: a text file of commands. The shell runs its lines from the top, one at a time, exactly as if you had typed them.',
      position: [-2, 2.6, 0],
    },
    {
      id: 'backups-shelf',
      label: 'Backups folder',
      explanation:
        'Where the backup should end up: backups/orders- followed by today’s date. In the broken script it is never made.',
      position: [2.4, 0.8, 0],
    },
    {
      id: 'exit-code',
      label: 'Exit code',
      explanation:
        'Every command and script ends with a number: 0 for success, anything else for failure. $? holds the last one, and exit 1 sets it yourself.',
      position: [-2, 0.2, 1.2],
    },
  ],
});
