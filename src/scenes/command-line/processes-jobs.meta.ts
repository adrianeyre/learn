import { defineSceneMeta } from '../../lib/scene/types';

/**
 * The Command Line · Processes & Jobs — Scene data (no Three.js): per-Step
 * camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The café’s till as a running process: found, signalled, paused and moved to the background',
  fallback: {
    image: '/scenes/command-line-processes-jobs.svg',
    alt: 'An orange block, the till process, with a yellow PID tag reading 207. Arrows from it lead to three outcomes: kill (SIGTERM) gives "Till closed.", kill -9 (SIGKILL) removes it with no message, and Ctrl+Z pauses it as a grey block. A teal foreground pad and a grey background shelf are joined by arrows labelled bg and fg.',
  },
  initial: {
    camera: { position: [0, 4, 8], target: [0, 0.6, 0] },
    description:
      'An orange block, the till’s running process, stands in the middle with a small yellow tag on top: its PID. A flat purple tile beside it is the till’s script, the program on disk.',
  },
  steps: {
    'what-is-a-process': {
      camera: { position: [-1, 3.5, 7], target: [-1, 0.5, 0] },
      highlight: ['program', 'till', 'pid'],
      keyTerm: 'Process',
      description:
        'The flat purple tile, the program on disk, glows beside the standing orange block, the same program while it runs. The yellow tag on the block is its PID.',
    },
    'ps-aux-and-pgrep': {
      camera: { position: [0, 5.5, 8], target: [0, 0.4, 0] },
      highlight: ['till'],
      keyTerm: 'ps aux',
      description:
        'Eight purple blocks, the computer’s other processes, stand in two rows around the orange till, which glows: ps aux lists them all, and grep or pgrep picks out the till.',
    },
    'watch-with-top': {
      camera: { position: [0, 4, 8], target: [0, 0.8, 0.4] },
      highlight: ['busiest'],
      keyTerm: 'top',
      description:
        'The processes line up like a bar chart, tallest on the left and shortest on the right: top sorts the busiest to the top. A busy till stands first, in orange.',
    },
    'signals-and-kill': {
      camera: { position: [1, 3.5, 6.5], target: [0.8, 0.5, 0] },
      highlight: ['signal', 'till'],
      keyTerm: 'SIGTERM',
      description:
        'A small yellow envelope, SIGTERM, sits next to the orange till: kill has asked it politely to stop, and the till can tidy up first.',
    },
    sigkill: {
      camera: { position: [1, 3.5, 6.5], target: [0, 0.4, 0] },
      highlight: ['signal'],
      keyTerm: 'SIGKILL',
      description:
        'The till and its PID tag are gone. A pink block, SIGKILL, stands where it was: kill -9 removed it at once, with no chance to tidy up.',
    },
    'ctrl-c-and-ctrl-z': {
      camera: { position: [0, 4, 7.5], target: [0, 0.5, 0.6] },
      highlight: ['foreground', 'till'],
      keyTerm: 'Ctrl+Z',
      description:
        'The till stands on a teal foreground pad, but it has turned grey: Ctrl+Z has paused it. It’s still there, just not running. Behind it is an empty grey background shelf.',
    },
    'jobs-fg-bg': {
      camera: { position: [0, 4.5, 8], target: [0, 0.5, -0.4] },
      highlight: ['background', 'till'],
      keyTerm: 'bg and fg',
      description:
        'The till is orange again and has moved back onto the grey background shelf: bg let it carry on in the background, leaving the teal foreground pad free for your commands.',
    },
  },
  hotspots: [
    {
      id: 'till-process',
      label: 'The till process',
      explanation:
        'bash scripts/open-till.sh running: it writes an order to logs/live.log every two seconds until it gets a signal to stop.',
      position: [0, 1.2, 0.1],
    },
    {
      id: 'pid-tag',
      label: 'PID',
      explanation:
        'Every process has a process ID. ps and pgrep show it, and kill needs it. The numbers change every time a program starts.',
      position: [0, 1.8, 0.1],
    },
    {
      id: 'signals',
      label: 'Signals',
      explanation:
        'Short messages to a process: SIGTERM (kill) asks it to stop, SIGKILL (kill -9) stops it at once, SIGINT (Ctrl+C) interrupts it and SIGTSTP (Ctrl+Z) pauses it.',
      position: [1.6, 1, 0.1],
    },
  ],
});
