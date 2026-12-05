import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Networking for Developers · IP Addresses & Subnets — Scene data (no Three.js): per-Step camera and captions and
 * the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The Learn Café’s two subnets, with the toolbox standing on both, its loopback and its doors',
  fallback: {
    image: '/scenes/networking-for-developers-ip-addresses-subnets.svg',
    alt: 'Two floor tiles side by side: a purple café network, 172.30.80.0/24, with the orange proxy and two teal menu services on it, and a green kitchen network, 172.30.81.0/24, with the pink stock room. The grey toolbox stands across the line between them, with one address on each side. Above, an address is split into four yellow blocks, the first three marking the network and the last one the host. A small loop arrow on the toolbox stands for 127.0.0.1, and a blue cloud far to the right stands for the public internet.',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 0.6, 0] },
    description:
      'Two networks lie side by side on the floor: the café network on the left and the kitchen network on the right.',
  },
  steps: {
    'what-an-ip-address-is': {
      camera: { position: [0, 5, 9], target: [0, 1.6, 0] },
      highlight: ['address'],
      keyTerm: 'IPv4 address',
      description:
        'Four yellow blocks float in a row above the café: 172, 30, 80 and 10, the four numbers of the proxy’s IPv4 address. The first three say which network; the last says which host.',
    },
    'cidr-notation': {
      camera: { position: [0, 5, 9], target: [0, 1.6, 0] },
      highlight: ['network-part'],
      keyTerm: 'CIDR /24',
      description:
        'The first three blocks of the address glow together: that’s the /24, the network part. The fourth block, the host part, stays apart, and can be any number from 0 to 255.',
    },
    'subnets-in-the-cafe': {
      camera: { position: [0, 6, 10], target: [0, 0.4, 0] },
      highlight: ['cafe-subnet', 'kitchen-subnet', 'toolbox'],
      keyTerm: 'Two subnets',
      description:
        'The purple café subnet, 172.30.80.0/24, and the green kitchen subnet, 172.30.81.0/24, light up. The toolbox stands across the line between them, with an address on each.',
    },
    'private-and-public': {
      camera: { position: [3, 6, 12], target: [2.5, 0.6, 0] },
      highlight: ['internet'],
      keyTerm: 'Private and public',
      description:
        'A blue cloud rises far to the right: the public internet. The café’s subnets stay private on this side of it; only public addresses live out in the cloud.',
    },
    ipv6: {
      camera: { position: [0, 5, 9], target: [0, 1.6, 0] },
      highlight: ['ipv6'],
      keyTerm: 'IPv6',
      description:
        'The four-block address stretches into a much longer row of eight smaller blocks: an IPv6 address, written in groups and shortened with a double colon.',
    },
    'localhost-and-loopback': {
      camera: { position: [1, 3.5, 6], target: [0.6, 0.8, 0] },
      highlight: ['loopback'],
      keyTerm: 'Loopback',
      description:
        'A small yellow loop lights up on top of the toolbox: its loopback, 127.0.0.1. Anything sent to it goes out and straight back into the same host.',
    },
    'zero-zero-zero-zero': {
      camera: { position: [1, 3.5, 7], target: [0.6, 0.6, 0] },
      highlight: ['doors', 'loopback'],
      keyTerm: '0.0.0.0',
      description:
        'Yellow doors light up on both sides of the toolbox and on its loopback at once: listening on 0.0.0.0 means waiting at every door. Listening on 127.0.0.1 would mean the loop on top only.',
    },
  },
  hotspots: [],
});
