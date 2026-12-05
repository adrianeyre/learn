import { defineSceneMeta } from '../../lib/scene/types';

/**
 * HTTP & curl · Calling APIs from the Shell — Scene data (no Three.js): per-Step camera and descriptions, Hotspots
 * and the static fallback picture. Answers flow from the café's API (right) through jq (a teal funnel) to the
 * shell on the laptop (left); a script sends a row of requests, exit-code lamps light up, and the flaky coffee
 * machine is retried with growing gaps. A second, teal laptop stands for HTTPie.
 */
export default defineSceneMeta({
  title:
    "The café's JSON flowing through jq into the shell, a script sending a series of calls, exit codes, and retries with back-off on the flaky coffee machine",
  fallback: {
    image: '/scenes/http-and-curl-calling-apis-from-the-shell.svg',
    alt: 'On the right, the café\'s API with its coffee machine beside it; on the left, a laptop running a shell script. A big violet block of JSON comes back from the API into a teal funnel labelled jq, and a small yellow value, id=1, comes out into a shell variable. Below, the menu\'s seven items stand in a row; select(.category == "food") lets only the three pink food items through. A script, morning-orders.sh, sends three orange POST requests and one PATCH along the path. Two lamps by the laptop show exit codes: green 0 for success and pink 22 for --fail on a 404. At the bottom, a timeline of tries on the coffee machine: two pink 503s and a teal 200, with the waits between them growing from 1 second to 2 seconds, labelled back-off. A small second laptop labelled http stands for HTTPie.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.4, 0.6] },
    description:
      "The café's API stands on the right and a laptop running a shell on the left, joined by a path. A teal funnel, jq, sits on the path near the laptop.",
  },
  steps: {
    'meet-jq': {
      camera: { position: [-1, 4.5, 7], target: [-1, 0.5, 0] },
      highlight: ['jq', 'big-json', 'small-value'],
      keyTerm: 'jq',
      description:
        'A big violet block of JSON travels back from the API into the teal jq funnel, and only a small yellow value comes out the other side, towards the shell.',
    },
    'jq-filters': {
      camera: { position: [1, 5.5, 8], target: [1, 0.3, 1.8] },
      highlight: ['food'],
      keyTerm: 'select',
      description:
        'The menu\'s seven items stand in a row in front of the path. A filter lets the three pink food items rise up, and the four drinks stay down: select(.category == "food").',
    },
    'jq-in-the-shell': {
      camera: { position: [-3, 4.5, 6.5], target: [-3.3, 0.5, -0.6] },
      highlight: ['variable'],
      keyTerm: '$(… | jq -r .id)',
      description:
        'The small value from jq drops into a yellow box behind the laptop: a shell variable called id. The next request can use it.',
    },
    'script-a-series': {
      camera: { position: [0, 5, 8], target: [0, 0.4, 0] },
      highlight: ['requests'],
      keyTerm: 'A script of calls',
      description:
        'A row of requests leaves the laptop one after another: three orange POSTs to place orders, then a yellow PATCH that uses the first order’s number.',
    },
    'exit-codes': {
      camera: { position: [-4, 4, 6], target: [-4.5, 0.6, 0.8] },
      highlight: ['lamp-fail'],
      keyTerm: 'Exit code 22',
      description:
        'Two lamps sit beside the laptop. With --fail, a 404 lights the pink lamp, exit code 22, instead of the green one, exit code 0, so the script stops.',
    },
    'retry-with-curl': {
      camera: { position: [1, 5, 8], target: [1, 0.3, 1.8] },
      highlight: ['coffee-machine', 'tries'],
      keyTerm: '--retry',
      description:
        'The coffee machine sits beside the API. Three tries line up in front of it: two pink 503s, then a teal 200, a second apart, as its Retry-After asked.',
    },
    'back-off-by-hand': {
      camera: { position: [0, 5, 8], target: [0, 0.3, 1.8] },
      highlight: ['waits'],
      keyTerm: 'Back-off',
      description:
        'The tries spread out: yellow bars between them show the waits, and each bar is twice as long as the one before. Waiting longer each time gives the machine room to recover.',
    },
    httpie: {
      camera: { position: [-2.5, 4.5, 8], target: [-2, 0.4, 1] },
      highlight: ['httpie'],
      keyTerm: 'HTTPie',
      description:
        'A second, teal laptop appears in front of the first: HTTPie, a friendlier tool for calling the same API by hand.',
    },
  },
  hotspots: [
    {
      id: 'jq',
      label: 'jq',
      explanation: 'Reads JSON and prints only what the filter picks: a field, a list, a count or a total.',
      position: [-2, 1, 0],
    },
    {
      id: 'lamps',
      label: 'Exit codes',
      explanation:
        '0 means success. curl --fail exits with 22 on a 4xx or 5xx, 7 when it cannot connect, 28 on a timeout.',
      position: [-5.8, 0.8, 1],
    },
    {
      id: 'retries',
      label: 'Retries with back-off',
      explanation: 'Retry only transient failures such as 503 and 429, and wait longer after each one.',
      position: [1, 0.6, 1.8],
    },
  ],
});
