import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Domain-Driven Design · Domain Events — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title: 'A bell rung on the Ordering island, heard by the Loyalty, Supplies and Kitchen islands',
  fallback: {
    image: '/scenes/ddd-domain-events.svg',
    alt: 'Three panels. First, "Told by hand": the purple Ordering island is joined to the pink Loyalty island and the orange Supplies island by stepping stones, because Ordering\'s code tells each one what to do. Second, "OrderPlaced": the stepping stones are gone, a yellow bell on the Ordering island rings, and its sound reaches both other islands, so Loyalty adds a Stamp and Supplies adds a crate. Third, "A new listener": a teal Kitchen island has appeared and hears the same bell, while the Ordering island is unchanged.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.4, 0] },
    description:
      'Three islands: a purple Ordering island on the left, a pink Loyalty island at the back right and an orange Supplies island at the front right. Stepping stones join Ordering to both of the others.',
  },
  steps: {
    'one-order-three-jobs': {
      camera: { position: [0, 6, 9], target: [0, 0.4, 0] },
      highlight: ['stones'],
      keyTerm: 'Told by hand',
      description:
        "A cup, a new Order, sits on the Ordering island. Stepping stones lead from it to Loyalty and to Supplies: Ordering's code walks over to each one and tells it what to do.",
    },
    'what-a-domain-event-is': {
      camera: { position: [-4, 4.5, 6], target: [-3, 1, 0] },
      highlight: ['bell'],
      keyTerm: 'Domain event',
      description:
        'The stepping stones sink away. In their place, a yellow bell stands on the Ordering island. Ringing it says one thing: an Order was placed.',
    },
    'record-then-publish': {
      camera: { position: [-3, 5, 7], target: [-2, 1.2, 0] },
      highlight: ['bell', 'sound'],
      keyTerm: 'Publish',
      description:
        'The bell rings. Its sound, three yellow notes, rises from the Ordering island. The bell does not know who will hear it.',
    },
    'loyalty-and-supplies-react': {
      camera: { position: [3, 6, 8], target: [1.5, 0.6, 0] },
      highlight: ['loyalty', 'supplies'],
      keyTerm: 'Handlers',
      description:
        'The sound reaches the Loyalty and Supplies islands. Each reacts in its own way: a Stamp card rises on Loyalty, and a new crate appears on Supplies.',
    },
    'a-new-reaction': {
      camera: { position: [0, 7.5, 9], target: [0, 0.4, -0.6] },
      highlight: ['kitchen'],
      keyTerm: 'New listener',
      description:
        'A teal Kitchen island rises at the back and hears the same bell. Nothing on the Ordering island changed: it simply rings, and whoever is listening reacts.',
    },
  },
  hotspots: [],
});
