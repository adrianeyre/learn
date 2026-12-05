import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Setting Direction · Diagnosing the Challenge — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: "Rumelt's strategy kernel as three floor squares, from diagnosis to guiding policy to coherent actions",
  fallback: {
    image: '/scenes/setting-direction-diagnosing-the-challenge.svg',
    alt: 'Three coloured squares sit on the floor in a row, joined by short grey paths, showing Richard Rumelt\'s strategy kernel from left to right. On the left, diagnosis (pink) holds the café\'s data: a tall grey bar showing that about 60% of takings come between 7:30 and 9:30 on weekday mornings, beside a shorter bar for the rest of the day; a line of four purple people waiting about 9 minutes in the morning queue, with a fifth, see-through, stepping away, because about 1 in 5 give up at the peak; and an orange crux block: our mornings bring in most of our money and they\'re where we\'re slowest. In the middle, guiding policy (yellow) holds an orange signpost: win the morning for our regulars, quick and personal, not cheap. On the right, coherent actions (teal) holds three purple blocks side by side: order ahead on the app with a place to collect, a second person on the bar from 7:30 to 9:30, and no price war. Behind the kernel, off to the side, float two pieces of bad strategy: a see-through grey cloud of fluff, "an outstanding, customer-centric coffee experience", and a lone grey goal block, "grow sales by 10%".',
  },
  initial: {
    camera: { position: [0, 8, 10], target: [0, 0, 0] },
    description:
      'Three coloured squares lie on the floor in a row, joined by short grey paths: pink on the left, yellow in the middle and teal on the right. You, a purple figure, stand at the front.',
  },
  steps: {
    'the-strategy-kernel': {
      camera: { position: [0, 8, 10], target: [0, 0, 0] },
      highlight: ['diagnosis', 'policy', 'actions', 'paths'],
      keyTerm: 'Strategy kernel',
      description:
        'All three squares glow, with the paths between them. On the left is diagnosis (pink): what’s going on. In the middle is guiding policy (yellow): our approach. On the right is coherent actions (teal): what we’ll do. Each one leads to the next.',
    },
    'finding-the-crux': {
      camera: { position: [-3.4, 5, 6], target: [-3.4, 0.4, 0] },
      highlight: ['takings', 'queue', 'leaver'],
      keyTerm: 'Crux',
      description:
        'The camera moves to the pink diagnosis square, where the café’s data appears. A tall grey bar shows about 60% of takings come between 7:30 and 9:30 on weekdays, beside a shorter bar for the rest of the day. A line of four purple people waits in the morning queue, about 9 minutes at the peak, and a fifth, see-through, steps away: about 1 in 5 give up and leave.',
    },
    'writing-the-diagnosis': {
      camera: { position: [-3.4, 4.5, 5.5], target: [-3.4, 0.4, 0.4] },
      highlight: ['diagnosis', 'crux'],
      keyTerm: 'Diagnosis',
      description:
        'An orange block, the crux, rises out of the pink diagnosis square and glows beside the data. It reads: the chain will be quickest and cheapest for people in a hurry; our mornings bring in most of our money and they’re where we’re slowest; if the queue sends our regulars to the chain, we lose them.',
    },
    'guiding-policy-and-actions': {
      camera: { position: [1.7, 6, 8], target: [1.7, 0.6, 0] },
      highlight: ['signpost', 'coherent', 'paths'],
      keyTerm: 'Guiding policy and coherent actions',
      description:
        'An orange signpost rises on the yellow guiding policy square: win the morning for our regulars, quick and personal, not cheap. On the teal square, three purple action blocks glow side by side, fitting together: order ahead on the app with a place to collect, a second person on the bar from 7:30 to 9:30, and no price war.',
    },
    'spotting-bad-strategy': {
      camera: { position: [0, 7, 9], target: [0, 0.4, -1.4] },
      highlight: ['fluff', 'goal'],
      keyTerm: 'Bad strategy',
      description:
        'Behind the kernel, off to the side, two grey shapes glow. A see-through cloud is fluff: “an outstanding, customer-centric coffee experience”, which could belong to any café. A lone block is a goal mistaken for strategy: “grow sales by 10%”. Neither is joined to the diagnosis, so neither says what’s in the way or how to get past it.',
    },
  },
  hotspots: [],
});
