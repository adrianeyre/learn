import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Networking for Developers · Load Balancers — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café’s nginx load balancer sharing requests between menu-1 and menu-2: layer 4 and layer 7, round robin, least connections, a server going down and sticky sessions',
  fallback: {
    image: '/scenes/networking-for-developers-load-balancers.svg',
    alt: 'Three panels. First, "Round robin": a purple load balancer sends small teal requests to menu-1 and menu-2 in turn, even though menu-1 also has a big orange slow request. Second, "Least connections": menu-1 is busy with the orange slow request, so all four teal requests queue at menu-2. Third, "Health check": menu-2 is faded and crossed out after one pink failed attempt, and every request goes to menu-1.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0.5, 0.5, 0] },
    description:
      'A purple block on the left, the café’s nginx load balancer, and two teal blocks on the right: menu-1 at the back and menu-2 at the front.',
  },
  steps: {
    'share-the-work': {
      camera: { position: [0, 5, 10], target: [0.5, 0.5, 0] },
      highlight: ['balancer', 'servers'],
      keyTerm: 'Load balancer',
      description:
        'Small teal requests leave the purple load balancer and are shared out: two queue at menu-1 and two at menu-2, so neither copy of the service has to do all the work.',
    },
    'layer-4-and-layer-7': {
      camera: { position: [-2, 4, 7], target: [-1.5, 1, 0] },
      highlight: ['layers'],
      keyTerm: 'Layer 4 and layer 7',
      description:
        'The load balancer splits into two layers. The grey lower slab is layer 4: it sees only addresses and ports. The purple upper slab is layer 7: it reads each HTTP request, its path, headers and cookies.',
    },
    'round-robin': {
      camera: { position: [1, 5, 9], target: [1.5, 0.5, 0] },
      highlight: ['slow', 'requests'],
      keyTerm: 'Round robin',
      description:
        'A big orange block, a slow request, sits at menu-1. Round robin still takes turns: the four quick teal requests are split two and two, so two of them queue behind the slow one.',
    },
    'least-connections': {
      camera: { position: [1, 5, 9], target: [1.5, 0.5, 0] },
      highlight: ['requests'],
      keyTerm: 'Least connections',
      description:
        'menu-1 is still busy with the orange slow request, so it has one more open connection. All four quick teal requests go to menu-2, which has none.',
    },
    'health-checks': {
      camera: { position: [1, 5, 9], target: [1.5, 0.5, 0] },
      highlight: ['down', 'failed'],
      keyTerm: 'Health check',
      description:
        'menu-2 has stopped and fades out. A pink request stuck halfway to it is the one failed attempt; after it, nginx leaves menu-2 out and every teal request goes to menu-1.',
    },
    'sticky-sessions': {
      camera: { position: [1, 5, 9], target: [1.5, 0.5, 0] },
      highlight: ['sticky'],
      keyTerm: 'Sticky sessions',
      description:
        'Requests are coloured by visitor. Every yellow request, one basket, goes to menu-2, and every orange one, another basket, goes to menu-1: each visitor sticks to one server.',
    },
    'load-balancers-everywhere': {
      camera: { position: [1, 6, 11], target: [1.5, 0.5, 0] },
      highlight: ['balancer', 'servers'],
      keyTerm: 'Scaling out',
      description:
        'Two more grey servers join the pool behind the same load balancer, and the teal requests are shared among all four. The same pattern runs in clouds, Kubernetes and the café.',
    },
  },
  hotspots: [],
});
