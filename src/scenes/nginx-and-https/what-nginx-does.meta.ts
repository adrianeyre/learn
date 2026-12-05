import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Nginx & HTTPS · What Nginx Does — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and the static
 * fallback picture. Your laptop (left, slate) sends requests to Nginx (centre, a teal platform) with its master process
 * (violet) and two worker processes (orange, or yellow once reloaded with the new config). Behind Nginx stand the café's
 * web pages (white slabs) and two copies of the café's app (pink). Nginx's config is a stack of nested slabs (back
 * left): the main context, then http, server and location, with events beside http. A teal tick sits on it when
 * nginx -t passes, a red block when it fails.
 */
export default defineSceneMeta({
  title:
    "Nginx in front of the Learn Café: a laptop sends requests to Nginx's master and worker processes, which serve the café's pages or pass requests to two copies of the app, with Nginx's config as nested blocks",
  fallback: {
    image: '/scenes/nginx-and-https-what-nginx-does.svg',
    alt: 'On the left, your laptop runs curl http://localhost:8080/. In the middle, Nginx on port 8080: a master process, which reads the config and starts the workers, and two worker processes, which answer requests. On the right, behind Nginx, the café\'s web pages in nginx/html/ and two copies of the café\'s app, cafe-1 and cafe-2. Below Nginx, its config drawn as boxes inside boxes: the main context holds events and http; http holds a server listening on 8080; the server holds location /, with return 200 "Welcome to the Learn Café". Beside it, the three steps to change config: edit, test with nginx -t, then load with nginx -s reload.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.4, 0] },
    description:
      "Your laptop stands on the left, Nginx in the middle, and the café's web pages and two copies of its app on the right, behind Nginx.",
  },
  steps: {
    'web-server-and-reverse-proxy': {
      camera: { position: [1, 6, 8.5], target: [1, 0.4, 0] },
      highlight: ['pages', 'cafe'],
      keyTerm: 'Reverse proxy',
      description:
        "Two requests arrive at Nginx. It answers one itself from the café's web pages, as a web server, and passes the other on to the café's app, as a reverse proxy.",
    },
    'start-nginx': {
      camera: { position: [-3, 5, 7], target: [-3, 0.4, 0] },
      highlight: ['laptop', 'nginx'],
      keyTerm: 'docker compose up',
      description:
        "Nginx is up on port 8080. A request from curl on your laptop reaches it, and Nginx's orange answer, Hello from Nginx, comes straight back.",
    },
    'master-and-workers': {
      camera: { position: [-0.5, 4, 5], target: [-0.8, 0.5, 0] },
      highlight: ['master', 'workers'],
      keyTerm: 'Master and workers',
      description:
        'Inside Nginx, the violet master process reads the config and starts two orange worker processes. A request goes to a worker, never to the master.',
    },
    'config-shape': {
      camera: { position: [-3.5, 4.5, 1.8], target: [-3.5, 0.3, -2.6] },
      highlight: ['main', 'http'],
      keyTerm: 'nginx.conf',
      description:
        "Nginx's config is boxes inside boxes. The bottom slab is the main context; on it sit the small events block and the larger http block.",
    },
    'server-and-location': {
      camera: { position: [-3.5, 4.5, 1.8], target: [-3.5, 0.3, -2.6] },
      highlight: ['server', 'location'],
      keyTerm: 'server and location',
      description:
        'Inside http sits a server block, listening on port 8080, and inside the server a location block for the path /, which answers with return 200.',
    },
    'test-and-reload': {
      camera: { position: [-1.5, 5.5, 6.5], target: [-1.8, 0.4, -1] },
      highlight: ['tick', 'workers'],
      keyTerm: 'nginx -t, nginx -s reload',
      description:
        'A teal tick lands on the config: nginx -t passed. After the reload the master stays, two new yellow workers replace the orange ones, and the yellow answer, Welcome to the Learn Café, goes back to your laptop.',
    },
    'when-config-is-wrong': {
      camera: { position: [-1.5, 5.5, 6.5], target: [-1.8, 0.4, -1] },
      highlight: ['broken'],
      keyTerm: 'test failed',
      description:
        'A red block with a mistake lands on the config, and the tick goes: nginx -t failed. The reload is refused, so the yellow workers keep the last good config and still send the welcome.',
    },
  },
  hotspots: [
    {
      id: 'master',
      label: 'Master process',
      explanation: 'Reads the config, opens port 8080 and starts the worker processes. It never answers a request.',
      position: [-1.6, 1.4, 0],
    },
    {
      id: 'workers',
      label: 'Worker processes',
      explanation: 'Accept connections and answer requests. worker_processes 2 in nginx.conf starts two.',
      position: [-0.3, 1.2, 0],
    },
    {
      id: 'config',
      label: 'nginx.conf',
      explanation: 'Directives ending in ; and blocks in { }: main, events, http, server and location.',
      position: [-3.5, 1, -2.6],
    },
  ],
});
