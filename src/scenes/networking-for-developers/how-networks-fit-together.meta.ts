import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Networking for Developers · How Networks Fit Together — Scene data (no Three.js): per-Step camera and captions
 * and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A laptop sending packets to the Learn Café’s proxy and menu services, through four stacked layers',
  fallback: {
    image: '/scenes/networking-for-developers-how-networks-fit-together.svg',
    alt: 'On the left, a grey laptop. On the right, the Learn Café’s network: a pale purple floor with an orange proxy at the front door and two teal menu services behind it, plus a small grey toolbox. Yellow packets travel in a line from the laptop to the proxy and on to a menu service. Beside the laptop stand four stacked slabs, the layers: pink application at the top, then teal transport, orange IP and purple link at the bottom.',
  },
  initial: {
    camera: { position: [0, 5, 11], target: [0, 0.8, 0] },
    description:
      'A grey laptop stands on the left and the Learn Café’s network on the right, with nothing travelling yet.',
  },
  steps: {
    'hosts-and-packets': {
      camera: { position: [0, 5, 11], target: [0, 0.8, 0] },
      highlight: ['laptop', 'proxy', 'menu', 'packets'],
      keyTerm: 'Hosts and packets',
      description:
        'The laptop, the proxy and the two menu services glow: each one is a host. A line of small yellow packets travels from the laptop towards the proxy, a message chopped into labelled pieces.',
    },
    'start-the-cafe': {
      camera: { position: [3, 6, 10], target: [2, 0.6, 0] },
      highlight: ['cafe-network', 'toolbox'],
      keyTerm: 'The café’s network',
      description:
        'A pale purple floor lights up under the café: its own network, running in Docker. On it stand the orange proxy at the front door, the two teal menu services and a small grey toolbox.',
    },
    'four-layers': {
      camera: { position: [-3, 4.5, 9], target: [-3, 1.4, 0] },
      highlight: ['layers'],
      keyTerm: 'Four layers',
      description:
        'Beside the laptop, four slabs stack up: purple link at the bottom, then orange IP, teal transport and pink application at the top. Data goes down the stack to be sent and up the stack when it arrives.',
    },
    'link-layer': {
      camera: { position: [3, 4, 8], target: [2.5, 0.6, 0] },
      highlight: ['link', 'hop'],
      keyTerm: 'Link layer',
      description:
        'The purple link slab glows. Inside the café, one packet makes a single short hop from the toolbox to the menu service next to it, on the same network.',
    },
    'ip-layer': {
      camera: { position: [0, 6, 10], target: [0, 0.6, 0] },
      highlight: ['ip', 'packets'],
      keyTerm: 'IP layer',
      description:
        'The orange IP slab glows. The packets follow a route from the laptop, through the proxy, to a menu service: hop after hop, always with the same address on the label.',
    },
    'transport-and-application': {
      camera: { position: [2, 4.5, 9], target: [1.5, 1, 0] },
      highlight: ['transport', 'application', 'port'],
      keyTerm: 'Transport and application',
      description:
        'The teal transport and pink application slabs glow. A small yellow door lights up on the menu service: its port, where the right program listens for the HTTP request.',
    },
    'opening-a-web-page': {
      camera: { position: [0, 5.5, 11], target: [0, 0.8, 0] },
      highlight: ['dns', 'packets', 'proxy', 'menu'],
      keyTerm: 'Opening a web page',
      description:
        'The whole journey plays out: the packets first visit the pink DNS server for an address, then travel to the proxy, which passes the request on to a menu service. The answer comes back the same way.',
    },
  },
  hotspots: [],
});
