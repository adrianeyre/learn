import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Secure Coding · Access Control — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    'Sam asking the café’s API for Priya’s order, first handed it with no questions asked, then stopped by an ownership check',
  fallback: {
    image: '/scenes/secure-coding-access-control.svg',
    alt: 'Two panels. First, "Logged in is enough": Sam, holding a login badge, has walked through the login door to the café’s order counter, where four order boxes sit, numbered 1 to 4. Orders 1 and 3 are labelled "Sam" and orders 2 and 4 "Priya". Box 2, Priya’s order with the note "Oat milk", has been handed to Sam with a "200 OK" tag. Second, "Ownership check": a checkpoint marked "Is it yours?" stands between the door and the counter. Sam’s orders 1 and 3 have passed through to Sam, while Priya’s order 2 stays on the counter and Sam is given a "404" tag instead, the same as for a missing order 99. A small test robot stands beside the checkpoint.',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.6, 0] },
    description:
      'On the right is the café’s order counter, a purple block, with four order boxes on top: orders 1 and 3 are Sam’s, in teal, and orders 2 and 4 are Priya’s, in pink. Sam, a teal figure, stands on the left, behind a closed login door.',
  },
  steps: {
    'who-and-what': {
      camera: { position: [-3, 5, 8], target: [-2, 0.8, 0] },
      highlight: ['sam', 'badge', 'door'],
      keyTerm: 'Authentication',
      description:
        'Sam shows a yellow badge, the token from logging in, and the login door slides down to let Sam through. The café now knows who Sam is. It hasn’t yet decided what Sam may have.',
    },
    'exploit-the-order': {
      camera: { position: [0, 5, 8], target: [0, 0.6, 0] },
      highlight: ['order-2'],
      keyTerm: 'IDOR',
      description:
        'Sam asks for order 2, and the pink box, Priya’s order, slides off the counter straight to Sam. Nobody asked whose it was.',
    },
    'broken-object-level-authorisation': {
      camera: { position: [-1, 6, 9], target: [-1, 0.4, 0] },
      highlight: ['order-1', 'order-2', 'order-3', 'order-4'],
      keyTerm: 'Enumeration',
      description:
        'Sam asks for orders 1, 2, 3 and 4 in turn, and all four boxes line up in front of Sam, Priya’s pink ones as well as Sam’s teal ones. Counting order numbers makes every order easy to find.',
    },
    'check-ownership': {
      camera: { position: [0, 5, 9], target: [1, 0.8, 0] },
      highlight: ['checker', 'robot'],
      keyTerm: 'Ownership check',
      description:
        'The boxes go back on the counter, and an orange checkpoint rises in front of it, asking of every request: is this order yours? A small yellow test robot stands beside it, checking it on every run.',
    },
    'not-found-not-forbidden': {
      camera: { position: [-1, 5, 8], target: [-0.5, 0.6, 0] },
      highlight: ['order-1', 'order-3', 'tag-404'],
      keyTerm: '404',
      description:
        'Sam’s own orders 1 and 3 pass through the checkpoint to Sam. Priya’s order 2 stays on the counter, and Sam gets a grey 404 tag instead, exactly the same tag a missing order would get.',
    },
    'least-privilege': {
      camera: { position: [0, 8, 10], target: [0.5, 0.5, 0] },
      highlight: ['priya', 'martin', 'kitchen'],
      keyTerm: 'Least privilege',
      description:
        'Priya, a pink figure, now stands beside Sam with her own orders 2 and 4, and nothing else. At the far side, Martin, who runs the café, stands by the kitchen screen. Each person has just the access they need.',
    },
  },
  hotspots: [],
});
