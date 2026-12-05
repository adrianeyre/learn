import { defineSceneMeta } from '../../lib/scene/types';

/**
 * HTTP & curl · Authentication on the Wire — Scene data (no Three.js): per-Step camera and descriptions, Hotspots
 * and the static fallback picture. Three callers (left) send requests along three lanes to the café's API (right),
 * each carrying a different credential: a yellow API key, a pink Basic auth card and a teal Bearer token. A glass
 * tunnel over the lanes is HTTPS. For OAuth 2.0, an authorisation server hands a token to a fourth caller.
 */
export default defineSceneMeta({
  title:
    "Three callers sending an API key, Basic auth and a Bearer token to the café's API, inside an HTTPS tunnel, with OAuth 2.0 issuing a token",
  fallback: {
    image: '/scenes/http-and-curl-authentication-on-the-wire.svg',
    alt: "On the left, three callers: the delivery partner app, a barista and the kitchen screen. On the right, the café's API. Each caller has a lane to the API and a request carrying its credential: the partner's X-API-Key: partner-key-123, the barista's Authorization: Basic YmFyaXN0YTplc3ByZXNzbw==, which decodes to barista:espresso, and the kitchen's Authorization: Bearer kitchen-token-456. A glass tunnel labelled HTTPS covers all three lanes, and an eavesdropper outside it sees only scrambled data. The API's answers are labelled 401 Unauthorized: who are you?, and 403 Forbidden: I know you, but no. Underneath, OAuth 2.0: Sam agrees on the café's sign-in page, the authorisation server gives Speedy Bikes an access token, and Speedy Bikes sends it to the API as a Bearer token.",
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.4, 0.4] },
    description:
      "Three callers stand on the left: the delivery partner app, a barista and the kitchen screen. The café's API stands on the right, with a lane to each.",
  },
  steps: {
    'who-is-asking': {
      camera: { position: [-1, 5.5, 8.5], target: [-1, 0.5, 0] },
      highlight: ['callers'],
      keyTerm: 'Authentication',
      description:
        "Each caller holds its own proof of who it is, and every request it sends carries that proof again, because HTTP doesn't remember the last one.",
    },
    'api-keys': {
      camera: { position: [0, 4.5, 6.5], target: [0, 0.4, -1.2] },
      highlight: ['api-key'],
      keyTerm: 'API key',
      description:
        "The delivery partner's request travels to the API with a yellow key on top: the X-API-Key header. Anyone holding a copy of the key could send the same request.",
    },
    'basic-auth': {
      camera: { position: [0, 4.5, 6.5], target: [0, 0.4, 0] },
      highlight: ['basic'],
      keyTerm: 'Basic auth',
      description:
        "The barista's request carries a pink card: Authorization: Basic and the name and password in Base64. It looks scrambled, but anyone can turn it back into barista:espresso.",
    },
    'bearer-tokens': {
      camera: { position: [0, 4.5, 6.5], target: [0, 0.4, 1.2] },
      highlight: ['bearer'],
      keyTerm: 'Bearer token',
      description:
        "The kitchen screen's request carries a teal token: Authorization: Bearer. The API checks the token, not who is holding it.",
    },
    'why-https': {
      camera: { position: [1, 6, 9], target: [0, 0.4, 0.6] },
      highlight: ['tunnel', 'eavesdropper'],
      keyTerm: 'HTTPS',
      description:
        'A glass tunnel closes over all three lanes: HTTPS. A grey eavesdropper beside the path can no longer read the key, the card or the token inside.',
    },
    'where-oauth-fits': {
      camera: { position: [-0.5, 6, 9.5], target: [-0.5, 0.4, 1.6] },
      highlight: ['oauth'],
      keyTerm: 'OAuth 2.0',
      description:
        "A new caller, Speedy Bikes, gets a teal access token from the café's orange authorisation server after Sam agrees, then sends it to the API like any Bearer token. It never sees Sam's PIN.",
    },
    'choosing-a-scheme': {
      camera: { position: [0, 7, 11], target: [0, 0.4, 0.6] },
      highlight: ['callers', 'tunnel'],
      keyTerm: 'The right scheme for each caller',
      description:
        'All four callers send their own kind of proof, each suited to who they are, and every request travels inside the HTTPS tunnel.',
    },
  },
  hotspots: [
    {
      id: 'callers',
      label: 'Three kinds of proof',
      explanation:
        'The partner sends an API key in X-API-Key, staff send Basic auth with curl -u, and the kitchen sends Authorization: Bearer.',
      position: [-4.5, 1.4, 0],
    },
    {
      id: 'tunnel',
      label: 'HTTPS',
      explanation:
        'Encrypts the path, every header and the body, so a key, a Basic auth password or a token cannot be read or copied on the way.',
      position: [0, 1.4, 0],
    },
    {
      id: 'oauth',
      label: 'OAuth 2.0',
      explanation:
        'How an app gets a scoped, short-lived Bearer token on a user’s behalf, without ever seeing their password.',
      position: [0, 1.4, 2.6],
    },
  ],
});
