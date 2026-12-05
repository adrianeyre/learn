import { defineSceneMeta } from '../../lib/scene/types';

/**
 * CI/CD with GitHub Actions · Matrix Builds & Caching — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture. On the left, one violet job block (the Test job with its matrix) fans out into
 * three slate runners, each with a yellow Python block (3.13, 3.14, 3.15) and a check on top. Far right, an orange
 * block stands for the internet (PyPI), sending packages to every runner. Then a teal cache cupboard appears beside
 * each runner, and packages come from the cupboards instead.
 */
export default defineSceneMeta({
  title:
    'One Test job fans out into three runners, one per Python version, that run side by side; first each downloads its packages from the internet, then a cache cupboard beside each runner hands them over instead',
  fallback: {
    image: '/scenes/ci-cd-with-github-actions-matrix-builds-caching.svg',
    alt: 'On the left, a violet block labelled "test job: matrix python-version 3.13, 3.14, 3.15" has three arrows fanning out to three slate runners labelled "Test (Python 3.13)", "Test (Python 3.14)" and "Test (Python 3.15)", each with a teal tick. Beside each runner is a teal cupboard labelled with its cache key, "python-3.13.18-pip-d57d…", "python-3.14.10-pip-d57d…" and "python-3.15.2-pip-d57d…", with an arrow labelled "restore" into the runner. Far right, an orange block labelled PyPI has a dashed arrow labelled "first run only". A caption reads "One job, three Pythons; packages from the cache".',
  },
  initial: {
    camera: { position: [0, 6, 12], target: [0, 1, 0] },
    description: 'An empty floor. One job will stand on the left, and the runners it becomes will appear to its right.',
  },
  steps: {
    'why-several-pythons': {
      camera: { position: [-1, 5, 10], target: [0, 0.8, 0] },
      highlight: ['pythons'],
      keyTerm: 'Supported versions',
      description:
        'Three yellow Python blocks appear in a row: 3.13, 3.14 and 3.15, the versions the café promises to work on. Until now, CI only tested the last one.',
    },
    'strategy-matrix': {
      camera: { position: [-1, 5, 10], target: [-0.5, 0.8, 0] },
      highlight: ['job', 'runners'],
      keyTerm: 'Matrix',
      description:
        'A violet Test job appears on the left and fans out into three slate runners, one under each Python: strategy.matrix makes one copy of the job for each value, side by side.',
    },
    'matrix-names-and-fail-fast': {
      camera: { position: [0, 5, 9], target: [0.5, 1, 0] },
      highlight: ['checks'],
      keyTerm: 'fail-fast',
      description:
        "A check sits on top of each runner: Test (Python 3.13), (3.14) and (3.15). With fail-fast: false, one going red doesn't stop the others.",
    },
    'add-the-matrix': {
      camera: { position: [0, 6, 12], target: [0.5, 1, 0] },
      highlight: ['checks'],
      keyTerm: 'Three green checks',
      description: 'All three checks light teal: the café passes its 131 tests on every supported Python.',
    },
    'why-cache': {
      camera: { position: [2, 6, 12], target: [2, 1, 0] },
      highlight: ['internet', 'downloads'],
      keyTerm: 'Every runner starts empty',
      description:
        'An orange block on the far right stands for the internet. Packages fly from it to every runner, every run, because each runner starts empty.',
    },
    'cache-keys': {
      camera: { position: [1, 5, 10], target: [1, 1, 0] },
      highlight: ['cupboards'],
      keyTerm: 'Cache key',
      description:
        "A teal cupboard appears beside each runner, labelled with its key: the operating system, that runner's exact Python, and a hash of the requirements files.",
    },
    'see-it-get-faster': {
      camera: { position: [1, 6, 12], target: [1, 1, 0] },
      highlight: ['cupboards', 'restores'],
      keyTerm: 'Cache hit',
      description:
        'On the re-run, packages come from the cupboards instead of the internet, which fades back: every job restores its cache and finishes a few seconds sooner.',
    },
  },
  hotspots: [],
});
