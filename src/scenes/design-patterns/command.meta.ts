import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Design Patterns · Command — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Till button presses become order slips on a spike, ready to be undone or replayed',
  fallback: {
    image: '/scenes/design-patterns-command.svg',
    alt: 'A till on the left, a spike in the middle and an order tray on the right. Three slips are pushed onto the spike: "add Latte", "add Tea" and "set discount". The top slip, "set discount", is lifted off the spike with an arrow labelled "undo", and the discount tag leaves the tray, which still holds a latte and a tea. Below, the three slips are laid out in a row labelled "history: a log you can replay".',
  },
  initial: {
    camera: { position: [0, 4, 10], target: [0, 1, 0] },
    description:
      'A grey till stands on the left with three buttons on top. In the middle is an empty spike for order slips. On the right is an empty teal tray: the order.',
  },
  steps: {
    'the-till-forgets': {
      camera: { position: [0, 4, 10], target: [0, 1, 0] },
      highlight: ['till', 'order'],
      keyTerm: 'No memory',
      description:
        'Staff press the till buttons and a latte, a tea and a pink discount tag land on the order tray. The spike stays empty: the till keeps no record of the presses, so nothing can undo them.',
    },
    'requests-as-objects': {
      camera: { position: [-2, 3.5, 7.5], target: [-2, 1.2, 0] },
      highlight: ['slips'],
      keyTerm: 'Command',
      description:
        'This time pressing the latte button prints a yellow order slip above the till. The request is now an object: it can be stored, read and reversed. The tray waits for the slip to be carried out.',
    },
    'the-till-keeps-a-history': {
      camera: { position: [0.5, 4, 8.5], target: [0.5, 1, 0] },
      highlight: ['spike', 'slips'],
      keyTerm: 'History and undo',
      description:
        'Three slips went onto the spike, newest on top: add a latte, add a tea, set a discount. Undo lifts the top slip, the pink discount, off the spike, and the pink tag leaves the tray. The latte and tea stay.',
    },
    'a-log-you-could-replay': {
      camera: { position: [0.5, 5, 9.5], target: [0.5, 0.5, 1] },
      highlight: ['slips', 'replay'],
      keyTerm: 'Replay',
      description:
        'The slips are laid out in a row in front: a log of every press, in order. Running them again on a second, empty tray rebuilds the same order exactly: a latte, a tea and the discount.',
    },
    'when-not-to-use-command': {
      camera: { position: [0, 4, 10], target: [0, 1, 0] },
      highlight: ['call'],
      keyTerm: 'Just call it',
      description:
        'No slips and no spike in use: a thin violet line runs straight from the till to the tray, and a tea lands on it. With no undo, queue or log needed, a plain method call is all it takes.',
    },
    'where-you-meet-command': {
      camera: { position: [0, 4.5, 8], target: [0, 1.4, 0] },
      highlight: ['spike'],
      keyTerm: 'Everywhere',
      description:
        'The spike holds a tall stack of slips: a long history of commands. Editor undo, database migrations, task queues and menu actions all keep a pile like this, ready to undo, replay or run later.',
    },
  },
  hotspots: [
    {
      id: 'spike',
      label: 'Spike of slips',
      explanation: "The till's history: every command it has run, newest on top.",
      position: [0, 1.9, 0],
    },
    {
      id: 'order',
      label: 'Order tray',
      explanation: 'The receiver: the order the commands change.',
      position: [3.2, 0.8, 0],
    },
  ],
});
