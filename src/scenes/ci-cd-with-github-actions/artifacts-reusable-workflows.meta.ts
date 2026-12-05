import { defineSceneMeta } from '../../lib/scene/types';

/**
 * CI/CD with GitHub Actions · Artifacts & Reusable Workflows — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. In the middle, above the floor, a yellow tray is the run's artifact
 * store. On the left, four slate runners (Lint and three Tests) sit inside a violet frame, the reusable workflow
 * Checks; each carries a small teal block, the setup-cafe composite action (as does the Smoke test), and the Tests send yellow reports up to
 * the tray. On the right, the image runner puts an orange bundle (the saved image) in the tray, and the push runner
 * takes it out. In front, a laptop downloads a report.
 */
export default defineSceneMeta({
  title:
    'Runners hand files to a shared artifact tray: three test runners inside a reusable Checks frame upload reports, the image runner uploads the saved image and the push runner downloads it, the runners that set up Python share one small composite action, and a laptop downloads a report',
  fallback: {
    image: '/scenes/ci-cd-with-github-actions-artifacts-reusable-workflows.svg',
    alt: 'A yellow tray labelled "artifacts (this run)" sits at the top middle, holding three small reports labelled test-results-python-3.13, 3.14 and 3.15, and an orange bundle labelled learn-cafe-image. On the left, a violet frame labelled "Checks: python-checks.yml (workflow_call)" holds four slate runners labelled Lint, Test 3.13, Test 3.14 and Test 3.15; each has a small teal block labelled setup-cafe, and arrows labelled upload-artifact run from the Test runners up to the tray. On the right, a runner labelled "Docker image" has an arrow labelled "docker save + upload" up to the tray, and a runner labelled "Push the image" has an arrow labelled "download + docker load" down from it, then on to ghcr.io. Between the frame and the Docker image runner, a runner labelled "Smoke test" also has a teal setup-cafe block. At the bottom, a laptop has a dashed arrow from the tray labelled "gh run download".',
  },
  initial: {
    camera: { position: [0, 6, 12.5], target: [0, 1.2, 0] },
    description: 'An empty floor. There will be several runners, and a place above them where files can be kept.',
  },
  steps: {
    'jobs-dont-share-files': {
      camera: { position: [0, 6, 12.5], target: [0, 1.5, 0] },
      highlight: ['tray'],
      keyTerm: 'Artifact',
      description:
        'Runners appear across the floor, each separate. A yellow tray appears above them: the run’s artifact store, where a job can leave files before its runner disappears.',
    },
    'upload-test-results': {
      camera: { position: [-2.5, 5, 10], target: [-2.5, 1.6, 0] },
      highlight: ['reports'],
      keyTerm: 'upload-artifact',
      description:
        'Three yellow reports rise from the Test runners into the tray, one per Python version, uploaded even if a test failed.',
    },
    'pass-the-image': {
      camera: { position: [3, 5, 10], target: [3, 1.6, 0] },
      highlight: ['bundle', 'image-runner', 'push-runner'],
      keyTerm: 'docker save',
      description:
        'An orange bundle rises from the Docker image runner into the tray, then drops onto the Push the image runner: the same image, saved, uploaded, downloaded and loaded.',
    },
    'reusable-workflows': {
      camera: { position: [-2.5, 5.5, 10], target: [-2.5, 1, 0] },
      highlight: ['frame'],
      keyTerm: 'workflow_call',
      description:
        'A violet frame closes around Lint and the three Tests: the reusable workflow python-checks.yml, called as one job, Checks.',
    },
    'composite-actions': {
      camera: { position: [0, 5, 10.5], target: [0, 0.8, 0] },
      highlight: ['setup'],
      keyTerm: 'Composite action',
      description:
        'A small teal block appears on Lint, the Tests and the Smoke test: the setup-cafe composite action, the same few setup steps in one place.',
    },
    'which-to-reuse': {
      camera: { position: [0, 6, 12.5], target: [0, 1.2, 0] },
      highlight: ['frame', 'setup'],
      keyTerm: 'Which to reuse',
      description:
        'The frame and the teal blocks glow together: a reusable workflow shares whole jobs, and a composite action shares a few steps inside a job.',
    },
    'push-and-watch': {
      camera: { position: [0, 6, 12.5], target: [0, 1.2, 0] },
      highlight: ['runners'],
      keyTerm: 'Checks / Lint',
      description:
        'Every runner lights teal in turn: Checks / Lint and the Checks / Tests, then the Smoke test and the Docker image, then Push the image.',
    },
    'download-artifacts': {
      camera: { position: [0, 4.5, 10], target: [0, 1, 1.5] },
      highlight: ['laptop'],
      keyTerm: 'gh run download',
      description:
        'A laptop appears in front, and one report drops from the tray onto it: gh run download fetches the Python 3.15 test results.',
    },
  },
  hotspots: [],
});
