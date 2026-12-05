import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SOLID Principles · Open/Closed — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'New discounts plugging into a price calculator without it being opened up',
  fallback: {
    image: '/scenes/solid-open-closed.svg',
    alt: 'Left: before. The price calculator box has its lid lifted off so a new STUDENT rule can be pushed into a stack of if and elif rules inside. Right: after. The calculator stays shut, with a row of three sockets on its front. STAFF and HAPPYHOUR discounts are plugged in, and the new STUDENT discount plugs into the third socket. A small list beside it names all three.',
  },
  initial: {
    camera: { position: [0, 4.2, 8], target: [0, 1, 0] },
    description:
      'A large purple box, the price calculator, sits on the floor with a grey lid on top. In front of it wait three small discount blocks: orange for STAFF, teal for HAPPYHOUR and pink for STUDENT.',
  },
  steps: {
    'a-new-discount': {
      camera: { position: [2.5, 5.5, 7], target: [0, 1.6, 0] },
      highlight: ['lid', 'chain'],
      keyTerm: 'Code smell',
      description:
        'The lid of the purple price calculator is lifted right off. Inside is a stack of yellow bars, the if and elif rules. The pink STUDENT discount is being pushed in on top of them, right next to the rules that already work.',
    },
    'open-and-closed': {
      camera: { position: [0, 3.5, 7.5], target: [0, 1, 0] },
      highlight: ['sockets', 'lid'],
      keyTerm: 'Open/Closed Principle',
      description:
        'The lid is back on and stays shut: the calculator is closed for modification. Three dark sockets appear along its front: it is open for extension.',
    },
    'the-discount-slot': {
      camera: { position: [-2, 3.5, 7], target: [0, 1, 0.5] },
      highlight: ['staff', 'happy-hour'],
      keyTerm: 'Abstract class',
      description:
        'The orange STAFF block and the teal HAPPYHOUR block slide into the first two sockets. Every discount has the same shape, so any of them fits the slot.',
    },
    'plug-in-a-new-discount': {
      camera: { position: [2.5, 3.5, 6.5], target: [0.5, 1, 0.5] },
      highlight: ['student'],
      keyTerm: 'Extension',
      description:
        'The pink STUDENT block slides into the third socket. The lid never moves and the calculator is not opened: the new discount is new code that fits the slot.',
    },
    'where-it-stops': {
      camera: { position: [4.5, 3.5, 6], target: [1.5, 1, 0] },
      highlight: ['list'],
      keyTerm: 'ALL_DISCOUNTS',
      description:
        'Beside the calculator, a small yellow board lists the discounts in use. It gains one more line for STUDENT. That small list changes; the calculator itself stays shut.',
    },
  },
  hotspots: [
    {
      id: 'price-calculator',
      label: 'Price calculator',
      explanation: 'Works out what an order costs. After the refactoring, it is never opened to add a discount.',
      position: [0, 1.2, 0],
    },
    {
      id: 'discount-slot',
      label: 'Discount slot',
      explanation:
        'The abstract Discount class: every discount has a code and an amount_off method, so any of them fits.',
      position: [0, 0.8, 1.1],
    },
  ],
});
