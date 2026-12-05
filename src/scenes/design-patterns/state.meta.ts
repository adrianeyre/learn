import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Design Patterns · State — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'An order moving through placed, brewing, ready and collected, with different till buttons lit at each stage',
  fallback: {
    image: '/scenes/design-patterns-state.svg',
    alt: 'A state machine drawn as five boxes joined by arrows. Placed leads to Brewing ("start brewing"), Brewing to Ready ("mark ready") and Ready to Collected ("collect"). Arrows labelled "cancel" lead from Placed and from Brewing down to Cancelled. A coffee cup sits on Brewing, and above, a till panel lights two of its four buttons: "mark ready" and "cancel".',
  },
  initial: {
    camera: { position: [0, 5.5, 10], target: [0, 0.5, 0.5] },
    description:
      'Four stage pads stand in a row, joined by arrows, with a fifth pad in front for cancelled orders. An orange cup, the order, sits on the first pad. Behind them a till panel holds four buttons.',
  },
  steps: {
    'status-strings-everywhere': {
      camera: { position: [0, 5.5, 10], target: [0, 0.8, 0] },
      highlight: ['checks', 'order'],
      keyTerm: 'Scattered checks',
      description:
        'Every pad is the same grey: the stages are only strings. Above the till panel float six pink blocks, one for each method that checks the status string. The rules for one stage are spread across all six.',
    },
    'one-class-per-stage': {
      camera: { position: [0, 5.5, 10], target: [0, 0.5, 0.5] },
      highlight: ['stages'],
      keyTerm: 'One class per stage',
      description:
        'The pink checks are gone, and each pad takes its own colour: placed, brewing, ready, collected and cancelled are now separate classes. Each one knows its own moves and its own buttons.',
    },
    'the-order-hands-it-on': {
      camera: { position: [-1, 4.5, 8], target: [-1, 0.6, 0] },
      highlight: ['order', 'buttons'],
      keyTerm: 'Context',
      description:
        'The cup slides from placed onto the orange brewing pad. The till panel changes with it: "mark ready" and "cancel" light up, the buttons the brewing stage allows. The order just asks its stage.',
    },
    'draw-the-state-machine': {
      camera: { position: [0, 11, 3], target: [0, 0, 0.8] },
      highlight: ['arrows'],
      keyTerm: 'State machine',
      description:
        'Seen from above, the pads and arrows form a map: placed to brewing to ready to collected, with cancel arrows from placed and brewing. The cup is on ready, and only the "collect" button is lit.',
    },
    'state-vs-strategy': {
      camera: { position: [2.5, 4.5, 8], target: [2.5, 0.6, 0] },
      highlight: ['order', 'discount'],
      keyTerm: 'State vs Strategy',
      description:
        'The cup moved itself to collected, and no buttons are lit. Beside it a pink discount tag was dropped on from outside: the till chose that strategy. A state moves itself; a strategy is picked for it.',
    },
    'when-not-to-use-state': {
      camera: { position: [1, 5.5, 9.5], target: [1, 0.4, 1.2] },
      highlight: ['table'],
      keyTerm: 'A table may do',
      description:
        'In front of the pads, a small yellow table of three rows appears: each stage and the moves it allows. For a few stages with simple rules, a dictionary like this can replace the classes.',
    },
    'where-you-meet-state': {
      camera: { position: [-3, 4.5, 8.5], target: [-3, 0.4, 1.2] },
      highlight: ['cancelled', 'arrows'],
      keyTerm: 'Everywhere',
      description:
        'A second order, cancelled while it was brewing, sits on the pink cancelled pad, where no moves are allowed. Traffic lights, network connections, documents and parcels all follow maps just like this one.',
    },
  },
  hotspots: [
    {
      id: 'till-panel',
      label: 'Till buttons',
      explanation: 'The buttons lit for the current stage: each stage class lists its own.',
      position: [0, 1.9, -2.2],
    },
    {
      id: 'order',
      label: 'Order',
      explanation: 'The context: it hands every request to the stage it is on.',
      position: [-4.5, 1.1, 0],
    },
  ],
});
