import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Nginx & HTTPS · Serving Static Files — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and the
 * static fallback picture. Your laptop (left, slate) sends requests to Nginx (centre, a teal platform holding a
 * yellow mime.types list). On the right, the café's website sits on a white shelf, the root folder: index.html and
 * menu.html (white), the style sheet (violet), two pictures (orange), the downloads folder (slate) and 404.html
 * (yellow). Requests are small white boxes; answers come back in the colour of the file sent.
 */
export default defineSceneMeta({
  title:
    "Nginx serving the Learn Café's website from disk: requests from a laptop reach Nginx, which finds each file under root, picks its Content-Type from mime.types, falls back to the café's 404 page and refuses to list the downloads folder",
  fallback: {
    image: '/scenes/nginx-and-https-serving-static-files.svg',
    alt: "On the left, your laptop sends requests to Nginx on port 8080. On the right, the café's website on disk, the root folder /usr/share/nginx/html, holding index.html, menu.html, css/styles.css, images/latte.jpg and images/logo.svg, 404.html and a downloads folder with no index. Arrows show four answers: GET / gets index.html (text/html) because of index; GET /css/styles.css gets text/css and GET /images/latte.jpg gets image/jpeg, looked up by file ending in mime.types; GET /flapjack.html, not found by try_files $uri $uri/ =404, gets status 404 with the café's 404.html as the body; and GET /downloads/ gets 403 Forbidden because autoindex is off.",
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0.5, 0.4, 0] },
    description:
      "Your laptop stands on the left and Nginx in the middle. On the right, the café's website sits on a shelf: its pages, style sheet, pictures, a downloads folder and a 404 page.",
  },
  steps: {
    'where-files-live': {
      camera: { position: [3, 5.5, 6.5], target: [3.2, 0.3, 0] },
      highlight: ['root'],
      keyTerm: 'root',
      description:
        'The white shelf is root, the folder the website starts in. A request for /menu.html reaches the shelf, and Nginx finds the file at root plus the path.',
    },
    'root-and-index': {
      camera: { position: [0, 6, 8.5], target: [0, 0.4, 0] },
      highlight: ['index'],
      keyTerm: 'index',
      description:
        "A request for /, the website's top folder, gets index.html, picked by index. The white page goes back to your laptop.",
    },
    'try-files': {
      camera: { position: [2.5, 6, 7.5], target: [2.8, 0.3, 0] },
      highlight: ['tries'],
      keyTerm: 'try_files',
      description:
        'try_files looks in order: a teal stone for the file, one for the folder, then the fallback. Nothing was found for this request, so it ends at the fallback, a 404.',
    },
    'content-types': {
      camera: { position: [-2.5, 5.5, 7], target: [-2.5, 0.4, 0] },
      highlight: ['mime'],
      keyTerm: 'mime.types',
      description:
        'Nginx looks up each file ending in the yellow mime.types list. Three answers head back to your laptop: a white web page, a violet style sheet and an orange photo, each with its own Content-Type.',
    },
    'custom-404': {
      camera: { position: [1, 6, 8], target: [1.5, 0.4, 0] },
      highlight: ['page404'],
      keyTerm: 'error_page',
      description:
        "A request for a page that isn't there still gets status 404, but the body is the café's own yellow 404 page, sent because of error_page.",
    },
    'directory-listings': {
      camera: { position: [3, 5.5, 6.5], target: [3, 0.3, 0.8] },
      highlight: ['downloads'],
      keyTerm: 'autoindex off',
      description:
        "The downloads folder has no index page. A red block covers it: with autoindex off, Nginx answers 403 Forbidden instead of listing the folder's files.",
    },
  },
  hotspots: [
    {
      id: 'root',
      label: 'root',
      explanation: 'The folder the website starts in. Nginx serves the file at root plus the request path.',
      position: [3.2, 0.4, 0],
    },
    {
      id: 'mime',
      label: 'mime.types',
      explanation: 'Maps file endings to Content-Types: .css to text/css, .jpg to image/jpeg.',
      position: [-1.5, 0.6, -0.8],
    },
    {
      id: 'page404',
      label: '404.html',
      explanation: "The café's own not-found page, shown by error_page 404 /404.html with the 404 status kept.",
      position: [4.4, 0.6, 1.1],
    },
  ],
});
