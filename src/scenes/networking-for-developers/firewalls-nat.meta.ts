import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Networking for Developers · Firewalls & NAT — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'Your laptop outside a yellow wall, Docker’s NAT gateway in the wall, the café network with the proxy and services inside, and the internal kitchen network with the stock room behind it',
  fallback: {
    image: '/scenes/networking-for-developers-firewalls-nat.svg',
    alt: 'Three panels. First, "Port forwarding": a laptop on the left sends a request to port 8080 in a yellow wall; an arrow continues through the wall to the orange proxy on port 80, while a second arrow to port 8001 stops at the wall with a pink cross, because the menu service is not published. Second, "NAT": a packet from the toolbox leaves through the gateway 172.30.80.1, and its source is rewritten to the computer’s address on the way out. Third, "Internal and allow/deny": the stock room sits on the grey kitchen network with no gateway; the toolbox’s teal request passes the proxy’s allow rule to the stock room, and the laptop’s pink request is stopped with 403 Forbidden.',
  },
  initial: {
    camera: { position: [0, 6, 9], target: [0, 0.4, 0] },
    description:
      'On the left, a grey block is your laptop. A yellow wall stands between it and the café. Inside are the café network, with the orange proxy, two teal menu services and the orders service, and behind it the grey kitchen network with the violet stock room.',
  },
  steps: {
    'what-a-firewall-does': {
      camera: { position: [-1.5, 5, 8], target: [-2, 0.6, 0] },
      highlight: ['wall'],
      keyTerm: 'Firewall',
      description:
        'The yellow wall glows: it is a firewall. It lets some traffic through and blocks the rest, and anything it was not told to allow is stopped.',
    },
    nat: {
      camera: { position: [-0.5, 5, 8], target: [-1.5, 0.6, 0] },
      highlight: ['gateway', 'outgoing'],
      keyTerm: 'NAT',
      description:
        'An orange packet leaves the toolbox and goes to the gateway in the wall, 172.30.80.1. As it passes through, its source is rewritten to your computer’s address, and the gateway remembers the swap so the answer can come back in.',
    },
    'port-forwarding': {
      camera: { position: [-1.5, 4.5, 7.5], target: [-2.2, 0.6, 0.6] },
      highlight: ['forward', 'proxy'],
      keyTerm: 'Port forwarding',
      description:
        'A teal request goes from the laptop to port 8080 in the wall, and on through it to the orange proxy’s port 80. This is port forwarding: Docker rewrites the destination of traffic coming in.',
    },
    'published-ports': {
      camera: { position: [-1, 5, 8], target: [-1, 0.6, 0.6] },
      highlight: ['refused', 'proxy'],
      keyTerm: 'Published port',
      description:
        'Only the proxy has a way through the wall. A pink block sits at the wall in front of the menu services: a request to port 8001 is refused, because that port is not published.',
    },
    'who-can-reach-it': {
      camera: { position: [-3, 5, 8.5], target: [-3.5, 0.6, 0] },
      highlight: ['other-laptop', 'dns'],
      keyTerm: 'Bind address',
      description:
        'A second laptop appears: someone else on the same Wi-Fi. It can reach port 8080 too, because it is published on every address. The yellow DNS block is only reachable from your own laptop, because its port is published on 127.0.0.1.',
    },
    'internal-networks': {
      camera: { position: [1.5, 6, 6], target: [1, 0.3, -1.4] },
      highlight: ['kitchen', 'stock'],
      keyTerm: 'Internal network',
      description:
        'The grey kitchen network glows. The violet stock room is only on it, with no gateway: nothing goes out and nothing comes in. Only orders and the toolbox, which sit across both networks, can reach it.',
    },
    'allow-and-deny': {
      camera: { position: [0, 6, 8], target: [-0.5, 0.4, -0.4] },
      highlight: ['allowed', 'denied', 'proxy-kitchen'],
      keyTerm: 'allow / deny',
      description:
        'The proxy now reaches into the kitchen network. A teal request from the toolbox passes the proxy’s allow rule and reaches the stock room. A pink request from the laptop is stopped at the proxy with 403 Forbidden.',
    },
  },
  hotspots: [
    {
      id: 'laptop',
      label: 'Your laptop',
      explanation:
        'Outside Docker’s networks. It reaches the café only through published ports: 8080 and 8443 for the proxy, and 8053 on 127.0.0.1 for DNS.',
      position: [-5, 1, 0],
    },
    {
      id: 'gateway',
      label: 'Gateway and firewall',
      explanation:
        'Docker’s address on the café network, 172.30.80.1. It does NAT for traffic going out, port forwarding for published ports coming in, and drops everything else.',
      position: [-3, 1.6, 0],
    },
    {
      id: 'kitchen',
      label: 'Kitchen network',
      explanation:
        '172.30.81.0/24, marked internal: true. No gateway, no NAT, no published ports. Only containers on it can reach the stock room.',
      position: [1, 0.6, -1.8],
    },
  ],
});
