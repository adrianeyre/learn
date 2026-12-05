import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Design Patterns · Strategy — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A till with one slot, swapping discount cartridges in and out',
  fallback: {
    image: '/scenes/design-patterns-strategy.svg',
    alt: 'A grey till with a screen and one slot on top. An orange cartridge labelled happy hour sits in the slot. Beside the till, a rack holds the other cartridges, all the same shape: pink for loyalty, purple for staff, pale grey for no discount, and a new yellow one for student. A dashed arrow shows any cartridge can go into the slot.',
  },
  initial: {
    camera: { position: [0, 3.5, 9], target: [0, 1.2, 0] },
    description:
      'A grey till with a teal screen stands on the floor, a little to the left. It stands for Order, which needs a discount to work out its total.',
  },
  steps: {
    'the-discount-chain': {
      camera: { position: [-0.5, 3, 7], target: [-0.5, 1.4, 0] },
      highlight: ['chain'],
      keyTerm: 'An if/elif chain',
      description:
        'A tall, wobbly stack of small blocks is jammed into the top of the till, one block for each discount in the if/elif chain. Every new discount means adding another block to the till itself.',
    },
    'the-strategy-pattern': {
      camera: { position: [0.8, 3.5, 8.5], target: [0.8, 1.2, 0] },
      highlight: ['slot', 'cartridges'],
      keyTerm: 'Strategy',
      description:
        'The stack is gone. The till now has one slot on top, and the rack beside it holds cartridges of different colours but all the same shape: the discount strategies. Any one of them fits the slot.',
    },
    'discounts-as-objects': {
      camera: { position: [-0.5, 3, 7], target: [-0.5, 1.4, 0] },
      highlight: ['happy-hour', 'till'],
      keyTerm: 'Context',
      description:
        'The orange happy hour cartridge drops into the slot. The till stands for Order, the context: it just asks whatever is in its slot to apply the discount.',
    },
    'swap-at-run-time': {
      camera: { position: [0.8, 3.5, 8.5], target: [0.8, 1.2, 0] },
      highlight: ['loyalty'],
      keyTerm: 'Chosen at run time',
      description:
        'Happy hour goes back on the rack and the pink loyalty cartridge slides into the slot instead. The till has not changed at all; only the cartridge in its slot has.',
    },
    'a-new-discount': {
      camera: { position: [2, 3.2, 7.5], target: [2, 1, 0] },
      highlight: ['student'],
      keyTerm: 'Open/Closed',
      description:
        'A new yellow cartridge, the student discount, appears at the end of the rack. Nothing else moves: the till and the other cartridges stay exactly as they were.',
    },
    'when-to-use-strategy': {
      camera: { position: [0, 3.5, 9], target: [0, 1.2, 0] },
      highlight: ['slot'],
      keyTerm: 'Only when it pays',
      description:
        'The whole set is in view: one till with the loyalty cartridge in its slot, and a rack of the others. A slot is worth having when there are many cartridges and more keep arriving; for one or two that never change, a plain if is simpler.',
    },
  },
  hotspots: [
    {
      id: 'slot',
      label: 'Slot',
      explanation: 'Where the till holds its one discount strategy; any cartridge of the right shape fits.',
      position: [-1, 2.3, 0],
    },
    {
      id: 'rack',
      label: 'Rack of cartridges',
      explanation: 'The concrete strategies: NoDiscount, HappyHour, Loyalty, Staff and Student.',
      position: [2.4, 1, 0],
    },
  ],
});
