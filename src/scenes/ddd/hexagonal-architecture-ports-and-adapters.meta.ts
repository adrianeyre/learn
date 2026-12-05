import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Domain-Driven Design · Hexagonal Architecture (Ports & Adapters) — Scene data (no Three.js): per-Step camera
 * and descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The café domain as a hexagon, with a command line, a test and Order stores plugged into sockets in its sides',
  fallback: {
    image: '/scenes/ddd-hexagonal-architecture-ports-and-adapters.svg',
    alt: 'Two panels. First, "Mixed together": a purple hexagon holds the Ordering, Loyalty and Supplies blocks, but a terminal and an in-memory store box sit on top of it, mixed in with the domain. Second, "Ports and adapters": the terminal and the store have moved outside. Dark sockets in the hexagon\'s sides are the ports. On the left, the command line and a test are plugged into the driving ports. On the right, a yellow JSON file is plugged into the Order store port, with the in-memory store waiting beside it, ready to swap in. Every adapter points into the hexagon; nothing inside points out.',
  },
  initial: {
    camera: { position: [0, 7, 9], target: [0, 0.6, 0] },
    description:
      "A purple hexagon, the café's domain, sits in the middle. On top are three blocks: Ordering, Loyalty and Supplies.",
  },
  steps: {
    'inside-and-outside': {
      camera: { position: [0, 6.5, 7.5], target: [0, 1, 0] },
      highlight: ['cli', 'memory'],
      keyTerm: 'Mixed together',
      description:
        'A terminal and a grey in-memory store box sit on top of the hexagon, mixed in with Ordering, Loyalty and Supplies. The machinery and the domain share one home.',
    },
    'the-hexagon': {
      camera: { position: [0, 8, 10], target: [0, 0.6, 0] },
      highlight: ['hexagon'],
      keyTerm: 'Inside and outside',
      description:
        'The terminal and the store box move off the hexagon, out into the space around it. Only the domain is left inside.',
    },
    ports: {
      camera: { position: [0, 4.5, 7], target: [0, 0.6, 0] },
      highlight: ['sockets'],
      keyTerm: 'Ports',
      description:
        "Dark sockets in the hexagon's sides light up. They are the ports: two on the left for driving the café, and one on the right for keeping Orders.",
    },
    adapters: {
      camera: { position: [1, 6, 8.5], target: [0, 0.6, 0] },
      highlight: ['cli', 'test', 'json'],
      keyTerm: 'Adapters',
      description:
        'The adapters plug in. On the left, the terminal and a test plug into the driving ports. On the right, a yellow JSON file plugs into the Order store port, and the grey in-memory store waits beside it, ready to swap in.',
    },
    'keep-the-outside-out': {
      camera: { position: [-1, 6.5, 7.5], target: [0, 1, 0] },
      highlight: ['receipt', 'light'],
      keyTerm: 'Hexagon test',
      description:
        'A small yellow receipt file sneaks onto the hexagon, inside the domain. The test light beside the hexagon turns red at once: the outside has leaked in.',
    },
  },
  hotspots: [],
});
