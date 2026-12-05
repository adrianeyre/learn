import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Networking for Developers · Debugging Connections — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A request’s path from your laptop through the proxy to the orders service, with five gates on the broken hop, DNS, route, port, TLS and application, turning teal one by one until the pink one is found and fixed',
  fallback: {
    image: '/scenes/networking-for-developers-debugging-connections.svg',
    alt: 'Three panels. First, "The symptom": a laptop reaches the orange proxy along a teal path, but the path from the proxy to the orders service is broken, with a pink 502. Second, "Five checks": five gates stand in a row on the broken hop, labelled DNS, route, port, TLS and app; the first two and the fourth are teal, and the port gate is pink because port 8001 is refused while 8002 is open. Third, "Fixed": the proxy now points at port 8002, every gate is teal, and an order travels from the laptop through the proxy to orders and on to the stock room.',
  },
  initial: {
    camera: { position: [0, 5, 9], target: [0, 0.5, 0] },
    description:
      'A grey laptop on the left, the orange proxy in the middle, and the teal orders service on the right, joined by a path. Behind orders, on its own grey network, is the violet stock room.',
  },
  steps: {
    'the-symptom': {
      camera: { position: [0, 5, 9], target: [0, 0.5, 0] },
      highlight: ['first-hop', 'broken-hop'],
      keyTerm: '502 Bad Gateway',
      description:
        'The path from the laptop to the proxy is teal: that hop works. The path from the proxy to orders has a pink gap: the proxy can’t get an answer, so it sends back 502 Bad Gateway.',
    },
    'a-repeatable-order': {
      camera: { position: [1.5, 4.5, 7], target: [1.5, 0.6, 0] },
      highlight: ['gates'],
      keyTerm: 'DNS → route → port → TLS → app',
      description:
        'Five grey gates appear in a row on the broken hop, in the order you check them: DNS, route, port, TLS, then the application.',
    },
    'check-dns': {
      camera: { position: [0.5, 4, 6.5], target: [0.5, 0.6, 0] },
      highlight: ['gate-dns'],
      keyTerm: 'DNS',
      description: 'The first gate, DNS, turns teal: the name orders gives the right address, 172.30.80.20.',
    },
    'check-route': {
      camera: { position: [1, 4, 6.5], target: [1, 0.6, 0] },
      highlight: ['gate-route'],
      keyTerm: 'Route',
      description:
        'The second gate, the route, turns teal: ping gets both replies, so packets reach orders and come back.',
    },
    'check-port': {
      camera: { position: [1.5, 4, 6.5], target: [1.5, 0.6, 0] },
      highlight: ['gate-port', 'right-port'],
      keyTerm: 'Port',
      description:
        'The third gate, the port, turns pink: port 8001 is refused. Beside it, a small teal block shows that port 8002 is open. The proxy is knocking on the wrong door.',
    },
    'check-tls': {
      camera: { position: [2, 4, 6.5], target: [2, 0.6, 0] },
      highlight: ['gate-tls'],
      keyTerm: 'TLS',
      description:
        'The fourth gate, TLS, turns teal: the café’s certificate is trusted and matches learn-cafe.test. The port gate stays pink.',
    },
    'check-the-application': {
      camera: { position: [1.5, 4.5, 7.5], target: [1.5, 0.6, 0] },
      highlight: ['gate-app', 'broken-hop'],
      keyTerm: 'Application',
      description:
        'The fifth gate, the application, glows: the proxy’s setting is changed from 8001 to 8002. Every gate turns teal and the path from the proxy to orders is whole again.',
    },
    'the-whole-journey': {
      camera: { position: [0, 6, 10], target: [0.5, 0.4, -0.4] },
      highlight: ['order', 'stock'],
      keyTerm: 'The whole journey',
      description:
        'An orange order travels the whole path: from the laptop through the proxy to orders, then across the kitchen network to the stock room and back. Every part of the path is teal.',
    },
  },
  hotspots: [
    {
      id: 'proxy',
      label: 'The proxy',
      explanation:
        'nginx. It answered 502 Bad Gateway because it couldn’t connect to orders, and its log said exactly where it tried: 172.30.80.20 port 8001.',
      position: [-1, 1.2, 0],
    },
    {
      id: 'gates',
      label: 'The five checks',
      explanation:
        'DNS (dig), route (ping), port (nc -zv), TLS (openssl s_client), then the application (curl -i, logs, config). Each one clears a layer or finds the problem.',
      position: [1.5, 1.4, 0],
    },
    {
      id: 'orders',
      label: 'The orders service',
      explanation:
        'Listens on port 8002 at 172.30.80.20, and asks the stock room on the kitchen network before taking an order.',
      position: [4, 1, 0],
    },
  ],
});
