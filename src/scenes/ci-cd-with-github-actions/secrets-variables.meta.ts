import { defineSceneMeta } from '../../lib/scene/types';

/**
 * CI/CD with GitHub Actions · Secrets & Variables — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture. On the left, a violet repository shelf holds a yellow board (the CAFE_NAME variable)
 * and a pink locked box (the ADMIN_TOKEN secret); a teal staging shelf behind it holds its own pair. In the middle, a
 * slate runner carries the café (an orange block) with two sockets for its settings, and the Smoke test's steps
 * stacked beside it. On the right, a log page shows masked lines in slate and one leaked line in pink.
 */
export default defineSceneMeta({
  title:
    'A repository shelf holding a variable board and a locked secret box feeds the café on a runner; the smoke test fails while the secret socket is empty and goes green once it is filled, a staging shelf holds its own values, and a log page shows masked lines and one leak',
  fallback: {
    image: '/scenes/ci-cd-with-github-actions-secrets-variables.svg',
    alt: 'On the left, a violet shelf labelled "repository" holds a yellow board labelled "variable: CAFE_NAME" and a pink box with a padlock labelled "secret: ADMIN_TOKEN". Behind it, a teal shelf labelled "environment: staging" holds its own smaller board and box, with a note "wins in jobs with environment: staging". Arrows labelled vars.CAFE_NAME and secrets.ADMIN_TOKEN lead to a slate platform in the middle labelled "runner: Smoke test", where an orange block labelled café has two sockets filled yellow and pink, and four teal step blocks are stacked beside it: check the secret, start the café, say hello, clearing orders needs the token. On the right, a page labelled "log" has three lines: "ADMIN_TOKEN: ***" and "The token is ***" in slate, and "9 f 3 c 1 a ..." in pink, labelled "a changed copy leaks". A caption at the bottom reads "Without the token: 401. With the token: 204."',
  },
  initial: {
    camera: { position: [0, 5.5, 12], target: [0, 1, 0] },
    description: 'An empty floor. On the left there will be your repository settings; in the middle, a runner.',
  },
  steps: {
    'settings-in-ci': {
      camera: { position: [0.5, 4.5, 9.5], target: [0.5, 1, 0] },
      highlight: ['cafe', 'sockets'],
      keyTerm: 'Settings',
      description:
        'A slate runner appears with the café on it, an orange block with two empty sockets: one for its name and one for its admin token. They must come from outside the code.',
    },
    variables: {
      camera: { position: [-2.5, 4.5, 9.5], target: [-2, 1, 0] },
      highlight: ['shelf', 'variable'],
      keyTerm: 'vars',
      description:
        'A violet repository shelf appears on the left with a yellow board on it: the CAFE_NAME variable. A yellow bar fills the first socket: vars.CAFE_NAME, readable by anyone.',
    },
    secrets: {
      camera: { position: [-2.5, 4.5, 9.5], target: [-2, 1, 0] },
      highlight: ['secret'],
      keyTerm: 'secrets',
      description:
        'A pink box with a slate lid appears beside the board: the ADMIN_TOKEN secret. It goes in with gh secret set and can never be read back out.',
    },
    'the-smoke-test': {
      camera: { position: [1, 4.5, 9], target: [1, 1.2, 0] },
      highlight: ['steps'],
      keyTerm: 'Smoke test',
      description:
        'Four orange step blocks stack up next to the café: check the secret is set, start the café, say hello, and check clearing orders needs the token.',
    },
    'push-without-the-secret': {
      camera: { position: [1, 4.5, 9], target: [1, 1.2, 0] },
      highlight: ['first-step', 'sockets'],
      keyTerm: '::error::',
      description:
        "The secret box is empty and so is the café's second socket. The bottom step turns pink: the job stops at once with a clear error, and the steps above it never run.",
    },
    'set-them-with-gh': {
      camera: { position: [0, 5, 10.5], target: [0, 1.1, 0] },
      highlight: ['secret', 'steps'],
      keyTerm: 'gh secret set',
      description:
        'The box fills, a pink bar fills the second socket, and every step turns teal: after gh variable set, gh secret set and gh run rerun --failed, the smoke test passes.',
    },
    'repository-or-environment': {
      camera: { position: [-3, 5.5, 9], target: [-3, 1.2, -1.5] },
      highlight: ['staging'],
      keyTerm: 'Environment',
      description:
        'A teal staging shelf rises behind the repository shelf, with its own board and box. Jobs that say environment: staging get these values instead of the repository ones.',
    },
    'masking-and-leaks': {
      camera: { position: [3.5, 4.5, 9], target: [4.5, 1.2, 0] },
      highlight: ['log', 'leak'],
      keyTerm: 'Masking',
      description:
        'A log page appears on the right. Two slate lines are masked as ***. One pink line got through: a copy of the token with spaces in it no longer matches, so it leaks.',
    },
  },
  hotspots: [],
});
