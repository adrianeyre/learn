import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Secure Coding · Secure by Default — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture.
 */
export default defineSceneMeta({
  title:
    'Layers of defence around the café’s API: validation, access control and safe errors, with a security log beside them',
  fallback: {
    image: '/scenes/secure-coding-secure-by-default.svg',
    alt: 'Two panels, each looking down on the café’s API, a purple square in the middle, with three square walls around it: the outer one labelled "validation", the middle one "access control" and the inner one "safe errors". First, "Opt-in": the access control wall has a gap labelled "receipt", and a pink request has walked through the gap to the API; a receipt reading "Priya Shah" comes back out. Second, "Secure by default": the gap is closed and the request is stopped outside with a "401" tag. Inside, a crash is caught by the safe errors wall, and only a small card labelled "500, ref fa44fc8f" goes out. Beside the walls is a notebook labelled "security log" with three lines, and a small figure holding a checklist walks round the outside.',
  },
  initial: {
    camera: { position: [0, 9, 8], target: [0, 0, 0] },
    description:
      'In the middle is the café’s API, a purple block, standing on its own. Requests will arrive from the front.',
  },
  steps: {
    'make-the-safe-way-the-easy-way': {
      camera: { position: [0, 10, 8], target: [0, 0, 0] },
      highlight: ['validation', 'access', 'safe-errors'],
      keyTerm: 'Defence in depth',
      description:
        'Three square walls rise round the API, one inside another: orange for validation on the outside, green for access control in the middle and yellow for safe errors on the inside. A request has to get past every layer.',
    },
    'the-forgotten-login': {
      camera: { position: [2, 6, 7], target: [0, 0.3, 1.5] },
      highlight: ['gap', 'intruder'],
      keyTerm: 'Opt-in',
      description:
        'The green access control wall has a gap at the front, where the new receipt door is. A pink request walks through the validation wall, straight through the gap and up to the API, without ever showing a login.',
    },
    'login-by-default': {
      camera: { position: [1, 7, 7], target: [0, 0.3, 1.5] },
      highlight: ['access', 'filler'],
      keyTerm: 'Opt-out',
      description:
        'A new section of green wall rises into the gap, so the access control wall goes all the way round. The pink request is pushed back outside it. Any door added later is inside the wall too.',
    },
    'safe-headers': {
      camera: { position: [-2, 7, 8], target: [0, 0.5, 0] },
      highlight: ['headers'],
      keyTerm: 'Safe headers',
      description:
        'Five small flags pop up along the top of the outer wall: the safe headers that go out with every answer, telling browsers to take the safe choice.',
    },
    'safe-errors': {
      camera: { position: [2, 6, 6], target: [0, 0.5, 0.5] },
      highlight: ['crash', 'reference'],
      keyTerm: 'Safe errors',
      description:
        'A pink spark, a crash, appears on the API. A long pink stack trace pushes outwards but is stopped by the yellow safe errors wall. Only a small green card, a short answer with a reference, goes out to the client.',
    },
    'security-logging': {
      camera: { position: [4, 6, 6], target: [3.5, 0.5, -2] },
      highlight: ['log'],
      keyTerm: 'Security log',
      description:
        'Beside the walls, a grey notebook, the security log, gains a new page for each event: the crash with its reference, the request turned away and the failed login. No page holds a password, a token or a name.',
    },
    'a-review-habit': {
      camera: { position: [0, 11, 9], target: [0, 0, 0] },
      highlight: ['reviewer'],
      keyTerm: 'Code review',
      description:
        'A small yellow reviewer with a checklist stands at the front of the outer wall, checking every new door and every layer before a change goes in.',
    },
  },
  hotspots: [],
});
