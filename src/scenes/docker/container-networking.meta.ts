import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Docker · Container Networking — Scene data (no Three.js): per-Step camera
 * and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Containers on Docker networks, with a port published from the host',
  fallback: {
    image: '/scenes/docker-container-networking.svg',
    alt: 'Your computer holds three Docker networks: the default bridge, cafe-net and other-net. On cafe-net, a curl container reaches the café container by its name, cafe. Host port 8000 leads into the café. A container on other-net cannot reach the café.',
  },
  initial: {
    camera: { position: [0, 6.5, 10], target: [0, 0.5, 0] },
    description: 'A wide grey platform, your computer, with a teal pad on it: the default bridge network.',
  },
  steps: {
    'own-network': {
      camera: { position: [-3.3, 4, 6], target: [-3.3, 0.6, 0] },
      highlight: ['cafe', 'bridge'],
      keyTerm: 'Default bridge',
      description:
        'Close-up of the teal default bridge pad on your computer. The café container (pink) sits on it with its own IP address. Nothing links it to the outside yet.',
    },
    'publish-a-port': {
      camera: { position: [-1.5, 4, 7.5], target: [-3.3, 0.6, 1] },
      highlight: ['port', 'port-link'],
      keyTerm: 'Published port',
      description:
        'A yellow plug, host port 8000, appears on the front edge of your computer. A line runs from it into the café container on port 8000.',
    },
    'user-defined-network': {
      camera: { position: [0, 5, 8], target: [0, 0.5, 0] },
      highlight: ['cafe-net', 'cafe'],
      keyTerm: 'User-defined network',
      description:
        'A new purple pad, cafe-net, sits beside the default bridge. The café container has moved onto cafe-net, and the host port 8000 plug has moved with it.',
    },
    'find-by-name': {
      camera: { position: [0.5, 4, 6], target: [0.3, 0.6, 0] },
      highlight: ['curl', 'dns-link'],
      keyTerm: 'DNS',
      description:
        'A second, yellow container, curl, joins cafe-net. A purple line joins it to the café: it found the café by the name cafe.',
    },
    'separate-networks': {
      camera: { position: [2, 5, 8], target: [1.5, 0.5, 0] },
      highlight: ['other-net', 'stranger'],
      keyTerm: 'Network isolation',
      description:
        'An orange pad, other-net, appears on the right with its own container. There is no line between it and the café: containers on different networks cannot reach each other.',
    },
    'tidy-up': {
      camera: { position: [0, 6.5, 10], target: [0, 0.5, 0] },
      highlight: ['none-box', 'bridge'],
      keyTerm: 'Clean up',
      description:
        'The café, curl, cafe-net and other-net are gone. Only the built-in default bridge pad is left, plus a lone container on the right that sits on no network at all, like one started with --network none.',
    },
  },
  hotspots: [
    {
      id: 'host-port',
      label: 'Host port 8000',
      explanation:
        'A published port. Visits to port 8000 on your computer are passed to port 8000 inside the café container. The host port comes first in --publish 8000:8000.',
      position: [-0.6, 0.6, 2.3],
    },
    {
      id: 'cafe-net',
      label: 'cafe-net',
      explanation:
        'A user-defined bridge network. Its built-in DNS lets containers on it find each other by name, so curl can visit http://cafe:8000/.',
      position: [0.3, 0.5, 1.2],
    },
    {
      id: 'default-bridge',
      label: 'Default bridge',
      explanation:
        'The network Docker uses when you do not choose one. Each container on it gets an IP address, but containers cannot find each other by name.',
      position: [-3.3, 0.5, 1.2],
    },
  ],
});
