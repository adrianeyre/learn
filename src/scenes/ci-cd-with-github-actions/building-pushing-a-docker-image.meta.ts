import { defineSceneMeta } from '../../lib/scene/types';

/**
 * CI/CD with GitHub Actions · Building & Pushing a Docker Image — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. On the left, the green checks (Lint and Test) stand before a slate
 * runner for the Docker image job, where a violet image block is built. A yellow SHA tag and a teal latest tag hang
 * on it. A pink key (GITHUB_TOKEN) and an orange gate (only main) stand between the runner and a tall slate shelf on
 * the right, ghcr.io, where the image lands. In front, a laptop pulls a copy back by its SHA.
 */
export default defineSceneMeta({
  title:
    'After the checks pass, a runner builds the café image, tags it with the commit SHA and latest, unlocks the registry with GITHUB_TOKEN, passes a gate that only opens for main, and places it on the ghcr.io shelf, where a laptop pulls it back by its SHA',
  fallback: {
    image: '/scenes/ci-cd-with-github-actions-building-pushing-a-docker-image.svg',
    alt: 'On the left, two teal blocks labelled Lint and Test have ticks, and an arrow labelled needs leads to a slate platform labelled "runner: Docker image". On it stands a violet box labelled "learn-cafe image", built from a Dockerfile, with two tags tied on: a yellow tag "39f668f…" (never moves) and a teal tag "latest" (moves). An arrow leads right through a pink key labelled GITHUB_TOKEN (packages: write) and an orange gate labelled "if: push to main" to a tall slate shelf labelled ghcr.io/you/learn-cafe-ci, where the same box sits. A grey pull request arrow stops at the gate, labelled "pull requests build, but don\'t push". At the bottom right, a laptop has a dashed arrow from the shelf labelled "docker pull …:39f668f…".',
  },
  initial: {
    camera: { position: [0, 5.5, 12], target: [0, 1, 0] },
    description: 'An empty floor. On the left there will be a runner; on the right, a registry.',
  },
  steps: {
    'why-build-in-ci': {
      camera: { position: [-3, 4.5, 9.5], target: [-3, 1, 0] },
      highlight: ['checks'],
      keyTerm: 'Build in CI',
      description:
        'Two teal blocks appear on the left, Lint and Test, both passed. The image will be built only after them, from one commit, on a clean runner.',
    },
    'the-image-job': {
      camera: { position: [-1.5, 4.5, 9.5], target: [-1, 1, 0] },
      highlight: ['runner', 'image'],
      keyTerm: 'docker build',
      description:
        'A slate runner appears next to the checks, and a violet box rises on it: the café image, built with docker build from the Dockerfile, then started once to check it loads.',
    },
    'tag-with-the-sha': {
      camera: { position: [-1, 3.5, 7], target: [-1, 1.4, 0] },
      highlight: ['sha-tag', 'latest-tag'],
      keyTerm: 'Commit SHA',
      description:
        'Two tags are tied to the box: a yellow one with the commit SHA, which never moves, and a teal latest, which moves to the newest image.',
    },
    'github-container-registry': {
      camera: { position: [3.5, 5, 10], target: [3.5, 1.5, 0] },
      highlight: ['registry'],
      keyTerm: 'ghcr.io',
      description:
        'A tall slate shelf rises on the right: GitHub Container Registry, ghcr.io/you/learn-cafe-ci. Each image is a package, private until you make it public.',
    },
    'github-token': {
      camera: { position: [1, 4.5, 9], target: [1, 1, 0] },
      highlight: ['key'],
      keyTerm: 'GITHUB_TOKEN',
      description:
        "A pink key appears between the runner and the shelf: the run's own GITHUB_TOKEN, allowed by permissions to write packages and nothing else.",
    },
    'push-only-from-main': {
      camera: { position: [1, 4.5, 9], target: [1, 1, 0] },
      highlight: ['gate'],
      keyTerm: 'if: main',
      description:
        'An orange gate stands in front of the shelf. It only opens for a push to main; a pull request builds and checks the image, then stops here.',
    },
    'push-and-watch': {
      camera: { position: [0.5, 5.5, 11], target: [0.5, 1.2, 0] },
      highlight: ['pushed'],
      keyTerm: 'docker push',
      description:
        'The gate opens and a copy of the box, with both tags, lands on the ghcr.io shelf: the push to main built, checked and pushed the image.',
    },
    'pull-the-image': {
      camera: { position: [3.5, 4, 9], target: [3.5, 0.8, 1.5] },
      highlight: ['laptop'],
      keyTerm: 'docker pull',
      description:
        'A laptop appears in front of the shelf and a copy of the box drops onto it: docker pull by the SHA tag gets exactly the image that commit made.',
    },
  },
  hotspots: [],
});
