import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Observability · What to Measure — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    "The Kitchen's control panel: four gauges for the Golden Signals, latency, traffic, errors and saturation, with the café's one oven in front and toasties queuing for it in a rush",
  fallback: {
    image: '/scenes/observability-what-to-measure.svg',
    alt: 'A control panel titled "The Kitchen\'s control panel" with four gauges in a row, each a tall bar partly filled. "Latency" (kitchen.ticket.duration) is about half full. "Traffic" (kitchen.tickets) is nearly full. "Errors" (outcome=failed) is low. "Saturation" (kitchen.oven.wait) is high and outlined as the one to watch. Latency, traffic and errors are bracketed underneath as "RED: Rate, Errors, Duration, for the tickets". Below the panel, an oven labelled "the one oven" has one toastie inside and three toasties queuing in front of it, labelled "USE: Utilisation (busy time), Saturation (the queue), Errors, for the oven".',
  },
  initial: {
    camera: { position: [0, 4.5, 11], target: [0, 1.6, 0] },
    description:
      "The Kitchen's control panel, a grey board with four empty gauges, and the café's one oven in front of it. The Kitchen has no metrics yet, so every gauge reads nothing.",
  },
  steps: {
    'too-many-numbers': {
      camera: { position: [0, 4, 9], target: [0, 2, -1] },
      highlight: ['clutter'],
      keyTerm: 'Too many numbers',
      description:
        'Small grey readings are scattered all over the panel: every number you could measure. With this many, nobody can tell which one matters, and the four gauges stay empty.',
    },
    'golden-signals': {
      camera: { position: [0, 4, 9], target: [0, 2, -1] },
      highlight: ['latency', 'traffic', 'errors', 'saturation'],
      keyTerm: 'The four Golden Signals',
      description:
        "The clutter is gone, and the four gauges light up: latency in teal, traffic in purple, errors in pink and saturation in orange. These four, from Google's Site Reliability Engineering book, are what to watch on anything that serves users.",
    },
    'red-for-services': {
      camera: { position: [-1.5, 3.5, 8], target: [-1.5, 2, -1] },
      highlight: ['latency', 'traffic', 'errors'],
      keyTerm: 'RED: Rate, Errors, Duration',
      description:
        "The first three gauges glow: traffic is the Rate of tickets, errors are the failed ones, and latency is each ticket's Duration. That's RED, the checklist for a service that answers requests.",
    },
    'use-for-resources': {
      camera: { position: [3, 3.5, 8], target: [2.5, 1, 1] },
      highlight: ['oven', 'saturation'],
      keyTerm: 'USE: Utilisation, Saturation, Errors',
      description:
        'The camera moves to the oven, a resource that toasties share. One toastie is inside it: the oven is busy, which is its utilisation. Nothing is waiting, so the saturation gauge stays low.',
    },
    'add-the-kitchen-metrics': {
      camera: { position: [0, 4.5, 11], target: [0, 1.6, 0] },
      highlight: ['latency', 'traffic', 'errors', 'saturation', 'oven'],
      keyTerm: 'Five Kitchen metrics',
      description:
        'The gauges are wired up to the Kitchen: three RED metrics for its tickets, and two USE metrics for its oven. With the usual 20 orders, the gauges show steady traffic, a few errors and no queue.',
    },
    'read-the-control-panel': {
      camera: { position: [1.5, 4, 10], target: [1.5, 1.4, 0] },
      highlight: ['saturation', 'queue'],
      keyTerm: 'Saturation',
      description:
        'A rush: 60 orders, 8 at a time. Traffic climbs, and three toasties now queue in front of the oven while one is inside. The saturation gauge shoots up, even though the errors gauge has hardly moved.',
    },
    'choosing-well': {
      camera: { position: [0, 5, 12], target: [0, 1.6, 0] },
      highlight: ['saturation'],
      keyTerm: 'Watch saturation',
      description:
        'The whole panel again during the rush. Of the four gauges, saturation moved first and furthest: the early warning, while every order except the muffins is still being placed.',
    },
  },
  hotspots: [],
});
