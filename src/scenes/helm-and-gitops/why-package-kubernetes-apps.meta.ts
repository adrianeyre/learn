import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Helm & GitOps · Why Package Kubernetes Apps? — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. Two platforms, dev and prod, run the café's Pods. Behind each one stands a stack of five
 * YAML sheets, a hand-made copy; one prod sheet turns pink when the copies drift, and a prod Pod vanishes when it's
 * scaled by hand. The stacks then merge into one violet chart with two small values cards, and finally a teal Git
 * block and an orange Argo CD block appear above it, keeping both platforms in step.
 */
export default defineSceneMeta({
  title:
    'Two environments of the café, dev and prod, first run from two drifting copies of YAML, then from one Helm chart with a values file each, delivered from Git by Argo CD',
  fallback: {
    image: '/scenes/helm-and-gitops-why-package-kubernetes-apps.svg',
    alt: 'Two panels. First, "Copies": two platforms labelled cafe-dev, with one Pod, and cafe-prod, with two Pods and a gap where a third should be. Behind each is a stack of five YAML sheets; one sheet in the prod stack is pink and marked "drift", and a note says "scaled by hand". Second, "Chart + GitOps": one violet chart box with two small cards, "values-dev" and "values-prod", feeding the same two platforms, now with one and three Pods. Above the chart, a teal block labelled "Git" and an orange block labelled "Argo CD", with an arrow from Git through Argo CD down to both platforms.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
    description: 'An empty floor: the practice cluster, made by kind on your own computer, waiting for the café.',
  },
  steps: {
    'one-cafe-many-places': {
      camera: { position: [0, 6, 10], target: [0, 0.4, 1.2] },
      highlight: ['dev', 'prod'],
      keyTerm: 'Environments',
      description:
        'Two platforms rise: cafe-dev on the left with one small Pod, and cafe-prod on the right with three. The same café, in two places.',
    },
    'copy-paste-yaml': {
      camera: { position: [0, 6.5, 10.5], target: [0, 0.8, -0.4] },
      highlight: ['copies'],
      keyTerm: 'Copied YAML',
      description:
        'Behind each platform stands a stack of five slate sheets: the YAML, copied once for dev and once for prod. Two tall stacks that are almost the same.',
    },
    'where-copies-break': {
      camera: { position: [3, 6, 9.5], target: [2, 0.8, 0] },
      highlight: ['drift', 'prod'],
      keyTerm: 'Drift',
      description:
        "One sheet in the prod stack turns pink: the probe fix that reached dev but not prod. Then one of prod's Pods vanishes, scaled away by hand, while its sheets still say three.",
    },
    'what-a-package-manager-adds': {
      camera: { position: [0, 6.5, 10.5], target: [0, 0.8, -0.4] },
      highlight: ['chart'],
      keyTerm: 'A package',
      description:
        'The two stacks slide together and become one violet box in the middle: a single package, installed with one command.',
    },
    'meet-helm': {
      camera: { position: [0, 6, 10], target: [0, 0.6, 0] },
      highlight: ['chart', 'values'],
      keyTerm: 'Chart and values',
      description:
        'Two small cards sit on the violet chart, yellow for values-dev and orange for values-prod. Each platform is filled in from the same chart with its own card, and prod has its three Pods again.',
    },
    'meet-gitops': {
      camera: { position: [0, 7.5, 10], target: [0, 1.6, -0.6] },
      highlight: ['git', 'argo'],
      keyTerm: 'GitOps',
      description:
        'A teal block, the Git repository, appears above the chart, and an orange block beside it, Argo CD, watches it and keeps both platforms matching what Git says.',
    },
    'where-each-helps': {
      camera: { position: [0, 7, 11], target: [0, 1, 0] },
      highlight: ['chart', 'git'],
      keyTerm: 'Package, then deliver',
      description:
        'The whole picture: the violet chart packages the café, the teal Git block and orange Argo CD deliver it, and both platforms run exactly what they should.',
    },
  },
  hotspots: [],
});
