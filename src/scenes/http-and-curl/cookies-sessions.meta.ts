import { defineSceneMeta } from '../../lib/scene/types';

/**
 * HTTP & curl · Cookies & Sessions — Scene data (no Three.js): per-Step camera and descriptions, Hotspots and the
 * static fallback picture. A laptop running curl (left) and the café's API (right), with the café's session list on
 * a shelf behind the API and curl's cookie jar beside the laptop. The cookie travels back and forth between them.
 */
export default defineSceneMeta({
  title: "A session cookie travelling between curl's cookie jar and the café's API, which keeps a list of sessions",
  fallback: {
    image: '/scenes/http-and-curl-cookies-sessions.svg',
    alt: "On the left, a laptop running curl with a cookie jar beside it, labelled cookies.txt. On the right, the café's API, with a shelf behind it labelled session list, holding two rows: one for Sam and one for Ali, each with a session id and an expiry time. Along the top, an answer travels from the API to the laptop carrying Set-Cookie: cafe_session=5647…, followed by its attributes: Max-Age=3600, Path=/api, Secure, HttpOnly and SameSite=Lax. curl -c saves it into the jar. Along the bottom, a request travels from the jar to the API carrying only Cookie: cafe_session=5647…, sent with curl -b. A side door marked /healthz gets no cookie, because of Path=/api. A note at the bottom reads: sign-out deletes the session from the list and clears the cookie with Max-Age=0.",
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.4, 0.4] },
    description:
      "A laptop running curl stands on the left, with an empty cookie jar beside it. The café's API stands on the right, with its session list on a shelf behind it.",
  },
  steps: {
    'sessions-on-stateless-http': {
      camera: { position: [3, 5, 7], target: [4, 0.8, -1] },
      highlight: ['session-list'],
      keyTerm: 'Session',
      description:
        "Behind the café's API, the session list lights up: one row per session id, saying who it belongs to and when it runs out. The client only ever holds the id.",
    },
    'set-cookie': {
      camera: { position: [0, 5, 7.5], target: [0.5, 0.6, 0] },
      highlight: ['cookie'],
      keyTerm: 'Set-Cookie',
      description:
        'A yellow cookie travels from the API to the laptop in the answer, with a stack of coloured attribute strips on top of it: the Set-Cookie header.',
    },
    'cookie-attributes': {
      camera: { position: [-1, 4, 6], target: [-1, 0.6, 0] },
      highlight: ['attributes'],
      keyTerm: 'Cookie attributes',
      description:
        'The attribute strips light up one above the other: how long to keep the cookie (Max-Age), where to send it (Path), and the safety catches Secure, HttpOnly and SameSite.',
    },
    'cookie-header': {
      camera: { position: [0, 5, 7.5], target: [0, 0.4, 1] },
      highlight: ['cookie'],
      keyTerm: 'Cookie header',
      description:
        'The cookie travels back to the API in the next request, without its attribute strips: the Cookie header carries only the name and the value.',
    },
    'cookie-jar': {
      camera: { position: [-3, 4.5, 6.5], target: [-3.5, 0.5, 0.8] },
      highlight: ['jar'],
      keyTerm: 'Cookie jar',
      description:
        'The cookie drops into the jar beside the laptop: curl -c saved it to cookies.txt, and every request sent with curl -b takes it from there.',
    },
    'path-expiry-sign-out': {
      camera: { position: [1, 6, 8], target: [1.5, 0.4, 0] },
      highlight: ['healthz', 'session-list'],
      keyTerm: 'Signing out',
      description:
        "A grey side door for /healthz gets no cookie, because of Path=/api. Then Sam's row disappears from the session list and the jar is empty: signing out ended the session on both sides. Ali's row stays.",
    },
    'keeping-sessions-safe': {
      camera: { position: [0, 6, 9], target: [0, 0.4, 0.4] },
      highlight: ['attributes', 'jar'],
      keyTerm: 'A session id is a password',
      description:
        'The safety strips on the cookie and the jar both light up: whoever holds the id is Sam, so the cookie travels only over safe connections, is hidden from page scripts, and the jar is never shared.',
    },
  },
  hotspots: [
    {
      id: 'session-list',
      label: 'Session list',
      explanation: "The café's list of session ids, who each belongs to and when it runs out.",
      position: [4.5, 1.8, -1.6],
    },
    {
      id: 'jar',
      label: 'Cookie jar',
      explanation: 'curl -c saves cookies to a file; curl -b sends the matching ones back.',
      position: [-3, 0.8, 1.2],
    },
    {
      id: 'attributes',
      label: 'Attributes',
      explanation: 'Max-Age, Path, Secure, HttpOnly and SameSite tell the client how to keep the cookie.',
      position: [0, 1.2, 0],
    },
  ],
});
