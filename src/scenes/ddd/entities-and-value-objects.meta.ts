import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Domain-Driven Design · Entities & Value Objects — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A customer whose name badge stays the same over time, beside interchangeable coins of equal value',
  fallback: {
    image: '/scenes/ddd-entities-and-value-objects.svg',
    alt: 'Two halves. Left, labelled Entity: the same customer drawn twice, on Monday with a teal shirt and a loyalty card with 1 stamp, and on Friday with a violet shirt and a card with 5 stamps. Both wear the same yellow name badge reading C42, and an equals sign joins them. Right, labelled Value object: three identical gold coins marked 320p, with curved arrows showing two of them swapping places, under a glass cover marked "never changes". A tiny pink sliver beside the coins, marked 5.800000000000001, is crossed out.',
  },
  initial: {
    camera: { position: [0, 4.5, 8.5], target: [0, 0.8, 0] },
    description:
      'On the left stands customer C42, wearing a yellow name badge and holding a loyalty card. On the right, three gold coins of the same value lie in a row.',
  },
  steps: {
    'a-penny-out': {
      camera: { position: [3.5, 3, 5.5], target: [2.6, 0.3, 0] },
      highlight: ['sliver'],
      keyTerm: 'Float',
      description:
        'The coins add up to a total, but a tiny pink sliver lies beside them: the fraction of a penny that floats leave behind when 3.20 and 2.60 are added up.',
    },
    'value-objects': {
      camera: { position: [2.6, 3.5, 6], target: [2.6, 0.3, 0] },
      highlight: ['coins'],
      keyTerm: 'Value object',
      description:
        'The sliver is gone: Money is whole pence. Two coins swap places, and nothing about the total changes, because each coin is only its value. Any 320p is as good as another.',
    },
    'rules-inside-values': {
      camera: { position: [2.6, 3.5, 6.5], target: [2.6, 0.5, 0] },
      highlight: ['glass'],
      keyTerm: 'Immutable',
      description:
        "A glass cover comes down over the coins. They can't be changed, only replaced, and the rules about money, such as whole pence and never negative, are checked as each one is made.",
    },
    entities: {
      camera: { position: [-2, 3.5, 6.5], target: [-2, 1, 0] },
      highlight: ['badge'],
      keyTerm: 'Entity',
      description:
        "Days pass. Customer C42 moves along, now in a violet shirt, and their card fills up to 5 stamps. The yellow name badge, their identity, stays exactly the same: it's still C42.",
    },
    'which-is-which': {
      camera: { position: [0, 5, 9], target: [0, 0.8, 0] },
      highlight: ['badge', 'coins'],
      keyTerm: 'Entity or value object?',
      description:
        'Both side by side. The customer is followed through time by their badge: an entity. The coins are swapped freely by their value: value objects.',
    },
  },
  hotspots: [
    {
      id: 'badge',
      label: 'Name badge',
      explanation: "The customer's identity, C42. It stays the same while everything else changes.",
      position: [-2.5, 1.3, 0.4],
    },
    {
      id: 'coins',
      label: 'Coins',
      explanation: 'Value objects: equal when their value is equal, and safe to swap.',
      position: [2.6, 0.3, 0],
    },
  ],
});
