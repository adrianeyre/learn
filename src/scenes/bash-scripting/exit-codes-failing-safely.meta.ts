import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Bash Scripting · Exit Codes & Failing Safely — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café’s menu backup as a stack of lines with an exit code at the bottom, two output trays for stdout and stderr, and a temporary work folder that is left behind until mktemp and trap tidy it away',
  fallback: {
    image: '/scenes/bash-scripting-exit-codes-failing-safely.svg',
    alt: 'Three panels. First, "Lies": a stack of grey script lines with the tar line pink because it fails; the errors drop into a pink stderr tray, the words "Backed up" drop into a teal stdout tray, and the script ends with a teal 0. Second, "Stops, leaves a mess": a purple set -euo pipefail line sits on top, the script stops at the pink tar line with exit code 2, the lines below are faded, and an orange work folder is left behind in /tmp. Third, "Fails safely": a private work folder with a random name, a yellow trap line that sweeps it away when the script exits, a backup file on the backups shelf, and a die message in the stderr tray.',
  },
  initial: {
    camera: { position: [0, 4.5, 10], target: [0, 1, 0] },
    description:
      'On the left, a stack of grey slabs: the lines of the café’s hasty menu backup, read from the top. On the right are two trays, teal for standard output and pink for standard error, and behind them a shelf for backups.',
  },
  steps: {
    'exit-codes': {
      camera: { position: [-0.5, 4, 8.5], target: [-1.5, 1, 0] },
      highlight: ['exit-codes', 'script-exit'],
      keyTerm: 'Exit code',
      description:
        'A small block sits beside each line: teal for exit code 0, pink for a failure. The tar line is pink, but the script’s own exit block at the bottom is teal, 0, because the last line, echo, worked.',
    },
    'errors-to-stderr': {
      camera: { position: [1.5, 4, 8.5], target: [1.5, 0.8, 0] },
      highlight: ['stderr', 'stdout'],
      keyTerm: 'stderr',
      description:
        'tar’s error messages fall into the pink stderr tray. The false "Backed up the menus" falls into the teal stdout tray, so anyone who keeps only stdout sees nothing but the lie. The backups shelf is still empty.',
    },
    'set-e': {
      camera: { position: [0, 4.5, 9], target: [-0.5, 1, 0] },
      highlight: ['safety', 'stop', 'leftover'],
      keyTerm: 'set -e',
      description:
        'A purple safety line sits at the top. The script now stops at the pink tar line with exit code 2, and the lines below it fade because they never run. One of those was the clean-up, so the orange work folder in /tmp is left behind.',
    },
    'set-u-and-pipefail': {
      camera: { position: [-1, 4, 8], target: [-1.5, 1.2, 0] },
      highlight: ['unset', 'pipe'],
      keyTerm: 'set -u and pipefail',
      description:
        'Beside the script, an empty glass block stands for $1, never set, and -u stops on it. Below, two blocks joined like a pipe: cat on the left is pink, wc on the right is teal, and with pipefail the whole pipe counts as failed.',
    },
    'what-e-misses': {
      camera: { position: [0, 4, 8.5], target: [-1.5, 1, 0.6] },
      highlight: ['missed'],
      keyTerm: 'What -e misses',
      description:
        'A yellow gate, an if condition, stands in front of one line. A pink failure sits inside the gate, but set -e treats it as “no”, so every line below still runs and the script ends with a teal 0.',
    },
    'mktemp-and-trap': {
      camera: { position: [1, 4.5, 9.5], target: [0.8, 0.8, 0] },
      highlight: ['work', 'trap', 'backup'],
      keyTerm: 'mktemp and trap',
      description:
        'A fresh teal work folder with its own random name appears in /tmp. A yellow trap line, just under the safety line, sweeps the work folder away as the script exits, whatever happened. A teal backup file now sits on the backups shelf.',
    },
  },
  hotspots: [
    {
      id: 'script',
      label: 'The script',
      explanation:
        'scripts/backup-menus.sh: the shell runs its lines from the top. Each line hands back an exit code, and the script hands back one too.',
      position: [-2, 2.4, 0],
    },
    {
      id: 'streams',
      label: 'stdout and stderr',
      explanation:
        'Two places to write text. Results go to standard output; errors go to standard error with >&2, so they still show when the output is saved or piped.',
      position: [2, 0.6, 1.2],
    },
    {
      id: 'work-folder',
      label: 'Temporary folder',
      explanation:
        'mktemp -d makes a private folder with a random name, and trap … EXIT removes it however the script ends.',
      position: [1.6, 0.6, -1.4],
    },
  ],
});
