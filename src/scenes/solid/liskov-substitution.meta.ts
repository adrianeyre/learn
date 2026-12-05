import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SOLID Principles · Liskov Substitution — Scene data (no Three.js): per-Step
 * camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Payment methods swapped into the same till slot, and the one that breaks the promise jams it',
  fallback: {
    image: '/scenes/solid-liskov-substitution.svg',
    alt: 'A till with one payment slot and a yellow promise sign above it: return a result, never raise an error. Card and cash slot in and the till works. The gift card slots in and a pink alarm shows the till jammed. After the fix, all three payment methods pass the same contract tests, each with a tick.',
  },
  initial: {
    camera: { position: [0, 4, 8], target: [0, 1.2, 0] },
    description:
      'A grey till with a purple screen and a payment slot on top. Beside it wait three payment methods: a purple card, a teal bundle of cash and an orange gift card.',
  },
  steps: {
    'a-promise': {
      camera: { position: [0, 3.6, 6], target: [0, 2, 0] },
      highlight: ['promise'],
      keyTerm: 'Contract',
      description:
        'A yellow sign lights up above the till screen. It is the promise every payment method makes: always give back a result, and never raise an error.',
    },
    'swap-them-in': {
      camera: { position: [-2.5, 4, 7], target: [-0.5, 1, 0] },
      highlight: ['card', 'drawer'],
      keyTerm: 'Subtype',
      description:
        'The purple card slides into the slot and the till drawer opens: the payment worked. The teal cash waits its turn; it fits the same slot and keeps the same promise.',
    },
    'the-till-jams': {
      camera: { position: [2, 4.5, 6.5], target: [0, 1.6, 0] },
      highlight: ['gift', 'alarm'],
      keyTerm: 'Broken promise',
      description:
        'The orange gift card slides into the slot. Instead of a result, a pink alarm block pops up above the till and the drawer stays jammed shut: the gift card raised an error the till was promised would never happen.',
    },
    'keep-the-promise': {
      camera: { position: [0, 4.5, 7.5], target: [-0.8, 1, 0] },
      highlight: ['ticks', 'gift'],
      keyTerm: 'Contract tests',
      description:
        'The alarm is gone. The fixed gift card sits in the slot and the till carries on. A yellow tick rises above each payment method: card, cash and gift card all pass the same contract tests.',
    },
    'spotting-breaks': {
      camera: { position: [-2.6, 2.6, 4.5], target: [-2.6, 0.4, 0] },
      highlight: ['gift', 'card', 'cash'],
      keyTerm: 'Substitution',
      description:
        'Close up on the three payment methods side by side. They look different, but each one can be swapped into the slot because each keeps the same promise.',
    },
  },
  hotspots: [
    {
      id: 'slot',
      label: 'Payment slot',
      explanation: 'The till calls pay on whatever is in the slot, and only checks whether the result was approved.',
      position: [0, 1.5, 0.5],
    },
    {
      id: 'promise',
      label: 'The promise',
      explanation: 'PaymentMethod.pay returns a PaymentResult, with approved=False if it cannot pay, and never raises.',
      position: [0, 2.7, -0.4],
    },
  ],
});
