import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Secure Coding · Cross-Site Scripting & Output Encoding — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A customer’s note carrying a script travels through the café’s API to the kitchen screen, where it runs, until an encoder turns it into plain text',
  fallback: {
    image: '/scenes/secure-coding-cross-site-scripting-and-output-encoding.svg',
    alt: 'Two panels. First, "Pasted in as it is": a customer’s order with the note "<script>alert(1)</script>" goes through the café’s API to the kitchen screen. On the screen, under "Order 5: 1 x Tea", the note is a spiky pink shape marked "script runs", with arrows from it to "act as Martin" and "steal the token". Second, "Encoded on the way out": the same note passes through an orange encoder labelled "html.escape" before the screen, and arrives as a flat teal line of text reading "&lt;script&gt;alert(1)&lt;/script&gt;", marked "shown as text". A violet band under the screen is labelled "CSP: a second layer", and a small test robot stands by the encoder.',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 1, 0] },
    description:
      'On the left stands a customer. In the middle is the café’s API, a purple block, with an order store beside it. On the right is the kitchen screen, a tall grey panel facing you, with rows for each order.',
  },
  steps: {
    'text-or-code': {
      camera: { position: [3, 4, 8], target: [3.5, 1.5, 0] },
      highlight: ['screen', 'row-4'],
      keyTerm: 'HTML',
      description:
        'The camera moves to the kitchen screen. Each order is a row of teal text on it, and order 4’s note, Warm the muffin, please, is a flat line of text like the rest.',
    },
    'exploit-stored-xss': {
      camera: { position: [0, 6, 11], target: [0, 1, 0] },
      highlight: ['note'],
      keyTerm: 'Stored XSS',
      description:
        'The customer’s note was a script, saved in the order store and shown on the kitchen screen as it was. Under order 5 it is a spiky pink shape sticking out of the screen, instead of a flat line of text like the others.',
    },
    'what-a-script-can-do': {
      camera: { position: [2, 5, 9], target: [2, 1, 0] },
      highlight: ['note', 'stolen-token', 'forged-request'],
      keyTerm: 'Same origin',
      description:
        'The spiky script on the screen comes alive. A pink request from it has reached the API, acting as Martin, and a small yellow token has slipped away to the far left, towards the attacker.',
    },
    'output-encoding': {
      camera: { position: [1.5, 4, 8], target: [2, 1, 0] },
      highlight: ['encoder'],
      keyTerm: 'Output encoding',
      description:
        'An orange encoder rises between the API and the screen. Order 5’s note has gone through it and is now a flat teal line of text on the screen, like every other note.',
    },
    'test-then-fix': {
      camera: { position: [1, 4, 7], target: [1.5, 0.8, 1] },
      highlight: ['robot', 'encoder'],
      keyTerm: 'Red, then green',
      description:
        'A small yellow test robot stands beside the encoder, sending notes through it and checking each one comes out flat on the screen.',
    },
    'replay-the-attack': {
      camera: { position: [0, 6, 11], target: [0, 1, 0] },
      highlight: ['note', 'note-2'],
      keyTerm: 'Shown as text',
      description:
        'Both attacks have gone through the encoder: order 5’s script and a new note on order 6, an image with onerror. Both lie on the screen as flat teal lines of text. Nothing sticks out.',
    },
    'autoescaping-templates': {
      camera: { position: [3, 5, 9], target: [3, 1, 0] },
      highlight: ['template'],
      keyTerm: 'Autoescaping',
      description:
        'The encoder grows into an orange frame around the whole screen, a template that encodes every value put into any row, so no row can be forgotten.',
    },
    'content-security-policy': {
      camera: { position: [5, 4, 8], target: [3.5, 1.5, 0] },
      highlight: ['csp'],
      keyTerm: 'CSP',
      description:
        'A see-through violet shield rises in front of the kitchen screen: the Content Security Policy. Even if a spiky script slipped past the encoder, the browser would stop it at the shield.',
    },
  },
  hotspots: [],
});
