import { defineSceneMeta } from '../../lib/scene/types';

/**
 * HTTP & curl · curl in Depth — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and the static
 * fallback picture. curl on a laptop (left) talks to the café's API (right). Files on the laptop's desk feed it
 * (order.json, latte.jpg, a headers file, a config file) and catch what comes back (-o body, -D headers); a timing
 * bar shows where the time went, and a tall trace log lists every byte.
 */
export default defineSceneMeta({
  title:
    "curl on a laptop sending JSON, forms and a photo to the café's API, saving the answer to files, timing it and tracing every byte",
  fallback: {
    image: '/scenes/http-and-curl-curl-in-depth.svg',
    alt: "On the left, a laptop running curl; on the right, the café's API, joined by a path. Behind the laptop, four input files feed curl: order.json (violet, sent with --json @order.json), latte.jpg (pink, sent with -F 'photo=@latte.jpg'), partner-headers.txt (white, sent with -H @file) and cafe.curlrc (slate, read with -K). The answer comes back along the path and splits into two output files in front of the laptop: headers.txt from -D and menu.json from -o. Along the path, a timing bar is split into four coloured parts labelled resolved, connected, first byte and total, with the long part between connected and first byte marked: the server is thinking. Beside the laptop, a tall trace log from --trace-ascii lists Send header, Send data and Recv lines, with the line message=Flat white & carrot cake highlighted to show the & that cut the message short.",
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.4, 0.6] },
    description:
      "A laptop running curl stands on the left and the café's API on the right, joined by a path. Small files wait on the desk behind the laptop.",
  },
  steps: {
    'send-json': {
      camera: { position: [-2.5, 4.5, 7], target: [-2.5, 0.5, -0.5] },
      highlight: ['order-file', 'json-parcel'],
      keyTerm: '--json @order.json',
      description:
        'A violet file, order.json, slides into curl, and a violet JSON parcel sets off along the path to the API. The body came from the file, not from typing.',
    },
    'send-forms-and-files': {
      camera: { position: [-2.5, 4.5, 7], target: [-2.5, 0.5, -0.5] },
      highlight: ['photo-file', 'form-parcel'],
      keyTerm: 'multipart/form-data',
      description:
        'A pink photo file, latte.jpg, joins two small text fields to make one parcel split into three parts: message, rating and photo. That is a multipart form, sent with -F.',
    },
    'headers-and-redirects': {
      camera: { position: [0, 5, 8], target: [0.5, 0.5, 0] },
      highlight: ['headers-file', 'detour'],
      keyTerm: '-H @file and -L',
      description:
        'A white headers file adds its labels to the request. On the way, a signpost turns the request aside to a new address: a redirect, which curl follows only with -L.',
    },
    'save-the-answer': {
      camera: { position: [-3, 4.5, 7.5], target: [-3, 0.3, 1.5] },
      highlight: ['saved-headers', 'saved-body'],
      keyTerm: '-o and -D',
      description:
        'The answer comes back and splits in two in front of the laptop: a white file of headers from -D and a violet file of body from -o. Nothing is printed on the screen.',
    },
    'time-a-request': {
      camera: { position: [0, 5.5, 8], target: [0, 0.3, 1.6] },
      highlight: ['timing-bar'],
      keyTerm: '-w time_*',
      description:
        "A bar along the path splits the request's time into parts: a tiny teal part to resolve, a tiny yellow part to connect, a long orange part waiting for the first byte, and a short violet part to download. The long orange part is the café thinking.",
    },
    'trace-a-failing-call': {
      camera: { position: [-4, 5, 7.5], target: [-5.5, 1.2, 0.8] },
      highlight: ['trace-log', 'ampersand'],
      keyTerm: '--trace-ascii',
      description:
        'A tall trace log rises beside the laptop, one strip for every line curl sent and received. One strip glows pink: the body line with an & in it, which cut Sam’s feedback short.',
    },
    'config-files': {
      camera: { position: [-3, 4.5, 7], target: [-3.5, 0.5, -0.8] },
      highlight: ['config-file'],
      keyTerm: '-K cafe.curlrc',
      description:
        'A slate config file sits behind curl and feeds it the same options on every call: silent, a User-Agent, a time limit and a -w line.',
    },
  },
  hotspots: [
    {
      id: 'inputs',
      label: 'What curl sends',
      explanation:
        '--json @order.json reads JSON from a file, -F attaches a file to a form, -H @file adds headers and -K loads options.',
      position: [-4.5, 0.8, -1.4],
    },
    {
      id: 'outputs',
      label: 'What curl saves',
      explanation: '-o saves the body, -O names it after the URL, and -D saves the status line and headers.',
      position: [-3, 0.6, 1.8],
    },
    {
      id: 'timing',
      label: 'Where the time went',
      explanation:
        '-w prints time_namelookup, time_connect, time_starttransfer and time_total, so the gaps show what was slow.',
      position: [0, 0.6, 1.6],
    },
  ],
});
