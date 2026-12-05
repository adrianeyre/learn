import { defineSceneMeta } from '../../lib/scene/types';

/**
 * CI/CD with GitHub Actions · Triggers & Events — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. On the right, the Hello workflow stands like a page on a violet .github/workflows folder.
 * On the left, four event sources sit in four lanes: an orange push block, a violet pull request block, a yellow
 * button (workflow_dispatch) and a teal clock (schedule). Two slate gates stand across the push lane: a branch filter
 * and a path filter. Pulses travel along the lanes to the page; a pink README pulse stops at the path gate.
 */
export default defineSceneMeta({
  title:
    'Four kinds of event travel along their own lanes towards the Hello workflow: pushes pass a branch gate and a path gate, pull requests, a button and a clock go straight through, and a README-only push is stopped at the path gate',
  fallback: {
    image: '/scenes/ci-cd-with-github-actions-triggers-events.svg',
    alt: 'On the right, a page labelled hello.yml stands on a violet folder labelled .github/workflows, with a band reading "on:". On the left, four lanes lead to it. The top lane starts at an orange block labelled push and passes two slate gates, "branches: [main]" and "paths-ignore: **.md"; a pink block labelled "README.md only" is stopped at the second gate, and an orange block labelled "app/main.py" has passed both. The second lane starts at a violet block labelled pull_request into main, the third at a yellow button labelled workflow_dispatch, and the fourth at a teal clock labelled "schedule: 0 7 * * 1". Each lane ends with an arrow into the page, and a caption reads "on: lists the events; filters narrow them".',
  },
  initial: {
    camera: { position: [0, 6, 12], target: [0, 0.8, 0] },
    description: 'An empty floor. A workflow will stand on the right, and the events that start it on the left.',
  },
  steps: {
    'events-start-workflows': {
      camera: { position: [0, 6, 12], target: [0, 0.8, 0] },
      highlight: ['sources', 'file'],
      keyTerm: 'Event',
      description:
        'The Hello workflow stands on the right. On the left, four event sources appear in four lanes: push, pull_request, a workflow_dispatch button and a schedule clock. The on key lists which of them start the workflow.',
    },
    'push-and-branch-filters': {
      camera: { position: [-2, 5, 9], target: [-1.5, 0.6, -2.1] },
      highlight: ['push', 'branch-gate'],
      keyTerm: 'branches',
      description:
        'The orange push block lights up, and a slate gate rises across its lane: branches: [main]. Only pushes to main get through it.',
    },
    'path-filters': {
      camera: { position: [-1, 5, 9], target: [-0.5, 0.6, -2.1] },
      highlight: ['path-gate', 'readme'],
      keyTerm: 'paths-ignore',
      description:
        "A second gate rises behind the first: paths-ignore: '**.md'. A pink pulse, a push that only changed README.md, stops at it, and no run starts.",
    },
    'pull-request': {
      camera: { position: [0, 5, 10], target: [0, 0.6, -0.7] },
      highlight: ['pull-request'],
      keyTerm: 'pull_request',
      description:
        'The violet pull request block lights up, and a pulse runs along its lane to the workflow: a pull request into main is checked before it merges.',
    },
    'workflow-dispatch': {
      camera: { position: [0, 5, 10], target: [0, 0.6, 0.7] },
      highlight: ['button'],
      keyTerm: 'workflow_dispatch',
      description:
        'The yellow button sinks as it is pressed, and a pulse runs to the workflow: workflow_dispatch starts a run by hand, with gh workflow run or the Run workflow button.',
    },
    schedule: {
      camera: { position: [0, 5, 10], target: [0, 0.6, 2.1] },
      highlight: ['clock'],
      keyTerm: 'schedule',
      description:
        "The teal clock lights up and sends a pulse at the time its cron line sets: '0 7 * * 1', 07:00 UTC every Monday, on the default branch.",
    },
    'choose-the-triggers': {
      camera: { position: [3, 5, 9], target: [3.4, 1.4, 0] },
      highlight: ['file', 'on-band'],
      keyTerm: 'on',
      description:
        "The page's on band lights up yellow: the Hello workflow now lists all four events, with the branch and path filters on push.",
    },
    'test-the-filters': {
      camera: { position: [0, 6, 12], target: [0, 0.8, 0] },
      highlight: ['readme', 'pr-pulse'],
      keyTerm: 'Testing a filter',
      description:
        "The README push is still stopped at the path gate, while the pull request's pulse reaches the workflow and turns it teal: the filters ignored one change and caught the other.",
    },
  },
  hotspots: [],
});
