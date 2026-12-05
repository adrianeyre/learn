import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Design Patterns · Adapter — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: "A travel plug letting Acme's card reader fit the café's till socket",
  fallback: {
    image: '/scenes/design-patterns-adapter.svg',
    alt: "Two panels. Left, \"Doesn't fit\": the purple till has a socket with two flat slots, and the orange Acme card reader has three round pins, so it can't plug in. Right, \"With an adapter\": a teal travel plug sits between them. Its two flat pins go into the till's socket and Acme's three pins go into its other side. Labels name the till's charge(pence), the adapter AcmeCardReader and Acme's request_payment. The till's light is green.",
  },
  initial: {
    camera: { position: [0, 3.5, 9], target: [0, 1, 0] },
    description:
      "On the left stands the till, a purple block with a grey socket on its side. On the right stands Acme's card reader, an orange block with three pins sticking out.",
  },
  steps: {
    'a-terminal-that-does-not-fit': {
      camera: { position: [-0.5, 2.5, 6.5], target: [-1, 0.8, 0] },
      highlight: ['socket', 'acme-pins'],
      keyTerm: 'Interface',
      description:
        "Acme's reader slides up to the till, but its three round pins don't match the socket's two flat slots. The light on the till turns pink: the till can't charge.",
    },
    'change-neither-side': {
      camera: { position: [0, 3.5, 9], target: [0, 1, 0] },
      highlight: ['till', 'acme'],
      keyTerm: "Don't change either side",
      description:
        "The reader slides back. The till and Acme's reader both glow: neither one should be reshaped. Acme's code isn't the café's, and the till shouldn't learn about Acme.",
    },
    'the-adapter-pattern': {
      camera: { position: [0, 3, 8], target: [0, 1, 0] },
      highlight: ['adapter'],
      keyTerm: 'Adapter',
      description:
        "A teal travel plug appears between them. One side has two flat pins that fit the till's socket. The other side takes Acme's three pins.",
    },
    'the-acme-card-reader': {
      camera: { position: [-0.5, 2.8, 7], target: [-1, 0.8, 0] },
      highlight: ['adapter', 'lamp'],
      keyTerm: 'AcmeCardReader',
      description:
        "The adapter plugs into the till, and Acme's reader plugs into the adapter. The light on the till turns green: the till charges pence and the adapter asks Acme for pounds.",
    },
    'testing-the-adapter': {
      camera: { position: [0.5, 2.8, 7], target: [-0.5, 0.8, 0] },
      highlight: ['acme', 'adapter'],
      keyTerm: 'Mock',
      description:
        "Acme's reader turns see-through: in a test it's a mock, a stand-in with the same shape that records what the adapter asked it for. The adapter can't tell the difference.",
    },
    'adapter-or-decorator': {
      camera: { position: [0.5, 3.2, 8.5], target: [0.5, 0.9, 0] },
      highlight: ['adapter', 'sleeve'],
      keyTerm: 'Adapter or Decorator',
      description:
        'On the right, a drink appears with a pink sleeve wrapped around it, a decorator: still the same drink, with something added. The teal adapter is different: it changes the shape and adds nothing.',
    },
    'when-and-where': {
      camera: { position: [0, 3.5, 9], target: [0, 1, 0] },
      highlight: ['house-reader'],
      keyTerm: 'If you own both sides',
      description:
        "The adapter and Acme's reader step aside. The café's own yellow house reader, with two flat pins that already match, plugs straight into the till. No adapter needed when you own both sides.",
    },
  },
  hotspots: [
    {
      id: 'socket',
      label: 'Till socket',
      explanation: 'The interface the till expects: charge(pence), returning True or False.',
      position: [-2.1, 1.6, 0],
    },
    {
      id: 'adapter',
      label: 'Adapter',
      explanation: "AcmeCardReader: it fits the till's socket on one side and Acme's pins on the other.",
      position: [0, 1.8, 0],
    },
  ],
});
