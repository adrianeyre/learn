import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Helm & GitOps · Dependencies & Hooks — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. A violet café chart with a pink Redis subchart docked on its side and a yellow Chart.lock card;
 * dev and prod platforms in front, with Redis only on prod; and on the right a release's timeline with a pre- slot,
 * an "objects created" marker, an orange post- smoke-test Job, and a yellow test block set apart.
 */
export default defineSceneMeta({
  title:
    'The café chart with a Redis subchart and its lock file, Redis switched on only in prod, and a release timeline with a smoke-test hook after the objects are created and a test hook run on demand',
  fallback: {
    image: '/scenes/helm-and-gitops-dependencies-hooks.svg',
    alt: 'At the back, a violet box labelled "learn-cafe chart" with a smaller pink box joined to its side labelled "redis subchart 0.42.1", and a yellow card in front of it labelled "Chart.lock". In front, two platforms: "cafe-dev" with one teal café Pod, and "cafe-prod" with three teal café Pods and a pink Redis Pod, with the note "redis.enabled: true". On the right, a timeline from top to bottom: a dashed slot labelled "pre-install / pre-upgrade", a marker labelled "objects created or changed", then an orange box labelled "smoke test (post-install, post-upgrade)". Beside it, a yellow box labelled "helm test: only when you ask".',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0.5, 0.6, 0] },
    description: 'An empty floor, ready for the café chart and the chart it depends on.',
  },
  steps: {
    'why-dependencies': {
      camera: { position: [-1, 5, 7], target: [-1, 0.7, -1.4] },
      highlight: ['chart'],
      keyTerm: 'Parent chart',
      description:
        'A violet box appears at the back: the café chart. Prod needs Redis, and there is a gap beside the chart where somebody else’s chart could fit.',
    },
    'add-a-dependency': {
      camera: { position: [0, 4.5, 6], target: [-0.4, 0.6, -1.4] },
      highlight: ['subchart', 'lock'],
      keyTerm: 'Dependency and Chart.lock',
      description:
        'A pink box docks onto the side of the chart: the Redis subchart, version 0.42.1. A yellow card stands in front of it, Chart.lock, pinning that exact version.',
    },
    'configure-a-subchart': {
      camera: { position: [-0.5, 6, 9.5], target: [-0.8, 0.4, 1.5] },
      highlight: ['prod', 'subchart'],
      keyTerm: 'Condition',
      description:
        'Two platforms appear in front. Dev gets one teal café Pod. Prod gets three café Pods and a pink Redis Pod, because only prod’s values switch redis.enabled on.',
    },
    'what-is-a-hook': {
      camera: { position: [7.5, 5.5, 4], target: [4.6, 0.3, 0] },
      highlight: ['timeline', 'pre-hook'],
      keyTerm: 'Hook',
      description:
        'On the right, a slate bar is a release’s timeline, with a violet marker in the middle where the objects are created. A pale slot before the marker is where a pre-install or pre-upgrade hook would run.',
    },
    'smoke-test-hook': {
      camera: { position: [7.5, 5, 5.5], target: [4.6, 0.4, 0.8] },
      highlight: ['smoke-test'],
      keyTerm: 'Smoke test',
      description:
        'An orange block appears just after the marker: the smoke-test Job. It runs after every install and upgrade, and the release is only deployed once it passes.',
    },
    'helm-test': {
      camera: { position: [8.5, 5, 6.5], target: [5.3, 0.4, 1.4] },
      highlight: ['test'],
      keyTerm: 'Test hook',
      description:
        'A small yellow block stands beside the timeline, not on it: the test hook. It only runs when someone types helm test.',
    },
    'how-it-fits': {
      camera: { position: [0.5, 7.5, 11.5], target: [0.6, 0.5, 0.4] },
      highlight: ['chart', 'subchart', 'lock', 'prod', 'smoke-test', 'test'],
      keyTerm: 'One chart, one release',
      description:
        'Everything together: the café chart and its pinned Redis subchart install as one release, Redis only in prod, with the smoke test checking every change and the test ready when you want it.',
    },
  },
  hotspots: [],
});
