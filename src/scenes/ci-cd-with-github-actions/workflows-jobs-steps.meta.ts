import { defineSceneMeta } from '../../lib/scene/types';

/**
 * CI/CD with GitHub Actions · Workflows, Jobs & Steps — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture. On the left, a workflow file stands like a page inside a violet .github/workflows
 * folder, with three bands for name, on and jobs. On the right, two runners (slate platforms) appear for the jobs
 * greet and menu, joined by a yellow needs bar. Orange run steps and violet uses steps stack up on each runner. A
 * push sends a pulse from the file to the runners, and every step turns teal when the run goes green.
 */
export default defineSceneMeta({
  title:
    'A workflow file whose two jobs each run on their own fresh runner, joined by needs, with run steps and uses steps stacking up and lighting green one by one as the run is watched',
  fallback: {
    image: '/scenes/ci-cd-with-github-actions-workflows-jobs-steps.svg',
    alt: 'On the left, a page labelled hello.yml stands in a violet folder labelled .github/workflows, with three bands on it: name, on: push, and jobs. An arrow labelled git push leads to the right, where two slate platforms are labelled "runner: greet" and "runner: menu", joined by a yellow bar labelled needs. On greet, three step blocks are stacked: orange "run: echo", violet "uses: checkout" and orange "run: ls". On menu, four: violet "uses: checkout", violet "uses: setup-python", orange "run: pip install" and orange "run: print the menu". Every step has a teal tick, and a caption reads "gh run watch: completed with success".',
  },
  initial: {
    camera: { position: [0, 5.5, 12], target: [0, 1, 0] },
    description: 'An empty floor. On the left there will be a workflow file; on the right, the computers that run it.',
  },
  steps: {
    'a-workflow-is-a-file': {
      camera: { position: [-3.5, 4, 8.5], target: [-4, 1.4, 0] },
      highlight: ['folder', 'file'],
      keyTerm: 'Workflow',
      description:
        'A page appears inside a violet folder: hello.yml in .github/workflows. GitHub reads every YAML file in that folder, and nowhere else.',
    },
    'name-on-jobs': {
      camera: { position: [-3.5, 4, 8], target: [-4, 1.6, 0] },
      highlight: ['keys'],
      keyTerm: 'name, on, jobs',
      description:
        'Three bands light up on the page: name, on and jobs. on: push is the trigger; jobs holds the work, here two jobs called greet and menu.',
    },
    runners: {
      camera: { position: [3, 5, 10], target: [2.5, 0.6, 0] },
      highlight: ['runners'],
      keyTerm: 'Runner',
      description:
        'Two slate platforms appear on the right, both empty: a fresh runner for each job. Each starts with nothing from your repository and is thrown away afterwards.',
    },
    jobs: {
      camera: { position: [3, 5, 10], target: [2.5, 0.6, 0] },
      highlight: ['needs'],
      keyTerm: 'needs',
      description:
        'A yellow bar joins the two runners: needs: greet. The menu job waits for greet, and only starts if greet succeeds.',
    },
    'run-steps': {
      camera: { position: [3, 4.5, 9], target: [2.5, 1.2, 0] },
      highlight: ['run-steps'],
      keyTerm: 'run',
      description:
        'Orange blocks stack up on the runners: run steps, each one a shell command you wrote, such as echo, ls and pip install. They run in order, bottom to top.',
    },
    'uses-steps': {
      camera: { position: [3, 4.5, 9], target: [2.5, 1.2, 0] },
      highlight: ['uses-steps'],
      keyTerm: 'uses',
      description:
        'Violet blocks slot in between them: uses steps, published actions such as actions/checkout, which copies the code on, and actions/setup-python. Every job checks out the code first.',
    },
    'write-and-push': {
      camera: { position: [0, 5.5, 12], target: [0, 1, 0] },
      highlight: ['push'],
      keyTerm: 'git push',
      description:
        'A pulse travels from the file to the runners: git push sends hello.yml to GitHub, and because the workflow says on: push, the push starts a run.',
    },
    'watch-the-run': {
      camera: { position: [3, 5, 10], target: [2.5, 1.2, 0] },
      highlight: ['ticks'],
      keyTerm: 'gh run watch',
      description:
        "Every step has turned teal: gh run watch followed greet's steps, then menu's, until the run completed with success.",
    },
  },
  hotspots: [],
});
