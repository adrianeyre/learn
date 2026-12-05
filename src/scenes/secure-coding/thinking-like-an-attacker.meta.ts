import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Secure Coding · Thinking Like an Attacker — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title: 'The café’s API drawn as a map of trust boundaries, with STRIDE threats appearing where data crosses them',
  fallback: {
    image: '/scenes/secure-coding-thinking-like-an-attacker.svg',
    alt: 'A map of the Learn Café’s API, all inside a box labelled "Your own computer only: 127.0.0.1". In the middle is the API. On the left, the customer’s app and the till send it requests across a dashed line labelled B1. On the right, the database is across line B2 and the kitchen screen across line B3. At the back, packages from PyPI come in across line B4. Where each arrow crosses a line there is a warning triangle with STRIDE letters: T, S, I and R at B1 on the app’s request to POST /orders, S and D at B1 on the till’s line, I and E at B2, T and E at B3, and "any" at B4.',
  },
  initial: {
    camera: { position: [0, 9, 9], target: [0, 0, 0] },
    description:
      'The café’s API is a purple block in the middle. On the left are the customer’s app and the till, which send it requests. On the right are the database and the kitchen screen. At the back is a pile of yellow crates: packages other people wrote.',
  },
  steps: {
    'the-attackers-question': {
      camera: { position: [-5, 6, 8], target: [-3, 0.5, 0] },
      highlight: ['attacker'],
      keyTerm: 'Attack surface',
      description:
        'A dark figure, the attacker, stands on the far left beside the customer’s app. They don’t use the app: they look at every way into the API and ask how each one could be made to misbehave.',
    },
    'ethics-first': {
      camera: { position: [0, 10, 11], target: [0, 0, 0] },
      highlight: ['computer'],
      keyTerm: 'Your own copy',
      description:
        'See-through walls rise round the whole café: your own computer. The attacker is now inside it, practising on their own copy. Nothing outside the box can reach the café, and the café can’t reach anything outside.',
    },
    'get-the-practice-repo': {
      camera: { position: [0, 7, 8], target: [0, 0.5, 0] },
      highlight: ['api'],
      keyTerm: 'Practice Repository',
      description:
        'The camera moves in on the purple API block inside the box. This is the practice repository, built on your own computer and listening only on 127.0.0.1.',
    },
    'trust-boundaries': {
      camera: { position: [0, 11, 7], target: [0, 0, 0] },
      highlight: ['b1', 'b2', 'b3', 'b4'],
      keyTerm: 'Trust boundary',
      description:
        'Four glass walls rise round the API: B1 between the customers and the API, B2 before the database, B3 before the kitchen screen and B4 in front of the packages. Each wall is a trust boundary, where data comes in from somewhere the café doesn’t control.',
    },
    stride: {
      camera: { position: [2, 9, 8], target: [0, 0.5, 0] },
      highlight: ['threats'],
      keyTerm: 'STRIDE',
      description:
        'Pink warning blocks appear on the walls, one wherever data crosses: four on B1, one on B2, one on B3 and one on B4. Each is a threat found by asking the six STRIDE questions at that crossing.',
    },
    'threat-model-an-endpoint': {
      camera: { position: [-4, 5, 5], target: [-2.6, 0.5, -0.4] },
      highlight: ['request', 'b1-threats'],
      keyTerm: 'One endpoint',
      description:
        'A small green parcel, a request to POST /orders, travels from the customer’s app towards the API and stops at wall B1. Three of the four warning blocks on B1 glow: a negative quantity, a forged token, and reading someone else’s order.',
    },
    'what-to-do-about-it': {
      camera: { position: [0, 10, 9], target: [0, 0, 0] },
      highlight: ['shields'],
      keyTerm: 'Fix the worst first',
      description:
        'One by one the flat pink warnings rise into tall green shields: each threat fixed in a later Lesson. One warning on B1 stays flat and pink, the missing audit log, which is left for you to decide about.',
    },
  },
  hotspots: [],
});
