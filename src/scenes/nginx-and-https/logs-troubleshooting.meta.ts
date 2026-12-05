import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Nginx & HTTPS · Logs & Troubleshooting — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and
 * the static fallback picture. Your laptop (left, slate) sends requests to Nginx (centre, a teal platform), which
 * passes them to two copies of the café's app (pink, right). Behind Nginx stand its two logs: the access log (a
 * stack of white slabs, one per request, with a yellow slab for the request time once the timed format is on) and
 * the error log (red slabs). Nginx's config (a white slab, front) gets a red block when nginx -t finds a typo. Gateway
 * errors show as a red block on the lane to the app (502), an orange block on the app (504, too slow) and a big
 * orange upload stopped at Nginx's front (413). The routine is six teal markers from the laptop to the app.
 */
export default defineSceneMeta({
  title:
    'Troubleshooting Nginx at the Learn Café: the access and error logs behind Nginx, a typo caught by nginx -t, the 502, 504 and 413 errors and where each happens, and a routine that checks from the laptop inwards to the app',
  fallback: {
    image: '/scenes/nginx-and-https-logs-troubleshooting.svg',
    alt: "On the left, your laptop. In the middle, Nginx on port 8443, with its two logs behind it, both shown by docker compose logs nginx: the access log, one line per request with rt for the request time and ua, us and urt for the copy of the app that answered, and the error log, which explains what went wrong. On the right, two copies of the café app. Three errors are marked where they happen: 413 at Nginx itself, when an upload is bigger than client_max_body_size; 502 on the way to the app, when the connection is refused, such as port 8001 instead of 8000; and 504 at the app, when it takes longer than proxy_read_timeout. Along the bottom, the routine from the outside in: 1, the failing request; 2, is Nginx running; 3, nginx -t; 4, the error log; 5, can Nginx reach the app; 6, the app's own logs.",
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.4, 0] },
    description:
      "Your laptop on the left, Nginx in the middle with its two logs behind it, and two copies of the café's app on the right.",
  },
  steps: {
    'access-and-error-logs': {
      camera: { position: [-1, 4.5, 5], target: [-1, 0.5, -1.8] },
      highlight: ['access-log', 'error-log'],
      keyTerm: 'Access and error logs',
      description:
        'Behind Nginx stand its two logs. The white access log grows by one slab for every request; the red error log only when something goes wrong.',
    },
    'log-format': {
      camera: { position: [-1, 4.5, 5], target: [-1, 0.5, -1.8] },
      highlight: ['timed'],
      keyTerm: 'log_format timed',
      description:
        'With the timed format, each access log line gains a yellow band: how long the request took, and which copy of the app answered and how fast.',
    },
    'nginx-t-errors': {
      camera: { position: [-2.5, 4, 5.5], target: [-2.5, 0.3, 1.6] },
      highlight: ['config', 'typo'],
      keyTerm: 'nginx -t',
      description:
        "A red block sits on Nginx's config: a typo. nginx -t names it, with the file and the line, and the running Nginx keeps the last good config until it's fixed.",
    },
    'gateway-errors': {
      camera: { position: [1, 6, 8], target: [1, 0.4, 0.3] },
      highlight: ['refused', 'slow', 'big-upload'],
      keyTerm: '502, 504 and 413',
      description:
        'Three errors, three places: a big orange upload stopped at Nginx is a 413; a red block on the way to the app, a refused connection, is a 502; an orange block on the app, too slow to answer, is a 504.',
    },
    'site-is-down': {
      camera: { position: [0, 7, 9], target: [0, 0.3, 0.6] },
      highlight: ['checks'],
      keyTerm: 'From the outside in',
      description:
        "Six teal markers run from your laptop inwards to the app: the failing request, is Nginx running, nginx -t, the error log, can Nginx reach the app, and the app's own logs. Check them in that order every time.",
    },
  },
  hotspots: [
    {
      id: 'access-log',
      label: 'Access log',
      explanation: 'One line per request. With the timed format: rt, ua, us and urt.',
      position: [-1.6, 0.8, -2],
    },
    {
      id: 'error-log',
      label: 'Error log',
      explanation: 'Says what went wrong: connection refused, timed out, body too large.',
      position: [-0.2, 0.6, -2],
    },
    {
      id: 'cafe',
      label: 'The café app',
      explanation: 'Two copies on port 8000. Its own logs show whether a request ever arrived.',
      position: [3.6, 1.4, 0.4],
    },
  ],
});
