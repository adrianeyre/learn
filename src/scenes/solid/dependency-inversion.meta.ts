import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SOLID Principles · Dependency Inversion — Scene data (no Three.js): per-Step camera and
 * captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The order service depending on a receipt printer abstraction that a real and a fake printer both plug into',
  fallback: {
    image: '/scenes/solid-dependency-inversion.svg',
    alt: 'Left, before: OrderService points straight at the real printer, so every test prints a real receipt into receipts.txt. Right, after: OrderService points at a ReceiptPrinter abstraction. The real TillPrinter and a FakePrinter for tests both plug into it, and build_order_service chooses the real one.',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.6, 0] },
    description:
      'A purple block on the left, the OrderService. A grey block on the right, the real receipt printer, joined to it by a bar.',
  },
  steps: {
    'policy-and-details': {
      camera: { position: [0, 6, 10], target: [0, 0.6, 0] },
      highlight: ['order-service', 'direct-link'],
      keyTerm: 'Dependency',
      description:
        'The purple OrderService, the business rule, glows on the left. A bar runs straight from it to the grey real printer on the right: the business rule depends directly on a detail.',
    },
    'tests-print-real-receipts': {
      camera: { position: [3, 5, 8], target: [2, 0.6, 0] },
      highlight: ['receipts', 'tests'],
      keyTerm: 'Side effect',
      description:
        'An orange tests block sits in front of the OrderService. Each time the tests run, a white receipt stacks up on the real printer: test receipts landing in the real receipts file.',
    },
    'depend-on-an-abstraction': {
      camera: { position: [0, 6.5, 9], target: [0, 0.6, 0] },
      highlight: ['abstraction'],
      keyTerm: 'Abstraction',
      description:
        'A yellow slab, the ReceiptPrinter abstraction, appears in the middle. The direct bar is gone. Now OrderService points at the slab, and the grey TillPrinter plugs into the slab from the other side.',
    },
    'pass-the-parts-in': {
      camera: { position: [-2, 6, 9], target: [-1, 0.6, -1] },
      highlight: ['app'],
      keyTerm: 'Composition root',
      description:
        'A pink block at the back, build_order_service, glows. It hands the real TillPrinter to the OrderService. This is the one place that chooses the real parts.',
    },
    'fake-printer': {
      camera: { position: [3, 5.5, 8.5], target: [2, 0.6, 1] },
      highlight: ['fake', 'tests'],
      keyTerm: 'Fake',
      description:
        'A small teal FakePrinter plugs into the yellow slab next to the real printer. The orange tests block uses it, and no new receipts stack up on the real printer.',
    },
    'inversion-vs-injection': {
      camera: { position: [0, 7, 9.5], target: [0, 0.6, 0] },
      highlight: ['links'],
      keyTerm: 'Inversion',
      description:
        'The whole picture from above. The bars from OrderService, TillPrinter and FakePrinter all glow, and all point at the yellow ReceiptPrinter slab in the middle: the dependency has been turned round.',
    },
  },
  hotspots: [],
});
