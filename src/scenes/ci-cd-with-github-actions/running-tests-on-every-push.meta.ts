import { defineSceneMeta } from '../../lib/scene/types';

/**
 * CI/CD with GitHub Actions · Running Tests on Every Push — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. In the middle, two runners (slate platforms) stand side by side for
 * the Lint and Test jobs; each gets a yellow Python block, a violet block of pinned packages and its check on top
 * (orange for ruff, teal for pytest). On the left, a pull request waits as a violet block; on the right is main, a
 * long platform behind a slate gate (the ruleset). A failing lint turns pink and the gate stays shut; once both checks
 * are teal, the gate drops and the pull request slides onto main.
 */
export default defineSceneMeta({
  title:
    'A pull request waits while two runners, Lint and Test, set up Python, install pinned packages and run their checks side by side; a ruleset gate in front of main only opens once both checks are green',
  fallback: {
    image: '/scenes/ci-cd-with-github-actions-running-tests-on-every-push.svg',
    alt: 'On the left, a violet block labelled "pull request #2: menu-test". In the middle, two slate platforms labelled "runner: Lint" and "runner: Test" each hold a stack of three blocks: yellow "setup-python 3.15", violet "pip install -r requirements-dev.txt", and on top orange "ruff check" or teal "python -m pytest", each with a teal tick. On the right, a slate gate labelled "ruleset: Lint and Test required" stands open in front of a long platform labelled main. A caption reads "Both checks green, so the pull request can merge".',
  },
  initial: {
    camera: { position: [0, 6, 12], target: [0, 1, 0] },
    description:
      'An empty floor. A pull request will wait on the left, main will stretch out on the right, and the checks will run in between.',
  },
  steps: {
    'a-ci-workflow': {
      camera: { position: [0, 6, 12], target: [0, 1, 0] },
      highlight: ['main', 'pr'],
      keyTerm: 'CI workflow',
      description:
        'main appears on the right as a long platform, and a pull request waits on the left. The CI workflow runs on pushes to main and on pull requests into it.',
    },
    'set-up-python': {
      camera: { position: [0, 5, 9], target: [0, 0.8, 0] },
      highlight: ['runners', 'python'],
      keyTerm: 'actions/setup-python',
      description:
        'Two fresh runners appear, one for Lint and one for Test, and a yellow Python block lands on each: setup-python installs the version in .python-version.',
    },
    'install-dependencies': {
      camera: { position: [0, 5, 9], target: [0, 1, 0] },
      highlight: ['packages'],
      keyTerm: 'Pinned dependencies',
      description:
        'A violet block of packages stacks on each Python: pip install -r requirements-dev.txt installs the exact versions your laptop has.',
    },
    'lint-and-test': {
      camera: { position: [0, 5, 9], target: [0, 1.3, 0] },
      highlight: ['checks'],
      keyTerm: 'Lint and Test',
      description:
        'The checks go on top, side by side: an orange ruff check on the Lint runner and a teal pytest on the Test runner. Each job reports its own result.',
    },
    'write-the-ci-workflow': {
      camera: { position: [0, 6, 12], target: [0, 1, 0] },
      highlight: ['ticks'],
      keyTerm: 'A green run',
      description:
        'The push to main runs both jobs, and both checks light teal: the café passes its lint and all 130 tests on the runners.',
    },
    'a-failing-check': {
      camera: { position: [-1, 5, 10], target: [-1, 1, 0] },
      highlight: ['lint-check', 'pr'],
      keyTerm: 'A failing check',
      description:
        "Sam's pull request runs the same jobs. The Test check stays teal, but the Lint check turns pink: ruff found an unused import.",
    },
    'required-status-checks': {
      camera: { position: [2, 5, 10], target: [2.5, 0.8, 0] },
      highlight: ['gate'],
      keyTerm: 'Required status check',
      description:
        'A slate gate rises in front of main: the ruleset requires Lint and Test. With Lint pink, the gate stays shut and the pull request cannot merge.',
    },
    'merge-when-green': {
      camera: { position: [0, 6, 12], target: [0.5, 1, 0] },
      highlight: ['pr', 'gate'],
      keyTerm: 'Merge when green',
      description:
        'The fix is pushed, Lint turns teal again, the gate drops, and the pull request slides onto main as one squashed commit.',
    },
  },
  hotspots: [],
});
