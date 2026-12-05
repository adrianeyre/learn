import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Software Architecture Styles · Microservices — Scene data (no Three.js): per-Step camera and descriptions, Hotspots
 * and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café split into separate services, each with its own process, with the network between them drawn as a cost',
  fallback: {
    image: '/scenes/software-architecture-styles-microservices.svg',
    alt: 'Two panels. First, labelled One process: one grey slab holding an orange Ordering block, a teal Supplies block and a violet Loyalty block side by side, with one database behind. Second, labelled Services: three separate slabs, each a process with its own port. On the left, a grey router with a yellow door, port 8000. In the middle, the cafe service with Ordering and Supplies, port 8001. On the right, the loyalty service, port 8002. Pink dashed lines, the network, run from the router to cafe, from the router to loyalty and from cafe to loyalty, each marked as something that can be slow or fail. Behind, one database is still joined to both cafe and loyalty.',
  },
  initial: {
    camera: { position: [0, 5, 12], target: [0.5, 0.8, 0] },
    description:
      'One grey slab, one process, holds three blocks side by side: orange Ordering, teal Supplies and violet Loyalty. Behind them, one database is joined to the slab by pipes.',
  },
  steps: {
    'what-a-microservice-is': {
      camera: { position: [1.5, 5, 12], target: [1.5, 0.8, 0] },
      highlight: ['loyalty'],
      keyTerm: 'Microservice',
      description:
        'The violet Loyalty block slides off onto a slab of its own, a separate process. A pink dashed line, the network, now joins the cafe service to Loyalty.',
    },
    'why-teams-split': {
      camera: { position: [4, 4.5, 11], target: [4, 0.8, 0] },
      highlight: ['loyalty', 'copies'],
      keyTerm: 'Independent scaling',
      description:
        "Two more see-through copies of Loyalty appear beside it. Only Loyalty is copied, because only Loyalty is busy. Ordering and Supplies don't change.",
    },
    'split-out-loyalty': {
      camera: { position: [-1.5, 4.5, 11], target: [-1, 0.8, 0] },
      highlight: ['router'],
      keyTerm: 'Router',
      description:
        'A grey router with a yellow front door rises on a slab of its own at the left. Pink dashed lines join it to the cafe service and to Loyalty. Tills only ever call the router.',
    },
    'run-the-services': {
      camera: { position: [0, 5.5, 12.5], target: [0, 0.8, 0] },
      highlight: ['messages', 'processes'],
      keyTerm: 'Three processes',
      description:
        'All three slabs light up: router, cafe and loyalty, three processes on three ports. White messages travel along the pink lines between them, as one order hops from the router to cafe, and from cafe to Loyalty.',
    },
    'what-it-costs': {
      camera: { position: [1, 6.5, 11], target: [0.5, 0.4, -0.8] },
      highlight: ['network', 'database'],
      keyTerm: 'The costs',
      description:
        'The pink network lines glow: every hop can be slow or fail. Behind, the one database lights up too, still joined to both cafe and Loyalty, so their data is shared but no longer saved in one transaction.',
    },
    'containers-and-compose': {
      camera: { position: [0, 5, 12.5], target: [0, 0.8, 0] },
      highlight: ['containers'],
      keyTerm: 'Containers',
      description:
        'A see-through box drops over each service: the router, cafe and Loyalty, each in a container of its own, the way Docker Compose would run them.',
    },
  },
  hotspots: [
    {
      id: 'router',
      label: 'The router',
      explanation: 'The front door on port 8000. It sends each request on to cafe or loyalty.',
      position: [-4, 0.65, 0],
    },
    {
      id: 'network',
      label: 'The network',
      explanation: 'A call between processes. Unlike a function call, it can be slow, get lost or fail.',
      position: [2.3, 0.75, 0.2],
    },
  ],
});
