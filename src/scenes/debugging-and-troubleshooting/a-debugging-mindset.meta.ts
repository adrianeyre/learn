import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Debugging & Troubleshooting · A Debugging Mindset — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture. Four stations, observe, hypothesise, test and learn, stand in a ring around the
 * café's wrong receipt; a marker goes round the loop until the cause is pinned down and the receipt is fixed.
 */
export default defineSceneMeta({
  title:
    "The debugging loop as four stations, observe, hypothesise, test and learn, in a ring around the café's wrong receipt, with a marker going round until the cause is found",
  fallback: {
    image: '/scenes/debugging-and-troubleshooting-a-debugging-mindset.svg',
    alt: 'A receipt for order 1001 stands in the middle: 2 lattes £6.60, 1 croissant £2.50, but the subtotal says £5.80, marked in pink as £3.30 short. Around it, four stations are joined by arrows in a circle: 1 Observe, "the subtotal is one latte short"; 2 Hypothesise, "the subtotal ignores quantities", written in a notes file; 3 Test, "3 lattes come to 330, not 990"; 4 Learn, "confirmed: fix subtotal in till.py". An arrow from Learn goes back to Observe, labelled "ruled out? go round again". Below, the fixed receipt says subtotal £9.10, total £8.60, 8 points, and a note reads: fix the cause in the till, not the symptom on the receipt.',
  },
  initial: {
    camera: { position: [0, 8, 10], target: [0, 0.5, 0] },
    description:
      "The café's receipt for order 1001 stands in the middle, its subtotal glowing pink because it's wrong. Four empty stations wait in a ring around it.",
  },
  steps: {
    'what-a-bug-is': {
      camera: { position: [0, 4.5, 6.5], target: [0, 1, 0] },
      highlight: ['receipt', 'gap'],
      keyTerm: 'Expected vs actual',
      description:
        'The receipt is the bug: its lines add up to £9.10, but the subtotal says £5.80. A small pink block beside it shows the gap, £3.30, the size of one latte.',
    },
    'the-practice-repository': {
      camera: { position: [0, 8, 10], target: [0, 0.5, 0] },
      highlight: ['stations'],
      keyTerm: 'The debugging loop',
      description:
        'Four stations rise in a ring around the receipt: observe, hypothesise, test and learn. Every bug in the Course goes round the same loop.',
    },
    observe: {
      camera: { position: [-4, 5, 6], target: [-1.8, 0.6, 1.8] },
      highlight: ['observe', 'gap'],
      keyTerm: 'Observe',
      description:
        'The marker stops at the violet station, observe. The gap is measured exactly: £3.30 short, exactly one latte, while the lines and the meal deal are right.',
    },
    hypothesise: {
      camera: { position: [-4, 5, -2], target: [-1.8, 0.6, -1.8] },
      highlight: ['hypothesise', 'note'],
      keyTerm: 'Hypothesis',
      description:
        'The marker moves on to the yellow station, hypothesise. A note is written before any code changes: the subtotal ignores quantities.',
    },
    test: {
      camera: { position: [4, 5, -2], target: [1.8, 0.6, -1.8] },
      highlight: ['test'],
      keyTerm: 'Experiment',
      description:
        'At the teal station, test, a small experiment runs: three lattes come to 330, the price of one. The prediction could have failed, and it held.',
    },
    learn: {
      camera: { position: [4, 5, 6], target: [1.8, 0.6, 1.8] },
      highlight: ['learn', 'stations'],
      keyTerm: 'Learn',
      description:
        'At the orange station, learn, the hypothesis is confirmed. Had it been ruled out, the marker would carry on round the ring to observe again, with one cause crossed off.',
    },
    'cause-not-symptom': {
      camera: { position: [0, 6, 8], target: [0, 0.6, 0.6] },
      highlight: ['receipt', 'shared'],
      keyTerm: 'Cause, not symptom',
      description:
        "The fix goes into the till, which the receipt, the loyalty points and the day report all share. The receipt's subtotal turns teal, and so do the two blocks beside it: every place that used the bill is right again.",
    },
  },
  hotspots: [],
});
