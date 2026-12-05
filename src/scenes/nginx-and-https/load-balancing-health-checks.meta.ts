import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Nginx & HTTPS · Load Balancing & Health Checks — Scene data (no Three.js): per-Step camera and descriptions, Hotspots
 * and the static fallback picture. Clients (left, slate) send requests to Nginx (centre, a teal platform) with its
 * upstream block (a violet slab). Two lanes lead from Nginx to the café's two copies, cafe-1 and cafe-2 (pink, right).
 * Requests are white boxes on the lanes. A red block marks cafe-2 when it's stopped, and an orange block beside Nginx
 * is the "temporarily disabled" mark. Each copy has its own small stack of orders (yellow); a shared database (a white
 * block, back right) appears as the real fix.
 */
export default defineSceneMeta({
  title:
    "Load balancing at the Learn Café: Nginx's upstream block sends requests in turn to two copies of the app, routes around a stopped copy with passive health checks, and shows why each copy keeping its own orders makes sticky sessions a trade-off",
  fallback: {
    image: '/scenes/nginx-and-https-load-balancing-health-checks.svg',
    alt: 'On the left, clients send requests to Nginx in the middle, whose upstream cafe block lists cafe-1:8000 and cafe-2:8000 with max_fails=2 fail_timeout=10s. Round robin sends requests to cafe-1 and cafe-2 in turn; least_conn picks the copy with the fewest requests in progress; ip_hash keeps one client on one copy. Below, cafe-2 has stopped: after two failed connections Nginx logs upstream server temporarily disabled and sends every request to cafe-1 for 10 seconds, then tries cafe-2 again. On the right, each copy keeps its own orders, so order 1 is on cafe-1 only and fetching it gives 200, 404, 200, 404; sticky sessions hide this, and a shared database fixes it.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.4, 0] },
    description:
      "Clients stand on the left, Nginx in the middle, and the café's two copies, cafe-1 and cafe-2, on the right, each on its own lane from Nginx.",
  },
  steps: {
    'an-upstream-block': {
      camera: { position: [1, 6, 8], target: [1, 0.4, 0] },
      highlight: ['upstream', 'copies'],
      keyTerm: 'upstream',
      description:
        "Nginx's violet upstream block names both copies. Requests leave Nginx in turn: one on the lane to cafe-1, the next on the lane to cafe-2.",
    },
    'choose-a-method': {
      camera: { position: [-1, 6, 8], target: [-1, 0.4, 0] },
      highlight: ['clients', 'upstream'],
      keyTerm: 'Round robin, least_conn, ip_hash',
      description:
        'Three clients send requests. Round robin takes turns, least_conn picks the copy with fewer requests in progress, and ip_hash sends each client to the same copy every time.',
    },
    'passive-health-checks': {
      camera: { position: [2, 5.5, 7], target: [2, 0.4, 0.4] },
      highlight: ['stopped', 'disabled'],
      keyTerm: 'max_fails, fail_timeout',
      description:
        'cafe-2 has stopped, marked by a red block. After two failed requests, an orange mark at Nginx shows it temporarily disabled, and every request travels down the lane to cafe-1.',
    },
    'sticky-sessions': {
      camera: { position: [3, 5.5, 6.5], target: [3, 0.6, -0.5] },
      highlight: ['orders', 'database'],
      keyTerm: 'Shared state',
      description:
        "Each copy holds its own yellow stack of orders, so an order on cafe-1 isn't on cafe-2. A shared database behind them, the white block at the back, is the real fix: both copies use the same orders.",
    },
  },
  hotspots: [
    {
      id: 'upstream',
      label: 'upstream cafe',
      explanation: 'server cafe-1:8000 and server cafe-2:8000, each with max_fails=2 fail_timeout=10s.',
      position: [-0.5, 0.8, 0],
    },
    {
      id: 'stopped',
      label: 'A stopped copy',
      explanation: 'After 2 failures in 10 seconds Nginx leaves it out for 10 seconds, then tries it again.',
      position: [3.6, 1.8, 1.2],
    },
    {
      id: 'orders',
      label: 'Orders on each copy',
      explanation: 'Each copy keeps its own orders, so round robin finds an order only every other time.',
      position: [3.6, 1.6, -1.2],
    },
  ],
});
