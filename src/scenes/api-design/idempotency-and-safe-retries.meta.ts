import { defineSceneMeta } from '../../lib/scene/types';

/**
 * API Design · Idempotency & Safe Retries — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A till retrying the same order after a dropped connection, and the API recognising its key so only one latte is made',
  fallback: {
    image: '/scenes/api-design-idempotency-and-safe-retries.svg',
    alt: 'Three panels. First, "Dropped": a purple till on the left sends a yellow order across a bridge to a teal API counter on the right, but the middle of the bridge has fallen away, so the answer never gets back. Second, "No key: two lattes": the till has sent the same order twice, and two latte cups stand on the counter, marked "orders 24 and 25". Third, "Same key: one latte": both orders carry an orange key tag saying till-1-0042, a notebook on the counter lists that key next to order 24, only one latte cup stands on the counter, and the answer going back says "order 24, replayed".',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.5, 0] },
    description:
      "A purple till on the left and a teal counter, the café's ordering API, on the right, joined by a bridge: the café's Wi-Fi. Orders travel across it to the API, and answers travel back.",
  },
  steps: {
    'why-clients-retry': {
      camera: { position: [0, 5, 8], target: [0, 0.6, 0] },
      highlight: ['bridge', 'answer'],
      keyTerm: 'Timeout',
      description:
        "A yellow order for a latte crosses the bridge and reaches the API. On the way back, the middle of the bridge falls away and the pink answer drops out of sight. The till hears nothing, so it can't tell whether the latte was made.",
    },
    'a-retry-makes-two-orders': {
      camera: { position: [2.5, 4.5, 7], target: [2, 0.6, 0] },
      highlight: ['cup-2'],
      keyTerm: 'Duplicate',
      description:
        'The bridge is back, and the till retries, sending the same order again. The API makes it again: a second latte cup appears on the counter beside the first. Orders 24 and 25, for one latte.',
    },
    'an-idempotency-key': {
      camera: { position: [-1, 5, 8], target: [0, 0.6, 0] },
      highlight: ['key', 'notebook'],
      keyTerm: 'Idempotency-Key',
      description:
        "The second cup is gone. The order now carries an orange key tag, the till's key for this order. A notebook appears on the counter, where the API writes down each key it has seen and the order it made.",
    },
    'a-test-first': {
      camera: { position: [0, 6.5, 9], target: [0, 1.2, 0] },
      highlight: ['checker', 'cup-2'],
      keyTerm: 'Red test',
      description:
        'A test hovers above the counter and sends two identical orders with the same key. Two cups appear again, so the test fails, and its light turns red.',
    },
    'make-it-pass': {
      camera: { position: [0, 6.5, 9], target: [0, 1.2, 0] },
      highlight: ['checker', 'notebook'],
      keyTerm: 'Green test',
      description:
        "The API now checks the notebook before making anything. The test's two orders make only one cup, so the test passes, and its light turns green.",
    },
    'retry-safely': {
      camera: { position: [0, 5, 8], target: [0, 0.6, 0] },
      highlight: ['answer', 'notebook'],
      keyTerm: 'Replayed',
      description:
        'The till retries with the same key. The API finds the key in its notebook, makes nothing new and sends back the same order 24, marked as replayed. One latte stands on the counter.',
    },
  },
  hotspots: [],
});
