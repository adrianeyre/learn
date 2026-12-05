import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Nginx & HTTPS · location Blocks & Routing — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and
 * the static fallback picture. Your laptop (left, slate) sends requests to Nginx (a teal platform). At Nginx's far
 * edge stand five gates, one per location: exact matches (yellow), ^~ /api/ (pink), the pictures regex (orange),
 * /menu/ (violet) and / (white). Behind them: the café's app (pink), its pictures (orange) and its web pages (white).
 * A request is a small white box; a redirect is a yellow box sent back to the laptop.
 */
export default defineSceneMeta({
  title:
    'Nginx choosing a location for each request to the Learn Café: exact matches, a ^~ prefix for the API, a regular expression for pictures and prefixes for pages, with redirects sent back by return and a path changed inside Nginx by rewrite',
  fallback: {
    image: '/scenes/nginx-and-https-location-blocks-routing.svg',
    alt: "Your laptop sends requests to Nginx, which checks its location blocks in four rules: 1, an exact match (=) wins at once; 2, the longest prefix wins if it has ^~; 3, otherwise the first matching regular expression; 4, otherwise the longest prefix. Five example paths: /menu matches = /menu and gets return 301 to /menu.html; /specials matches = /specials and gets return 302 to /api/special; /api/logo.svg matches ^~ /api/ and goes to the café's app, never the pictures regex; /images/logo.svg matches the regex ~* \\.(jpg|jpeg|png|svg)$ and is sent from disk; /menu.html matches only / and is a web page. Below, /menu/flat-white is rewritten inside Nginx to /api/menu/flat-white and answered by the app with no redirect.",
  },
  initial: {
    camera: { position: [0, 7.5, 10], target: [0.5, 0.4, 0] },
    description:
      "Your laptop stands on the left and Nginx in the middle. At Nginx's far edge are five gates, one for each location block, and behind them the café's app, its pictures and its web pages.",
  },
  steps: {
    'kinds-of-location': {
      camera: { position: [3, 6, 6.5], target: [1.2, 0.4, 0] },
      highlight: ['exact', 'api', 'regex', 'menu', 'root'],
      keyTerm: 'location',
      description:
        'Five gates, one for each kind of location: yellow for exact matches, pink for the ^~ /api/ prefix, orange for the pictures regex, violet for the /menu/ prefix and white for the / prefix.',
    },
    'matching-order': {
      camera: { position: [1, 6.5, 7.5], target: [1.5, 0.4, 0] },
      highlight: ['regex'],
      keyTerm: 'Matching order',
      description:
        'A request for /images/logo.svg has no exact match, and its longest prefix, /, has no ^~. So the orange regex gate wins, and the picture comes from disk.',
    },
    'caret-tilde': {
      camera: { position: [1, 6.5, 6.5], target: [1.8, 0.4, -1] },
      highlight: ['api'],
      keyTerm: '^~',
      description:
        "A request for /api/logo.svg goes through the pink ^~ /api/ gate to the café's app. The ^~ stops Nginx trying the orange pictures regex, even though the path ends in .svg.",
    },
    redirects: {
      camera: { position: [-2, 6, 7.5], target: [-1.5, 0.4, -1] },
      highlight: ['exact', 'redirect'],
      keyTerm: 'return 301',
      description:
        'A request for /menu stops at the yellow exact-match gate. return sends a yellow 301 straight back to your laptop, pointing to /menu.html, and your laptop asks again.',
    },
    'rewrite-or-return': {
      camera: { position: [1.5, 6, 7], target: [1.8, 0.4, 0] },
      highlight: ['menu', 'api'],
      keyTerm: 'rewrite',
      description:
        'A request for /menu/flat-white enters the violet /menu/ gate, is rewritten inside Nginx to /api/menu/flat-white, and goes on through the pink /api/ gate to the app. Nothing is sent back to your laptop.',
    },
  },
  hotspots: [
    {
      id: 'api',
      label: 'location ^~ /api/',
      explanation: "Everything under /api/ goes to the café's app; ^~ stops the regexes being tried.",
      position: [1, 1, -1],
    },
    {
      id: 'regex',
      label: 'location ~* \\.(jpg|jpeg|png|svg)$',
      explanation: 'Pictures, matched by their ending. A regex beats a plain prefix.',
      position: [1, 1, 0],
    },
  ],
});
