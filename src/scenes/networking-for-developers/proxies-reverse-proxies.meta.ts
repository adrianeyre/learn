import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Networking for Developers · Proxies & Reverse Proxies — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'Your laptop, the café’s nginx reverse proxy and the three services behind it, with the two connections, the new orders route and the headers the proxy adds',
  fallback: {
    image: '/scenes/networking-for-developers-proxies-reverse-proxies.svg',
    alt: 'Three panels. First, "Forward or reverse": a laptop with an orange forward proxy right beside it, guarding the way out, and a purple reverse proxy beside three teal services, guarding the way in. Second, "Route by path": the laptop connects to the purple proxy on port 8080; lines go from the proxy to menu-1 and menu-2 for /menu/ and a new line goes to orders for /orders/. Third, "Headers": on the line from the proxy to a menu service sit a yellow Host token and two orange tokens, the X-Forwarded-For list, and a pink lock on the laptop’s line shows the proxy doing the HTTPS.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 0.5, 0] },
    description:
      'A grey laptop on the left, a tall purple block in the middle (the café’s nginx proxy) and three teal blocks on the right: menu-1, menu-2 and, faded, orders.',
  },
  steps: {
    'the-middle-of-the-conversation': {
      camera: { position: [0, 5, 10], target: [0, 0.5, 0] },
      highlight: ['proxy', 'connections'],
      keyTerm: 'Proxy',
      description:
        'Two separate lines light up: one from the laptop to the purple proxy, and one from the proxy to a menu service. The laptop never connects to the service itself; the proxy sits in the middle.',
    },
    'forward-and-reverse': {
      camera: { position: [0, 6, 9], target: [0, 0.5, 0] },
      highlight: ['forward', 'proxy'],
      keyTerm: 'Forward vs reverse',
      description:
        'An orange block appears right beside the laptop: a forward proxy, working for the client and guarding its way out. The purple proxy beside the services is a reverse proxy, working for the servers and guarding their way in.',
    },
    'the-cafes-front-door': {
      camera: { position: [-2, 4, 8], target: [-0.5, 0.6, 0] },
      highlight: ['door'],
      keyTerm: 'Published port',
      description:
        'A small door glows on the proxy’s side facing the laptop: port 8080, the only published port. The services behind have no door of their own, so every request goes through the proxy.',
    },
    'route-by-path': {
      camera: { position: [3, 5, 8], target: [2.5, 0.5, 0.5] },
      highlight: ['orders'],
      keyTerm: 'location and proxy_pass',
      description:
        'The faded orders block turns solid teal and a new line joins it to the proxy: the location /orders/ route. Now the proxy sends /menu/ to the two menu services and /orders/ to orders.',
    },
    'the-host-header': {
      camera: { position: [2, 4, 7], target: [2, 0.6, 0] },
      highlight: ['host'],
      keyTerm: 'Host',
      description:
        'A yellow token rides on the line from the proxy to menu-2: the Host header, carrying the name you asked for, learn-cafe.test, on to the service.',
    },
    'x-forwarded-for': {
      camera: { position: [2, 4, 6], target: [2, 0.6, -1] },
      highlight: ['xff'],
      keyTerm: 'X-Forwarded-For',
      description:
        'Two orange tokens stack on the line to menu-1: the X-Forwarded-For list. Each proxy adds the address it received the request from to the end, so the service can see who really asked.',
    },
    'what-else-it-does': {
      camera: { position: [-2, 4.5, 8], target: [-1.5, 0.5, 0] },
      highlight: ['tls'],
      keyTerm: 'TLS termination',
      description:
        'A pink lock sits on the line from the laptop to the proxy: the proxy does the HTTPS work, then talks plain HTTP to the services on the private network. It is the one front door for every service.',
    },
  },
  hotspots: [],
});
